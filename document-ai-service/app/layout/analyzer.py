# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. analyzer.py · F00012 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «analyzer».
# Được tham chiếu từ «routes.py», «test_pipeline.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «_strip_accents», «_norm», «ContractSection», «classify_section_heading», «analyze_contract_layout», «to_dict».
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from typing import Any


# Xử lý «_strip_accents» trong phạm vi «analyzer.py».
# Đầu vào gồm «value».
# Điểm gọi trong thân hàm gồm «unicodedata.normalize», «replace», «join», «unicodedata.category».
# Kết quả theo kiểu «str».
def _strip_accents(value: str) -> str:
    nfkd = unicodedata.normalize("NFD", value)
    return "".join(ch for ch in nfkd if unicodedata.category(ch) != "Mn").replace("đ", "d").replace("Đ", "D")


# Xử lý «_norm» trong phạm vi «analyzer.py».
# Đầu vào gồm «value».
# Điểm gọi trong thân hàm gồm «strip», «re.sub», «upper», «_strip_accents».
# Kết quả theo kiểu «str».
def _norm(value: str) -> str:
    return re.sub(r"\s+", " ", _strip_accents(value).upper()).strip()


SECTION_PATTERNS: list[tuple[str, list[str]]] = [
    ("HEADER", ["CONG HOA XA HOI", "HOP DONG THUE", "SO:", "DOC LAP - TU DO"]),
    ("LANDLORD_SIDE_A", ["BEN A", "BEN CHO THUE", "CHU NHA", "CHU TRO", "DAI DIEN BEN A"]),
    ("TENANT_SIDE_B", ["BEN B", "BEN THUE", "NGUOI THUE", "DAI DIEN BEN B"]),
    ("ROOM_INFO", ["THONG TIN PHONG", "DOI TUONG HOP DONG", "PHONG SO", "DIA CHI NHA TRO", "TAI SAN BAN GIAO"]),
    ("RENT_AND_DEPOSIT", ["GIA THUE", "TIEN THUE", "TIEN COC", "DAT COC", "THANH TOAN", "CHU KY THU"]),
    ("DURATION", ["THOI HAN THUE", "THOI GIAN THUE", "NGAY BAT DAU", "NGAY KET THUC", "GIA HAN"]),
    ("UTILITIES_AND_FEES", ["TIEN DIEN", "TIEN NUOC", "DICH VU", "CHI SO DIEN", "CHI SO NUOC", "INTERNET", "GUI XE"]),
    ("RIGHTS_AND_OBLIGATIONS", ["QUYEN VA NGHIA VU", "TRACH NHIEM BEN A", "TRACH NHIEM BEN B", "NGHIA VU CUA"]),
    ("TERMINATION", ["CHAM DUT HOP DONG", "DON PHUONG CHAM DUT", "PHAT VI PHAM", "BOI THUONG"]),
    ("ADDITIONAL_TERMS", ["DIEU KHOAN BO SUNG", "CAM KET CHUNG", "THOA THUAN KHAC", "NOI QUY"]),
    ("SIGNATURE_BLOCK", ["DAI DIEN BEN A", "DAI DIEN BEN B", "KY VA GHI RO HO TEN", "CHU KY"]),
]


# Tổ chức dữ liệu và phương thức cho hợp đồng.
# Decorator áp dụng gồm «dataclass».
@dataclass
class ContractSection:
    section_type: str
    heading: str
    page: int
    lines: list[dict[str, Any]] = field(default_factory=list)
    tables: list[dict[str, Any]] = field(default_factory=list)
    text: str = ""

    # Chuẩn hóa hoặc chuyển đổi «to_dict» trong phạm vi «analyzer.py».
    # Điểm gọi trong thân hàm gồm «len».
    def to_dict(self) -> dict[str, Any]:
        return {
            "sectionType": self.section_type,
            "heading": self.heading,
            "page": self.page,
            "lineCount": len(self.lines),
            "tableCount": len(self.tables),
            "text": self.text,
            "tables": self.tables,
        }


# Xử lý «classify_section_heading» trong phạm vi «analyzer.py».
# Đầu vào gồm «text».
# Điểm gọi trong thân hàm gồm «_norm», «len», «re.match».
def classify_section_heading(text: str) -> str | None:
    normalized = _norm(text)
    if not normalized or len(normalized) > 160:
        return None
    for section_type, keywords in SECTION_PATTERNS:
        for kw in keywords:
            if kw in normalized:
                return section_type
    if re.match(r"^(DIEU\s+\d+|MUC\s+[IVX0-9]+|[IVX]+\.\s+)", normalized):
        return "CLAUSE_GENERIC"
    return None


# Xử lý «analyze_contract_layout» trong phạm vi hợp đồng · bố cục.
# Đầu vào gồm «pages_ocr».
# Điểm gọi trong thân hàm gồm «ContractSection», «enumerate», «page.get», «lower», «str», «block.get».
def analyze_contract_layout(
    pages_ocr: list[dict[str, Any]],
) -> dict[str, Any]:
    """Combine OCR reading-order lines and PP-StructureV3 layout blocks into contract sections."""
    sections: list[ContractSection] = []
    current = ContractSection(section_type="HEADER", heading="Phần mở đầu", page=1)
    tables: list[dict[str, Any]] = []
    full_lines: list[str] = []

    for page_idx, page in enumerate(pages_ocr, start=1):
        lines = page.get("lines", [])
        layout_blocks = page.get("layoutBlocks", [])

        for block in layout_blocks:
            if str(block.get("blockType", "")).lower() == "table":
                table_entry = {
                    "page": page_idx,
                    "bbox": block.get("bbox"),
                    "text": block.get("text", ""),
                    "html": block.get("html"),
                }
                tables.append(table_entry)
                current.tables.append(table_entry)

        for line in lines:
            text = str(line.get("text", "")).strip()
            if not text:
                continue
            full_lines.append(text)
            detected = classify_section_heading(text)
            if detected and detected != current.section_type and (current.lines or current.tables):
                current.text = "\n".join(str(item.get("text", "")) for item in current.lines).strip()
                sections.append(current)
                current = ContractSection(section_type=detected, heading=text, page=page_idx)
            elif detected and not current.lines:
                current.section_type = detected
                current.heading = text
                current.page = page_idx

            current.lines.append(
                {
                    "text": text,
                    "confidence": line.get("confidence", 0.0),
                    "bbox": line.get("bbox"),
                    "page": page_idx,
                }
            )

    if current.lines or current.tables:
        current.text = "\n".join(str(item.get("text", "")) for item in current.lines).strip()
        sections.append(current)

    return {
        "pageCount": len(pages_ocr),
        "sections": [sec.to_dict() for sec in sections],
        "tables": tables,
        "fullText": "\n".join(full_lines),
        "detectedSectionTypes": sorted({sec.section_type for sec in sections}),
    }
