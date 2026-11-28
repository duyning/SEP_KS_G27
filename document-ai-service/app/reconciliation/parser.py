from __future__ import annotations

import re
import unicodedata
from typing import Any


def _strip_accents(value: str) -> str:
    nfkd = unicodedata.normalize("NFD", value)
    return "".join(ch for ch in nfkd if unicodedata.category(ch) != "Mn").replace("đ", "d").replace("Đ", "D")


def normalize_iso_date(raw: str | None) -> str | None:
    if not raw:
        return None
    text = raw.strip()
    m = re.search(r"(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{4})", text)
    if m:
        day, month, year = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if 1 <= day <= 31 and 1 <= month <= 12 and 1900 <= year <= 2100:
            return f"{year:04d}-{month:02d}-{day:02d}"
    m2 = re.search(r"(\d{4})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{1,2})", text)
    if m2:
        year, month, day = int(m2.group(1)), int(m2.group(2)), int(m2.group(3))
        if 1 <= day <= 31 and 1 <= month <= 12 and 1900 <= year <= 2100:
            return f"{year:04d}-{month:02d}-{day:02d}"
    return None


def _make_field(
    field_name: str,
    raw_value: str | None,
    normalized_value: Any,
    confidence: float | None,
    bbox: Any = None,
    page: int = 1,
) -> dict[str, Any]:
    if raw_value is None or str(raw_value).strip() == "":
        return {
            "fieldName": field_name,
            "rawValue": None,
            "normalizedValue": None,
            "sources": [],
            "ocrConfidence": None,
            "verificationStatus": "MISSING",
            "evidence": None,
            "requiresReview": True,
        }
    return {
        "fieldName": field_name,
        "rawValue": raw_value.strip(),
        "normalizedValue": normalized_value,
        "sources": ["PADDLE_OCR"],
        "ocrConfidence": round(float(confidence), 4) if confidence is not None else None,
        "verificationStatus": "SINGLE_SOURCE",
        "evidence": {
            "page": page,
            "bbox": bbox,
            "source": "PADDLE_OCR",
            "rawSnippet": raw_value.strip()[:120],
        },
        "requiresReview": True,
    }


