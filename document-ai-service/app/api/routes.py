# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. routes.py · F00008 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «routes».
# Phụ thuộc nội bộ gồm «config.py», «analyzer.py», «engine.py», «pipeline.py», «checker.py», «parser.py», «document_schemas.py».
# Được tham chiếu từ «main.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «verify_service_token», «_read_upload_bytes», «_quality», «_ocr_lines», «_render_pdf_pages_to_bgr», «health», «check_quality».
from __future__ import annotations

import base64
import logging
import time
from hmac import compare_digest
from typing import Any

import cv2
import numpy as np
from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile

from app.core.config import settings
from app.layout.analyzer import analyze_contract_layout
from app.ocr.engine import ocr_engine
from app.preprocessing.pipeline import decode_image_bytes, preprocess_document_image
from app.quality.checker import assess_image_quality
from app.reconciliation.parser import parse_vietnamese_identity_ocr
from app.schemas.document_schemas import (
    ContractAnalyzeServiceResponse,
    HealthResponse,
    IdentityScanServiceResponse,
    ImageQualityDto,
    LayoutBlockDto,
    OcrLineDto,
    PageOcrResultDto,
)

logger = logging.getLogger("document-ai-service.routes")
router = APIRouter()


# Kiểm tra điều kiện «verify_service_token» trong phạm vi dịch vụ · token.
# Đầu vào gồm «authorization».
# Điểm gọi trong thân hàm gồm «settings.api_token.strip», «authorization.startswith», «HTTPException», «strip», «authorization.removeprefix», «compare_digest».
# Có nhánh phát sinh «HTTPException».
def verify_service_token(authorization: str | None = Header(default=None)) -> None:
    expected = settings.api_token.strip()
    if not expected:
        return
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing service bearer token")
    provided = authorization.removeprefix("Bearer ").strip()
    if not compare_digest(provided.encode("utf-8"), expected.encode("utf-8")):
        raise HTTPException(status_code=403, detail="Invalid service bearer token")


# Xử lý «_read_upload_bytes» trong phạm vi «routes.py».
# Đầu vào gồm «file».
# Điểm gọi trong thân hàm gồm «file.read», «HTTPException», «len».
# Có nhánh phát sinh «HTTPException».
# Kết quả theo kiểu «bytes».
async def _read_upload_bytes(file: UploadFile) -> bytes:
    max_bytes = settings.max_file_bytes
    raw = await file.read(max_bytes + 1)
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(raw) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds limit of {max_bytes} bytes",
        )
    return raw


# Xử lý «_quality» trong phạm vi «routes.py».
# Đầu vào gồm «image», «is_identity_card», «rendered_pdf».
# Điểm gọi trong thân hàm gồm «assess_image_quality», «ImageQualityDto», «round».
# Kết quả theo kiểu «ImageQualityDto».
def _quality(image: np.ndarray, *, is_identity_card: bool = False, rendered_pdf: bool = False) -> ImageQualityDto:
    report = assess_image_quality(image, is_identity_card=is_identity_card, rendered_pdf=rendered_pdf)
    return ImageQualityDto(
        width=report.width,
        height=report.height,
        blurScore=round(report.blur_score, 2),
        glareRatio=round(report.glare_ratio, 4),
        meanBrightness=round(report.brightness, 2),
        isBlurry="BLURRY" in report.issues,
        hasGlare="GLARE" in report.issues,
        isTooDark="TOO_DARK" in report.issues,
        isTooBright="OVEREXPOSED" in report.issues,
        isLowResolution="LOW_RESOLUTION" in report.issues,
        usableForOcr=report.passed,
        warnings=report.issues,
    )


# Xử lý «_ocr_lines» trong phạm vi nhận dạng ký tự.
# Đầu vào gồm «ocr_result», «page».
# Điểm gọi trong thân hàm gồm «OcrLineDto», «ocr_result.get».
def _ocr_lines(ocr_result: dict[str, Any], page: int) -> list[OcrLineDto]:
    return [
        OcrLineDto(text=line["text"], confidence=line["confidence"], bbox=line["boundingBox"], page=page)
        for line in ocr_result.get("lines", [])
    ]


