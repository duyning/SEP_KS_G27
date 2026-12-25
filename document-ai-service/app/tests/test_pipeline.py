# Module Hợp đồng, thuê phòng và định danh · Kiểm thử. test_pipeline.py · F00024 · docs/modules/M03.md.
# Bao phủ các hành vi của «test_pipeline» qua các ca kiểm thử trong tệp.
# Phụ thuộc nội bộ gồm «config.py», «analyzer.py», «main.py», «engine.py», «pipeline.py», «checker.py», «parser.py».
# Điểm đọc đầu tiên gồm «_make_sharp_document_image», «test_quality_checker_detects_sharp_vs_blurry_and_glare», «test_preprocessing_pipeline_preserves_shape_and_crops_qr_region», «test_vietnamese_identity_ocr_parser_extracts_strict_grounded_fields», «test_contract_layout_analyzer_segments_vietnamese_contract», «test_health_and_quality_endpoint», «test_ocr_contract_endpoint_returns_lines_for_java_client».
from __future__ import annotations

from io import BytesIO

import cv2
import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.layout.analyzer import analyze_contract_layout
from app.main import app
from app.core.config import settings
from app.ocr.engine import ocr_engine
from app.preprocessing.pipeline import preprocess_document_image
from app.quality.checker import assess_image_quality
from app.reconciliation.parser import normalize_iso_date, parse_vietnamese_identity_ocr


