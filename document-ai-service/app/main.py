from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.routes import router
from app.core.config import settings
from app.ocr.engine import get_ocr_engine

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("document-ai-service")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    engine = get_ocr_engine()
    if settings.warmup_on_startup:
        logger.info("Warming up OCR models on startup (device=%s)", settings.ocr_device)
        engine.warmup()
    yield


app = FastAPI(
    title="NestHub Document AI Service",
    version="1.0.0",
    description="OpenCV + PaddleOCR + PP-StructureV3 Document Intelligence microservice for NestHub",
    lifespan=lifespan,
)
app.include_router(router)