# Xử lý «_render_pdf_pages_to_bgr» trong phạm vi «routes.py».
# Đầu vào gồm «pdf_bytes», «pages_remaining».
# Điểm gọi trong thân hàm gồm «HTTPException», «pdfium.PdfDocument», «len», «range», «page.render», «pages.append».
# Có nhánh phát sinh «HTTPException».
def _render_pdf_pages_to_bgr(pdf_bytes: bytes, pages_remaining: int) -> list[np.ndarray]:
    try:
        import pypdfium2 as pdfium  # type: ignore
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="pypdfium2 is not installed for PDF rendering",
        ) from exc

    pages: list[np.ndarray] = []
    try:
        pdf = pdfium.PdfDocument(pdf_bytes)
        try:
            if len(pdf) == 0:
                raise HTTPException(status_code=400, detail="PDF has zero pages")
            if len(pdf) > pages_remaining:
                raise HTTPException(status_code=413, detail=f"Total page count exceeds limit ({settings.max_pages})")
            for idx in range(len(pdf)):
                page = pdf[idx]
                try:
                    bitmap = page.render(scale=2.5)
                    try:
                        pages.append(cv2.cvtColor(np.array(bitmap.to_pil()), cv2.COLOR_RGB2BGR))
                    finally:
                        bitmap.close()
                finally:
                    page.close()
        finally:
            pdf.close()
    except pdfium.PdfiumError as exc:
        raise HTTPException(status_code=400, detail="Invalid or unreadable PDF") from exc
    return pages


# Xử lý «health» trong phạm vi «routes.py».
# Điểm gọi trong thân hàm gồm «HealthResponse».
# Decorator áp dụng gồm «router.get».
# Kết quả theo kiểu «HealthResponse».
@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="nesthub-document-ai-service",
        version="1.0.0",
        ocrRuntime={
            "available": ocr_engine.available,
            "layoutAvailable": ocr_engine.structure_available,
            "device": settings.device,
            "language": settings.ocr_lang,
            "initializationError": ocr_engine.init_error or None,
        },
    )


