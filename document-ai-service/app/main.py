# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. main.py · F00013 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «main».
# Phụ thuộc nội bộ gồm «routes.py», «config.py», «engine.py».
# Được tham chiếu từ «test_pipeline.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «lifespan».
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.routes import router
from app.core.config import settings
from app.ocr.engine import ocr_engine

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("document-ai-service")


# Xử lý «lifespan» trong phạm vi «main.py».
# Đầu vào gồm «_app».
# Điểm gọi trong thân hàm gồm «logger.info», «ocr_engine.warmup».
# Decorator áp dụng gồm «asynccontextmanager».
@asynccontextmanager
async def lifespan(_app: FastAPI):
    if settings.warmup_on_startup:
        logger.info("Warming up OCR models on startup (device=%s)", settings.device)
        ocr_engine.warmup()
    yield


app = FastAPI(
    title="NestHub Document AI Service",
    version="1.0.0",
    description="OpenCV + PaddleOCR + PP-StructureV3 Document Intelligence microservice for NestHub",
    lifespan=lifespan,
)
app.include_router(router)
