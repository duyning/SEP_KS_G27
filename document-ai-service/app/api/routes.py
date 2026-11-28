from __future__ import annotations

import base64
import logging
import time
from typing import Any

import cv2
import numpy as np
from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile

from app.core.config import settings
from app.layout.analyzer import analyze_contract_layout
from app.ocr.engine import get_ocr_engine
from app.preprocessing.pipeline import (
    crop_cccd_qr_region,
    decode_image_bytes,
    encode_png_bytes,
    preprocess_document_image,
)
from app.quality.checker import evaluate_image_quality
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


def verify_service_token(authorization: str | None = Header(default=None)) -> None:
    expected = settings.api_token.strip()
    if not expected:
        return
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing service bearer token")
    provided = authorization.removeprefix("Bearer ").strip()
    if provided != expected:
        raise HTTPException(status_code=403, detail="Invalid service bearer token")


async def _read_upload_bytes(file: UploadFile) -> bytes:
    raw = await file.read()
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(raw) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds limit of {settings.max_file_size_mb} MB",
        )
    return raw


def _render_pdf_pages_to_bgr(pdf_bytes: bytes) -> list[np.ndarray]:
    try:
        import pypdfium2 as pdfium  # type: ignore
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="pypdfium2 is not installed for PDF rendering",
        ) from exc

    pdf = pdfium.PdfDocument(pdf_bytes)
    page_count = len(pdf)
    if page_count == 0:
        raise HTTPException(status_code=400, detail="PDF has zero pages")
    if page_count > settings.max_pdf_pages:
        raise HTTPException(
            status_code=413,
            detail=f"PDF exceeds max allowed pages ({settings.max_pdf_pages})",
        )

    pages: list[np.ndarray] = []
    scale = 2.5  # ~180-220 DPI equivalent
    for idx in range(page_count):
        page = pdf[idx]
        bitmap = page.render(scale=scale)
        pil_img = bitmap.to_pil()
        rgb = np.array(pil_img)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        pages.append(bgr)
    return pages


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    engine = get_ocr_engine()
    return HealthResponse(
        status="ok",
        service="nesthub-document-ai-service",
        version="1.0.0",
        ocrRuntime=engine.runtime_status(),
    )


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
    report = evaluate_image_quality(image)
    return ImageQualityDto(**report.to_dict())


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
    raw = await _read_upload_bytes(file)
    try:
        original = decode_image_bytes(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    quality = evaluate_image_quality(original)
    preprocessed = preprocess_document_image(original, document_type="IDENTITY_CARD")
    engine = get_ocr_engine()
    ocr_result = engine.run_ocr(preprocessed.image)

    lines = [
        OcrLineDto(
            text=line["text"],
            confidence=line["confidence"],
            bbox=line.get("bbox", []),
            page=1,
        )
        for line in ocr_result.get("lines", [])
    ]
    parsed_fields = parse_vietnamese_identity_ocr(ocr_result.get("lines", []), side=side.upper())

    qr_b64: str | None = None
    if includeQrCrop:
        qr_roi = crop_cccd_qr_region(preprocessed.image)
        qr_b64 = base64.b64encode(encode_png_bytes(qr_roi)).decode("ascii")

    warnings = list(quality.warnings)
    if not lines:
        warnings.append("OCR_EMPTY_RESULT")

    elapsed_ms = int((time.perf_counter() - started) * 1000)
    logger.info(
        "identity_scan completed side=%s lines=%d usable=%s ms=%d",
        side.upper(),
        len(lines),
        quality.usable_for_ocr,
        elapsed_ms,
    )
    return IdentityScanServiceResponse(
        engine=ocr_result.get("engine", "PaddleOCR"),
        processingMs=elapsed_ms,
        quality=ImageQualityDto(**quality.to_dict()),
        preprocessing={
            "perspectiveCorrected": preprocessed.perspective_corrected,
            "skewAngleDeg": preprocessed.skew_angle_deg,
            "appliedSteps": preprocessed.applied_steps,
            "originalWidth": preprocessed.original_width,
            "originalHeight": preprocessed.original_height,
            "processedWidth": preprocessed.processed_width,
            "processedHeight": preprocessed.processed_height,
        },
        ocrLines=lines,
        rawText=ocr_result.get("fullText", ""),
        qrRegionBase64=qr_b64,
        fields=parsed_fields,
        warnings=warnings,
    )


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

    page_images: list[np.ndarray] = []
    for upload in files:
        raw = await _read_upload_bytes(upload)
        filename = (upload.filename or "").lower()
        content_type = (upload.content_type or "").lower()
        if content_type == "application/pdf" or filename.endswith(".pdf"):
            page_images.extend(_render_pdf_pages_to_bgr(raw))
        else:
            try:
                page_images.append(decode_image_bytes(raw))
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=f"Invalid image '{upload.filename}': {exc}") from exc

    if len(page_images) > settings.max_pdf_pages:
        raise HTTPException(
            status_code=413,
            detail=f"Total page count exceeds limit ({settings.max_pdf_pages})",
        )

    engine = get_ocr_engine()
    pages_dto: list[PageOcrResultDto] = []
    pages_raw_for_layout: list[dict[str, Any]] = []
    warnings: list[str] = []
    all_confidences: list[float] = []

    for idx, image in enumerate(page_images, start=1):
        quality = evaluate_image_quality(image)
        if quality.warnings:
            warnings.extend(f"PAGE_{idx}:{w}" for w in quality.warnings)

        preprocessed = preprocess_document_image(image, document_type="RENTAL_CONTRACT")
        ocr_result = engine.run_ocr(preprocessed.image)
        layout_blocks_raw = engine.run_layout_structure(preprocessed.image) if enableLayout else []

        lines_dto = [
            OcrLineDto(
                text=line["text"],
                confidence=line["confidence"],
                bbox=line.get("bbox", []),
                page=idx,
            )
            for line in ocr_result.get("lines", [])
        ]
        blocks_dto = [
            LayoutBlockDto(
                blockType=block.get("blockType", "text"),
                bbox=block.get("bbox", []),
                text=block.get("text", ""),
                html=block.get("html"),
                confidence=block.get("confidence", 0.0),
                page=idx,
            )
            for block in layout_blocks_raw
        ]
        avg_conf = float(ocr_result.get("averageConfidence", 0.0))
        if lines_dto:
            all_confidences.append(avg_conf)

        pages_dto.append(
            PageOcrResultDto(
                page=idx,
                engine=ocr_result.get("engine", "PaddleOCR"),
                width=preprocessed.processed_width,
                height=preprocessed.processed_height,
                skewAngleDeg=preprocessed.skew_angle_deg,
                perspectiveCorrected=preprocessed.perspective_corrected,
                quality=ImageQualityDto(**quality.to_dict()),
                lines=lines_dto,
                layoutBlocks=blocks_dto,
                fullText=ocr_result.get("fullText", ""),
                averageConfidence=avg_conf,
            )
        )
        pages_raw_for_layout.append(
            {
                "lines": ocr_result.get("lines", []),
                "layoutBlocks": layout_blocks_raw,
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
        engine="PaddleOCR+PP-StructureV3" if enableLayout else "PaddleOCR",
        processingMs=elapsed_ms,
        pageCount=len(pages_dto),
        pages=pages_dto,
        layout=layout_summary,
        rawText=layout_summary.get("fullText", ""),
        averageConfidence=mean_conf,
        warnings=warnings,
    )
