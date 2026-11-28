from __future__ import annotations

import cv2
import numpy as np
from fastapi.testclient import TestClient

from app.layout.analyzer import analyze_contract_layout
from app.main import app
from app.preprocessing.pipeline import crop_cccd_qr_region, preprocess_document_image
from app.quality.checker import evaluate_image_quality
from app.reconciliation.parser import normalize_iso_date, parse_vietnamese_identity_ocr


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


def test_quality_checker_detects_sharp_vs_blurry_and_glare():
    sharp = _make_sharp_document_image()
    sharp_report = evaluate_image_quality(sharp)
    assert not sharp_report.is_blurry
    assert not sharp_report.is_low_resolution
    assert sharp_report.usable_for_ocr

    blurry = cv2.GaussianBlur(sharp, (31, 31), 0)
    blur_report = evaluate_image_quality(blurry)
    assert blur_report.blur_score < sharp_report.blur_score
    assert blur_report.is_blurry
    assert "IMAGE_BLURRY" in blur_report.warnings

    glared = np.full((800, 1200, 3), 255, dtype=np.uint8)
    glare_report = evaluate_image_quality(glared)
    assert glare_report.has_glare
    assert glare_report.is_too_bright


def test_preprocessing_pipeline_preserves_shape_and_crops_qr_region():
    img = _make_sharp_document_image()
    result = preprocess_document_image(img, document_type="IDENTITY_CARD")
    assert result.processed_width >= 800
    assert result.processed_height >= 500
    assert "clahe_contrast_and_denoise" in result.applied_steps

    qr_crop = crop_cccd_qr_region(result.image)
    assert qr_crop.shape[0] > 0 and qr_crop.shape[1] > 0
    assert qr_crop.shape[1] < result.image.shape[1]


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


def test_health_and_quality_endpoint():
    client = TestClient(app)
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"

    sharp = _make_sharp_document_image()
    ok, buf = cv2.imencode(".png", sharp)
    assert ok
    q_resp = client.post(
        "/v1/quality/check",
        files={"file": ("sample.png", buf.tobytes(), "image/png")},
    )
    assert q_resp.status_code == 200
    assert q_resp.json()["usableForOcr"] is True
