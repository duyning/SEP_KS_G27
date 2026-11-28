from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field


VerificationStatus = Literal[
    "MATCHED",
    "CONFLICT",
    "SINGLE_SOURCE",
    "INVALID",
    "MISSING",
    "USER_CONFIRMED",
]


class ImageQualityDto(BaseModel):
    width: int
    height: int
    blurScore: float
    glareRatio: float
    meanBrightness: float
    isBlurry: bool
    hasGlare: bool
    isTooDark: bool
    isTooBright: bool
    isLowResolution: bool
    usableForOcr: bool
    warnings: list[str] = Field(default_factory=list)


class OcrLineDto(BaseModel):
    text: str
    confidence: float
    bbox: list[list[float]] = Field(default_factory=list)
    page: int = 1


class LayoutBlockDto(BaseModel):
    blockType: str
    bbox: list[float] = Field(default_factory=list)
    text: str = ""
    html: str | None = None
    confidence: float = 0.0
    page: int = 1


class PageOcrResultDto(BaseModel):
    page: int
    engine: str
    width: int
    height: int
    skewAngleDeg: float = 0.0
    perspectiveCorrected: bool = False
    quality: ImageQualityDto
    lines: list[OcrLineDto] = Field(default_factory=list)
    layoutBlocks: list[LayoutBlockDto] = Field(default_factory=list)
    fullText: str = ""
    averageConfidence: float = 0.0


class FieldEvidenceDto(BaseModel):
    page: int = 1
    bbox: list[Any] | None = None
    source: str
    rawSnippet: str | None = None


class ExtractedFieldDto(BaseModel):
    fieldName: str
    rawValue: str | None = None
    normalizedValue: Any = None
    sources: list[str] = Field(default_factory=list)
    ocrConfidence: float | None = None
    verificationStatus: VerificationStatus = "MISSING"
    evidence: FieldEvidenceDto | None = None
    requiresReview: bool = True


class IdentityScanServiceResponse(BaseModel):
    documentType: str = "IDENTITY_CARD"
    engine: str
    processingMs: int
    quality: ImageQualityDto
    preprocessing: dict[str, Any] = Field(default_factory=dict)
    ocrLines: list[OcrLineDto] = Field(default_factory=list)
    rawText: str = ""
    qrRegionBase64: str | None = None
    fields: dict[str, ExtractedFieldDto] = Field(default_factory=dict)
    warnings: list[str] = Field(default_factory=list)


class ContractAnalyzeServiceResponse(BaseModel):
    documentType: str = "RENTAL_CONTRACT"
    engine: str
    processingMs: int
    pageCount: int
    pages: list[PageOcrResultDto] = Field(default_factory=list)
    layout: dict[str, Any] = Field(default_factory=dict)
    rawText: str = ""
    averageConfidence: float = 0.0
    warnings: list[str] = Field(default_factory=list)


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    ocrRuntime: dict[str, Any]
