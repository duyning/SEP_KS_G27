# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. engine.py · F00015 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «engine».
# Phụ thuộc nội bộ gồm «config.py».
# Được tham chiếu từ «routes.py», «main.py», «test_pipeline.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «PaddleOcrEngine», «__init__», «available», «structure_available», «init_error», «warmup», «recognize_page».
from __future__ import annotations

import logging
from typing import Any, Dict, List
from unicodedata import normalize
import numpy as np

from app.core.config import settings

logger = logging.getLogger("document_ai.ocr")


# Tổ chức dữ liệu và phương thức cho nhận dạng ký tự.
class PaddleOcrEngine:
    """
    Singleton lifecycle wrapper around PaddleOCR + PP-StructureV3.
    Models are loaded once at startup (or lazily on first call) and reused across all requests.
    """

    # Xử lý «__init__» trong phạm vi «engine.py».
    def __init__(self) -> None:
        self._ocr: Any = None
        self._structure: Any = None
        self._available = False
        self._structure_available = False
        self._init_error: str = ""

    # Xử lý «available» trong phạm vi «engine.py».
    # Decorator áp dụng gồm «property».
    # Kết quả theo kiểu «bool».
    @property
    def available(self) -> bool:
        return self._available

    # Xử lý «structure_available» trong phạm vi «engine.py».
    # Decorator áp dụng gồm «property».
    # Kết quả theo kiểu «bool».
    @property
    def structure_available(self) -> bool:
        return self._structure_available

    # Xử lý «init_error» trong phạm vi «engine.py».
    # Decorator áp dụng gồm «property».
    # Kết quả theo kiểu «str».
    @property
    def init_error(self) -> str:
        return self._init_error

    # Xử lý «warmup» trong phạm vi «engine.py».
    # Điểm gọi trong thân hàm gồm «settings.device.lower», «settings.ocr_lang.lower», «PaddleOCR», «logger.info», «logger.warning», «PPStructureV3».
    def warmup(self) -> None:
        if self._ocr is not None:
            return
        try:
            from paddleocr import PaddleOCR  # type: ignore

            use_gpu = settings.device.lower() == "gpu"
            vietnamese = settings.ocr_lang.lower() == "vi"
            model_options = {"lang": settings.ocr_lang, "ocr_version": "PP-OCRv3" if vietnamese else None}
            if vietnamese and settings.text_recognition_model_dir:
                model_options = {
                    "text_detection_model_name": "PP-OCRv5_mobile_det",
                    "text_det_unclip_ratio": 2.0,
                    "text_recognition_model_name": "latin_PP-OCRv5_mobile_rec",
                    "text_recognition_model_dir": settings.text_recognition_model_dir,
                }
            self._ocr = PaddleOCR(
                use_doc_orientation_classify=False,
                use_doc_unwarping=False,
                use_textline_orientation=True,
                device="gpu" if use_gpu else "cpu",
                **model_options,
            )
            self._available = True
            logger.info("PaddleOCR initialized (lang=%s, device=%s)", settings.ocr_lang, settings.device)
        except Exception as exc:  # pragma: no cover - runtime dependency dependent
            self._init_error = f"PaddleOCR unavailable: {exc.__class__.__name__}"
            self._available = False
            logger.warning("PaddleOCR initialization skipped: %s", exc.__class__.__name__)

        if settings.enable_structure_v3:
            try:
                from paddleocr import PPStructureV3  # type: ignore

                self._structure = PPStructureV3(device="gpu" if settings.device.lower() == "gpu" else "cpu")
                self._structure_available = True
                logger.info("PP-StructureV3 initialized")
            except Exception as exc:  # pragma: no cover
                self._structure_available = False
                logger.warning("PP-StructureV3 unavailable: %s", exc.__class__.__name__)

    # Xử lý «recognize_page» trong phạm vi «engine.py».
    # Đầu vào gồm «image_bgr», «page_number».
    # Điểm gọi trong thân hàm gồm «self.warmup», «self._ocr.predict», «isinstance», «page_item.get», «zip», «float».
    def recognize_page(self, image_bgr: np.ndarray, page_number: int = 1) -> Dict[str, Any]:
        if self._ocr is None and settings.lazy_load:
            self.warmup()
        if not self._available or self._ocr is None:
            return {
                "pageNumber": page_number,
                "lines": [],
                "fullText": "",
                "averageConfidence": 0.0,
                "source": "PADDLE_OCR",
                "engineAvailable": False,
                "error": self._init_error or "PaddleOCR not initialized",
            }

        raw_result = self._ocr.predict(image_bgr)
        lines: List[Dict[str, Any]] = []
        confidences: List[float] = []

        for page_item in raw_result or []:
            texts = page_item.get("rec_texts", []) if isinstance(page_item, dict) else []
            scores = page_item.get("rec_scores", []) if isinstance(page_item, dict) else []
            polys = page_item.get("rec_polys", []) if isinstance(page_item, dict) else []
            for text, score, poly in zip(texts, scores, polys):
                if not isinstance(text, str) or not text:
                    continue
                conf = float(score)
                bbox = [[int(round(pt[0])), int(round(pt[1]))] for pt in poly]
                lines.append(
                    {
                        "pageNumber": page_number,
                        "text": normalize("NFC", text),
                        "confidence": round(conf, 4),
                        "boundingBox": bbox,
                        "source": "PADDLE_OCR",
                    }
                )
                confidences.append(conf)

        # Preserve top-to-bottom, left-to-right reading order
        lines.sort(key=lambda item: (item["boundingBox"][0][1] // 14, item["boundingBox"][0][0]))
        full_text = "\n".join(line["text"] for line in lines)
        avg_conf = round(sum(confidences) / len(confidences), 4) if confidences else 0.0

        return {
            "pageNumber": page_number,
            "lines": lines,
            "fullText": full_text,
            "averageConfidence": avg_conf,
            "source": "PADDLE_OCR",
            "engineAvailable": True,
            "error": None,
        }

    # Xử lý «analyze_layout» trong phạm vi bố cục.
    # Đầu vào gồm «image_bgr», «page_number».
    # Điểm gọi trong thân hàm gồm «self.warmup», «self._structure.predict», «enumerate», «isinstance», «item.get», «str».
    def analyze_layout(self, image_bgr: np.ndarray, page_number: int = 1) -> Dict[str, Any]:
        if self._structure is None and settings.lazy_load and settings.enable_structure_v3:
            self.warmup()
        if not self._structure_available or self._structure is None:
            return {
                "pageNumber": page_number,
                "blocks": [],
                "tables": [],
                "source": "PP_STRUCTURE_V3",
                "engineAvailable": False,
            }

        output = self._structure.predict(image_bgr)
        blocks: List[Dict[str, Any]] = []
        tables: List[Dict[str, Any]] = []

        for idx, item in enumerate(output or []):
            layout_blocks = item.get("parsing_res_list", []) if isinstance(item, dict) else []
            for b_idx, block in enumerate(layout_blocks):
                block_type = str(getattr(block, "label", None) or (block.get("block_label") if isinstance(block, dict) else "paragraph"))
                content = str(getattr(block, "content", None) or (block.get("block_content") if isinstance(block, dict) else ""))
                bbox = getattr(block, "bbox", None)
                if bbox is None:
                    bbox = block.get("block_bbox", []) if isinstance(block, dict) else []
                entry = {
                    "blockId": f"P{page_number}-B{idx}-{b_idx}",
                    "pageNumber": page_number,
                    "type": block_type.upper(),
                    "text": content,
                    "boundingBox": bbox,
                    "source": "PP_STRUCTURE_V3",
                }
                blocks.append(entry)
                if "TABLE" in entry["type"]:
                    tables.append(entry)

        return {
            "pageNumber": page_number,
            "blocks": blocks,
            "tables": tables,
            "source": "PP_STRUCTURE_V3",
            "engineAvailable": True,
        }


ocr_engine = PaddleOcrEngine()