# Xử lý «_make_sharp_document_image» trong phạm vi tài liệu.
# Đầu vào gồm «width», «height».
# Điểm gọi trong thân hàm gồm «np.full», «range», «cv2.putText».
# Kết quả theo kiểu «np.ndarray».
def _make_sharp_document_image(width: int = 1200, height: int = 800) -> np.ndarray:
    img = np.full((height, width, 3), 245, dtype=np.uint8)
    for y in range(80, height - 80, 45):
        cv2.putText(
            img,
            f"HOP DONG THUE PHONG TRO SO {y} - GIA THUE 3.500.000 VND",
            (60, y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (25, 25, 25),
            2,
            cv2.LINE_AA,
        )
    return img


# Xử lý «test_quality_checker_detects_sharp_vs_blurry_and_glare» trong phạm vi «test_pipeline.py».
# Điểm gọi trong thân hàm gồm «_make_sharp_document_image», «assess_image_quality», «cv2.GaussianBlur», «np.full».
def test_quality_checker_detects_sharp_vs_blurry_and_glare():
    sharp = _make_sharp_document_image()
    sharp_report = assess_image_quality(sharp)
    assert "BLURRY" not in sharp_report.issues
    assert "LOW_RESOLUTION" not in sharp_report.issues
    assert sharp_report.passed

    blurry = cv2.GaussianBlur(sharp, (31, 31), 0)
    blur_report = assess_image_quality(blurry)
    assert blur_report.blur_score < sharp_report.blur_score
    assert "BLURRY" in blur_report.issues

    glared = np.full((800, 1200, 3), 255, dtype=np.uint8)
    glare_report = assess_image_quality(glared)
    assert "GLARE" in glare_report.issues
    assert "OVEREXPOSED" in glare_report.issues


# Xử lý «test_preprocessing_pipeline_preserves_shape_and_crops_qr_region» trong phạm vi mã QR.
# Điểm gọi trong thân hàm gồm «_make_sharp_document_image», «preprocess_document_image».
def test_preprocessing_pipeline_preserves_shape_and_crops_qr_region():
    img = _make_sharp_document_image()
    result = preprocess_document_image(img, document_kind="IDENTITY_CARD")
    assert result.processed_bgr.shape[1] >= 800
    assert result.processed_bgr.shape[0] >= 500
    assert "CLAHE_DENOISE" in result.applied_steps

    qr_crop = result.qr_roi_bgr
    assert qr_crop is not None
    assert qr_crop.shape[0] > 0 and qr_crop.shape[1] > 0
    assert qr_crop.shape[1] < result.processed_bgr.shape[1]


# Xử lý «test_vietnamese_identity_ocr_parser_extracts_strict_grounded_fields» trong phạm vi định danh · nhận dạng ký tự.
# Điểm gọi trong thân hàm gồm «parse_vietnamese_identity_ocr», «normalize_iso_date».
def test_vietnamese_identity_ocr_parser_extracts_strict_grounded_fields():
    sample_lines = [
        {"text": "Số / No.: 001204012345", "confidence": 0.99, "bbox": [[10, 10], [200, 10], [200, 40], [10, 40]]},
        {"text": "Họ và tên / Full name: NGUYỄN VĂN AN", "confidence": 0.98, "bbox": []},
        {"text": "Ngày sinh / Date of birth: 15/08/2002", "confidence": 0.97, "bbox": []},
        {"text": "Giới tính / Sex: Nam", "confidence": 0.96, "bbox": []},
        {"text": "Nơi thường trú / Place of residence: Thạch Hòa, Thạch Thất, Hà Nội", "confidence": 0.94, "bbox": []},
        {"text": "Có giá trị đến / Date of expiry: 15/08/2027", "confidence": 0.95, "bbox": []},
    ]
    parsed = parse_vietnamese_identity_ocr(sample_lines)
    assert parsed["idNumber"]["normalizedValue"] == "001204012345"
    assert parsed["fullName"]["normalizedValue"] == "NGUYỄN VĂN AN"
    assert parsed["dateOfBirth"]["normalizedValue"] == "2002-08-15"
    assert parsed["gender"]["normalizedValue"] == "Nam"
    assert parsed["expiryDate"]["normalizedValue"] == "2027-08-15"
    assert parsed["issueDate"]["verificationStatus"] == "MISSING"
    assert normalize_iso_date("05.01.2026") == "2026-01-05"


# Xử lý «test_contract_layout_analyzer_segments_vietnamese_contract» trong phạm vi hợp đồng · bố cục.
# Điểm gọi trong thân hàm gồm «analyze_contract_layout», «len».
def test_contract_layout_analyzer_segments_vietnamese_contract():
    pages = [
        {
            "lines": [
                {"text": "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", "confidence": 0.99, "bbox": []},
                {"text": "HỢP ĐỒNG THUÊ PHÒNG TRỌ", "confidence": 0.99, "bbox": []},
                {"text": "BÊN A (BÊN CHO THUÊ): TRẦN VĂN BÌNH", "confidence": 0.97, "bbox": []},
                {"text": "BÊN B (BÊN THUÊ): LÊ THỊ HƯƠNG", "confidence": 0.97, "bbox": []},
                {"text": "ĐIỀU 2: GIÁ THUÊ VÀ TIỀN CỌC", "confidence": 0.96, "bbox": []},
                {"text": "Giá thuê: 3.500.000 VNĐ/tháng", "confidence": 0.98, "bbox": []},
                {"text": "ĐIỀU 3: TIỀN ĐIỆN, TIỀN NƯỚC VÀ DỊCH VỤ", "confidence": 0.95, "bbox": []},
                {"text": "ĐẠI DIỆN BÊN A       ĐẠI DIỆN BÊN B", "confidence": 0.94, "bbox": []},
            ],
            "layoutBlocks": [
                {"blockType": "table", "bbox": [0, 300, 800, 500], "text": "Điện | 3.800 đ/kWh", "html": None}
            ],
        }
    ]
    summary = analyze_contract_layout(pages)
    types = summary["detectedSectionTypes"]
    assert "LANDLORD_SIDE_A" in types
    assert "TENANT_SIDE_B" in types
    assert "RENT_AND_DEPOSIT" in types
    assert len(summary["tables"]) == 1


# Xử lý «test_health_and_quality_endpoint» trong phạm vi «test_pipeline.py».
# Đầu vào gồm «monkeypatch».
# Điểm gọi trong thân hàm gồm «monkeypatch.setattr», «TestClient», «client.get», «resp.json», «_make_sharp_document_image», «cv2.imencode».
def test_health_and_quality_endpoint(monkeypatch):
    monkeypatch.setattr(settings, "api_token", "test-only")
    client = TestClient(app)
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"

    sharp = _make_sharp_document_image()
    ok, buf = cv2.imencode(".png", sharp)
    assert ok
    blocked = client.post("/v1/quality/check", files={"file": ("sample.png", buf.tobytes(), "image/png")})
    assert blocked.status_code == 401
    q_resp = client.post(
        "/v1/quality/check",
        files={"file": ("sample.png", buf.tobytes(), "image/png")},
        headers={"Authorization": "Bearer test-only"},
    )
    assert q_resp.status_code == 200
    assert q_resp.json()["usableForOcr"] is True


# Xử lý «test_ocr_contract_endpoint_returns_lines_for_java_client» trong phạm vi nhận dạng ký tự · hợp đồng.
# Đầu vào gồm «monkeypatch», «file_type».
# Điểm gọi trong thân hàm gồm «monkeypatch.setattr», «_make_sharp_document_image», «BytesIO», «save», «Image.fromarray», «cv2.cvtColor».
# Decorator áp dụng gồm «pytest.mark.parametrize».
@pytest.mark.parametrize("file_type", ["png", "pdf"])
def test_ocr_contract_endpoint_returns_lines_for_java_client(monkeypatch, file_type):
    monkeypatch.setattr(settings, "api_token", "test-only")
    monkeypatch.setattr(ocr_engine, "recognize_page", lambda image, page_number: {
        "lines": [{"text": "Văn bản kiểm thử", "confidence": 0.99, "boundingBox": [[1, 2], [20, 3]]}],
        "fullText": "Văn bản kiểm thử",
        "averageConfidence": 0.99,
    })
    image = _make_sharp_document_image()
    data = BytesIO()
    if file_type == "pdf":
        image[image == 245] = 255
    Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB)).save(data, format=file_type.upper())
    content_type = "application/pdf" if file_type == "pdf" else "image/png"
    response = TestClient(app).post(
        "/v1/contracts/analyze",
        files={"files": (f"sample.{file_type}", data.getvalue(), content_type)},
        data={"enableLayout": "false"},
        headers={"Authorization": "Bearer test-only"},
    )
    assert response.status_code == 200
    result = response.json()
    assert result["pageCount"] == 1
    assert result["pages"][0]["quality"]["usableForOcr"] is True
    assert result["pages"][0]["lines"][0]["text"] == "Văn bản kiểm thử"