def parse_vietnamese_identity_ocr(lines: list[dict[str, Any]], side: str = "FRONT") -> dict[str, dict[str, Any]]:
    """Deterministic OCR line parser for Vietnamese CCCD/CMND without hallucination.

    Only returns values grounded in actual OCR lines. Cross-source reconciliation
    with ZXing QR and VLM happens in Spring Boot's DocumentReconciliationEngine.
    """
    fields: dict[str, dict[str, Any]] = {}
    normalized_lines = [(_strip_accents(str(line.get("text", ""))).upper(), line) for line in lines]

    def find_after(patterns: list[str], next_line_fallback: bool = True) -> tuple[str | None, float | None, Any]:
        for idx, (norm_text, line) in enumerate(normalized_lines):
            raw_text = str(line.get("text", "")).strip()
            for pat in patterns:
                m = re.search(pat, norm_text)
                if m:
                    # Extract slice from original accented text after ':' or matched prefix
                    colon_pos = raw_text.find(":")
                    if colon_pos != -1 and colon_pos + 1 < len(raw_text):
                        candidate = raw_text[colon_pos + 1 :].strip()
                        if candidate:
                            return candidate, line.get("confidence"), line.get("bbox")
                    if m.lastindex and m.group(1).strip():
                        return m.group(1).strip(), line.get("confidence"), line.get("bbox")
                    if next_line_fallback and idx + 1 < len(normalized_lines):
                        nxt = normalized_lines[idx + 1][1]
                        nxt_text = str(nxt.get("text", "")).strip()
                        if nxt_text:
                            return nxt_text, nxt.get("confidence"), nxt.get("bbox")
        return None, None, None

    # 1. Citizen ID number (strict 12 digits for CCCD or 9 digits for old CMND)
    id_raw, id_conf, id_bbox = None, None, None
    for _, line in normalized_lines:
        txt = str(line.get("text", ""))
        m = re.search(r"\b(\d{12})\b", txt)
        if m:
            id_raw = m.group(1)
            id_conf = line.get("confidence")
            id_bbox = line.get("bbox")
            break
    if not id_raw:
        for _, line in normalized_lines:
            txt = str(line.get("text", ""))
            m = re.search(r"\b(\d{9})\b", txt)
            if m:
                id_raw = m.group(1)
                id_conf = line.get("confidence")
                id_bbox = line.get("bbox")
                break
    fields["idNumber"] = _make_field("idNumber", id_raw, id_raw, id_conf, id_bbox)

    # 2. Full name
    name_raw, name_conf, name_bbox = find_after([r"HO VA TEN\s*[:/\-]\s*(.*)", r"FULL NAME\s*[:/\-]\s*(.*)"])
    if name_raw:
        name_norm = re.sub(r"\s+", " ", name_raw).strip()
    else:
        name_norm = None
    fields["fullName"] = _make_field("fullName", name_raw, name_norm, name_conf, name_bbox)

    # 3. Date of birth
    dob_raw, dob_conf, dob_bbox = find_after([r"NGAY SINH\s*[:/\-]\s*(.*)", r"DATE OF BIRTH\s*[:/\-]\s*(.*)"])
    fields["dateOfBirth"] = _make_field("dateOfBirth", dob_raw, normalize_iso_date(dob_raw), dob_conf, dob_bbox)

    # 4. Gender
    gender_raw, gender_conf, gender_bbox = find_after([r"GIOI TINH\s*[:/\-]\s*(.*)", r"SEX\s*[:/\-]\s*(.*)"], False)
    gender_norm = None
    if gender_raw:
        g = _strip_accents(gender_raw).upper()
        if "NAM" in g or "MALE" in g and "FEMALE" not in g:
            gender_norm = "Nam"
        elif "NU" in g or "FEMALE" in g:
            gender_norm = "Nữ"
    fields["gender"] = _make_field("gender", gender_raw, gender_norm, gender_conf, gender_bbox)

    # 5. Nationality
    nat_raw, nat_conf, nat_bbox = find_after([r"QUOC TICH\s*[:/\-]\s*(.*)", r"NATIONALITY\s*[:/\-]\s*(.*)"], False)
    fields["nationality"] = _make_field("nationality", nat_raw, nat_raw, nat_conf, nat_bbox)

    # 6. Place of origin
    origin_raw, origin_conf, origin_bbox = find_after([r"QUE QUAN\s*[:/\-]\s*(.*)", r"PLACE OF ORIGIN\s*[:/\-]\s*(.*)"])
    fields["placeOfOrigin"] = _make_field("placeOfOrigin", origin_raw, origin_raw, origin_conf, origin_bbox)

    # 7. Permanent address / Place of residence
    addr_raw, addr_conf, addr_bbox = find_after(
        [r"NOI THUONG TRU\s*[:/\-]\s*(.*)", r"PLACE OF RESIDENCE\s*[:/\-]\s*(.*)"]
    )
    fields["permanentAddress"] = _make_field("permanentAddress", addr_raw, addr_raw, addr_conf, addr_bbox)

    # 8. Issue date / Expiry date / Issue place
    issue_raw, issue_conf, issue_bbox = find_after(
        [r"NGAY,\s*THANG,\s*NAM\s*[:/\-]?\s*(.*)", r"NGAY CAP\s*[:/\-]\s*(.*)", r"DATE OF ISSUE\s*[:/\-]\s*(.*)"]
    )
    fields["issueDate"] = _make_field("issueDate", issue_raw, normalize_iso_date(issue_raw), issue_conf, issue_bbox)

    exp_raw, exp_conf, exp_bbox = find_after(
        [r"CO GIA TRI DEN\s*[:/\-]?\s*(.*)", r"DATE OF EXPIRY\s*[:/\-]\s*(.*)"]
    )
    fields["expiryDate"] = _make_field("expiryDate", exp_raw, normalize_iso_date(exp_raw), exp_conf, exp_bbox)

    issue_place_raw, issue_place_conf, issue_place_bbox = find_after(
        [r"(CUC CANH SAT\s+.*)", r"NOI CAP\s*[:/\-]\s*(.*)"]
    )
    fields["issuePlace"] = _make_field(
        "issuePlace", issue_place_raw, issue_place_raw, issue_place_conf, issue_place_bbox
    )

    return fields