# Kiểm tra điều kiện «check_quality» trong phạm vi «routes.py».
# Đầu vào gồm «file».
# Điểm gọi trong thân hàm gồm «_read_upload_bytes», «decode_image_bytes», «HTTPException», «str», «_quality».
# Decorator áp dụng gồm «router.post».
# Có nhánh phát sinh «HTTPException».
# Kết quả theo kiểu «ImageQualityDto».
@router.post(
    "/v1/quality/check",
    response_model=ImageQualityDto,
    dependencies=[Depends(verify_service_token)],
)
async def check_quality(file: UploadFile = File(...)) -> ImageQualityDto:
    raw = await _read_upload_bytes(file)
    try:
        image = decode_image_bytes(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return _quality(image)


# Xử lý «scan_identity_card» trong phạm vi quét tài liệu · định danh.
# Đầu vào gồm «file», «side», «includeQrCrop».
# Điểm gọi trong thân hàm gồm «time.perf_counter», «side.upper», «HTTPException», «_read_upload_bytes», «decode_image_bytes», «str».
# Decorator áp dụng gồm «router.post».
# Có nhánh phát sinh «HTTPException».
# Kết quả theo kiểu «IdentityScanServiceResponse».
@router.post(
    "/v1/identity/scan",
    response_model=IdentityScanServiceResponse,
    dependencies=[Depends(verify_service_token)],
)
async def scan_identity_card(
    file: UploadFile = File(...),
    side: str = Form(default="FRONT"),
    includeQrCrop: bool = Form(default=True),
) -> IdentityScanServiceResponse:
    started = time.perf_counter()
    side = side.upper()
    if side not in {"FRONT", "BACK"}:
        raise HTTPException(status_code=400, detail="Invalid identity card side")
    raw = await _read_upload_bytes(file)
    try:
        original = decode_image_bytes(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    quality = _quality(original, is_identity_card=True)
    preprocessed = preprocess_document_image(original, document_kind="IDENTITY_CARD")
    ocr_result = ocr_engine.recognize_page(preprocessed.processed_bgr)
    lines = _ocr_lines(ocr_result, 1)
    parsed_fields = parse_vietnamese_identity_ocr([line.model_dump() for line in lines], side=side)

    qr_b64: str | None = None
    if includeQrCrop and preprocessed.qr_roi_bgr is not None:
        encoded, buffer = cv2.imencode(".png", preprocessed.qr_roi_bgr)
        if encoded:
            qr_b64 = base64.b64encode(buffer).decode("ascii")

    warnings = list(quality.warnings)
    if not lines:
        warnings.append("OCR_EMPTY_RESULT")

    elapsed_ms = int((time.perf_counter() - started) * 1000)
    logger.info(
        "identity_scan completed side=%s lines=%d usable=%s ms=%d",
        side,
        len(lines),
        quality.usableForOcr,
        elapsed_ms,
    )
    return IdentityScanServiceResponse(
        engine=ocr_result.get("engine", "PaddleOCR"),
        processingMs=elapsed_ms,
        quality=quality,
        preprocessing={
            "perspectiveCorrected": "PERSPECTIVE_CROP" in preprocessed.applied_steps,
            "skewAngleDeg": preprocessed.deskew_angle,
            "appliedSteps": preprocessed.applied_steps,
            "originalWidth": original.shape[1],
            "originalHeight": original.shape[0],
            "processedWidth": preprocessed.processed_bgr.shape[1],
            "processedHeight": preprocessed.processed_bgr.shape[0],
        },
        ocrLines=lines,
        rawText=ocr_result.get("fullText", ""),
        qrRegionBase64=qr_b64,
        fields=parsed_fields,
        warnings=warnings,
    )


# Xử lý «analyze_contract» trong phạm vi hợp đồng.
# Đầu vào gồm «files», «enableLayout».
# Điểm gọi trong thân hàm gồm «time.perf_counter», «HTTPException», «len», «_read_upload_bytes», «lower», «filename.endswith».
# Decorator áp dụng gồm «router.post».
# Có nhánh phát sinh «HTTPException».
# Kết quả theo kiểu «ContractAnalyzeServiceResponse».
@router.post(
    "/v1/contracts/analyze",
    response_model=ContractAnalyzeServiceResponse,
    dependencies=[Depends(verify_service_token)],
)
async def analyze_contract(
    files: list[UploadFile] = File(...),
    enableLayout: bool = Form(default=True),
) -> ContractAnalyzeServiceResponse:
    started = time.perf_counter()
    if not files:
        raise HTTPException(status_code=400, detail="At least one file is required")

    page_images: list[tuple[np.ndarray, bool]] = []
    for upload in files:
        remaining = settings.max_pages - len(page_images)
        if remaining <= 0:
            raise HTTPException(status_code=413, detail=f"Total page count exceeds limit ({settings.max_pages})")
        raw = await _read_upload_bytes(upload)
        filename = (upload.filename or "").lower()
        content_type = (upload.content_type or "").lower()
        if content_type == "application/pdf" or filename.endswith(".pdf"):
            page_images.extend((image, True) for image in _render_pdf_pages_to_bgr(raw, remaining))
        else:
            try:
                page_images.append((decode_image_bytes(raw), False))
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=f"Invalid image '{upload.filename}': {exc}") from exc

    pages_dto: list[PageOcrResultDto] = []
    pages_raw_for_layout: list[dict[str, Any]] = []
    warnings: list[str] = []
    all_confidences: list[float] = []

    for idx, (image, rendered_pdf) in enumerate(page_images, start=1):
        quality = _quality(image, rendered_pdf=rendered_pdf)
        if quality.warnings:
            warnings.extend(f"PAGE_{idx}:{w}" for w in quality.warnings)

        preprocessed = preprocess_document_image(image, document_kind="RENTAL_CONTRACT")
        processed = preprocessed.processed_bgr
        ocr_result = ocr_engine.recognize_page(processed, page_number=idx)
        layout_blocks = ocr_engine.analyze_layout(processed, page_number=idx)["blocks"] if enableLayout else []
        lines_dto = _ocr_lines(ocr_result, idx)
        blocks_dto = [
            LayoutBlockDto(
                blockType=block["type"].lower(),
                bbox=np.asarray(block["boundingBox"]).ravel().tolist(),
                text=block.get("text", ""),
                html=block.get("html"),
                confidence=block.get("confidence", 0.0),
                page=idx,
            )
            for block in layout_blocks
        ]
        avg_conf = float(ocr_result.get("averageConfidence", 0.0))
        if lines_dto:
            all_confidences.append(avg_conf)

        pages_dto.append(
            PageOcrResultDto(
                page=idx,
                engine=ocr_result.get("engine", "PaddleOCR"),
                width=processed.shape[1],
                height=processed.shape[0],
                skewAngleDeg=preprocessed.deskew_angle,
                perspectiveCorrected="PERSPECTIVE_CROP" in preprocessed.applied_steps,
                quality=quality,
                lines=lines_dto,
                layoutBlocks=blocks_dto,
                fullText=ocr_result.get("fullText", ""),
                averageConfidence=avg_conf,
            )
        )
        pages_raw_for_layout.append(
            {
                "lines": [line.model_dump() for line in lines_dto],
                "layoutBlocks": [block.model_dump() for block in blocks_dto],
            }
        )

    layout_summary = analyze_contract_layout(pages_raw_for_layout)
    elapsed_ms = int((time.perf_counter() - started) * 1000)
    mean_conf = round(sum(all_confidences) / len(all_confidences), 4) if all_confidences else 0.0

    logger.info(
        "contract_analyze completed pages=%d sections=%d tables=%d ms=%d",
        len(pages_dto),
        len(layout_summary.get("sections", [])),
        len(layout_summary.get("tables", [])),
        elapsed_ms,
    )
    return ContractAnalyzeServiceResponse(
        engine="PaddleOCR+PP-StructureV3" if enableLayout and ocr_engine.structure_available else "PaddleOCR",
        processingMs=elapsed_ms,
        pageCount=len(pages_dto),
        pages=pages_dto,
        layout=layout_summary,
        rawText=layout_summary.get("fullText", ""),
        averageConfidence=mean_conf,
        warnings=warnings,
    )
