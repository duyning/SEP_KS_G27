# NestHub Document Intelligence — System Architecture

## 1. High-Level Hybrid Architecture

```mermaid
flowchart TD
    Client["Website (ReactJS) / Mobile (Expo)"] --> API["Spring Boot REST API (/api/documents, /api/identity-cards, /api/contracts, /api/host/rental-contracts)"]
    API --> Auth["RBAC + Owner/Room Access Control + Rate Limiter + Audit Log"]
    Auth --> Orch["Document Processing Orchestrator (Async Jobs + Idempotency + SHA-256 Cache)"]
    Orch --> Detect["Document Type & MIME Signature Detector"]

    Detect -->|"PDF (trustworthy text layer)"| PDFBox["Apache PDFBox Text Extractor"]
    Detect -->|"DOCX"| POI["Apache POI DOCX Reader (Paragraphs, Tables, Headers, Footers)"]
    Detect -->|"JPG/PNG or Scanned/Hybrid PDF"| Quality["Image Quality Gate (Blur, Glare, Resolution, Brightness)"]

    Quality -->|"Quality Failed"| Retake["Flag REQUIRES_RETAKE (Never Hallucinate)"]
    Quality -->|"Quality OK"| HybridSwitch{"document-ai-service enabled?"}

    HybridSwitch -->|"Yes (Hybrid Pipeline)"| PySvc["Python FastAPI Document AI Service"]
    PySvc --> OpenCV["OpenCV Preprocessing (Deskew, Perspective Crop, Denoise, CLAHE)"]
    OpenCV --> Paddle["PaddleOCR (Vietnamese Text + BBox + Confidence)"]
    Paddle --> Layout["PP-StructureV3 (Headings, Clauses, Tables, Signatures)"]

    Quality -->|"CCCD Image"| ZXing["ZXing Multi-Pass QR Decoder (Full + ROI + Rotations)"]

    HybridSwitch -->|"No / Fallback on Uncertain Regions"| VLM["Existing VLM Gateway (HH Tech / Gemini / Claude)"]
    Layout -->|"Low-confidence or Complex Region"| VLM

    PDFBox --> Extract["AI Structured Extraction + Deterministic Parser"]
    POI --> Extract
    Layout --> Extract
    VLM --> Extract

    Extract --> Schema["Independent JSON Schema Validator"]
    Schema --> Reconcile["Cross-Source Data Reconciliation Engine (OCR + QR + VLM)"]
    ZXing --> Reconcile
    Reconcile --> BizVal["Spring Boot Business Validation Engine"]
    BizVal --> Review["User Review & Diff Auto-Fill (Website / Mobile)"]
    Review -->|"Explicit User Confirmation"| Confirm["Confirmed Transaction"]

    Confirm --> MySQL["MySQL (Metadata, Jobs, Fields, Audits, Contracts, Utility Baselines)"]
    Confirm --> ObjStore["Private Object Storage (Originals, Processed, Templates, Generated)"]
    ObjStore --> TplEngine["Apache POI Contract Template Engine"]
    TplEngine --> Export["Versioned DOCX & PDF Generator (LibreOffice / PDFBox Fallback)"]
```

---

## 2. Separation of Concerns

| Layer | Technology | Strict Responsibility |
|---|---|---|
| Image Preprocessing & Quality | OpenCV (Python) + Java Quality Gate | Blur/glare/resolution validation, document boundary detection, deskew, perspective warp, controlled contrast enhancement. Never alters original file. |
| Primary OCR (Images / Scanned PDF) | PaddleOCR (Python FastAPI) | Verbatim Vietnamese text recognition with per-line bounding boxes and confidence scores. Never corrects spelling or invents missing content. |
| Layout & Clause Structure | PP-StructureV3 (Python FastAPI) | Identifies titles, headings, clauses, tables, cells, headers, footers, and signature blocks in reading order. |
| CCCD QR Decoding | ZXing 3.5.4 (Spring Boot) | Multi-pass QR detection & decoding (full image, corner ROIs, 90/180/270° rotations, contrast passes). Data extraction only, not eKYC identity verification. |
| Native Digital Documents | Apache PDFBox 3.0.4 & Apache POI 5.4.0 | Direct lossless extraction from digital PDF text layers and `.docx` documents without invoking VLM. |
| Semantic Fallback & Mapping | Existing VLM/LLM (`ContractVisionGateway`, Gemini, Claude) | Invoked only for unreadable/complex regions or semantic field extraction with task-specific prompts, bounded retries, timeout, and circuit breaker. |
| Schema & Business Integrity | `DocumentSchemaValidator` + `DocumentBusinessValidator` | Independent JSON Schema enforcement, CCCD format/date checks, contract financial/date/room-ownership/overlap checks. |
| Cross-Source Reconciliation | `DocumentReconciliationEngine` | Reconciles OCR + QR + VLM + Regex per field into `MATCHED`, `CONFLICT`, `SINGLE_SOURCE`, `INVALID`, `MISSING`, `USER_CONFIRMED`. Never silently picks a winner on critical conflicts. |
| Contract Generation | `ContractTemplateEngine` (Apache POI + PDFBox/LibreOffice) | Deterministic `{{placeholder}}` rendering across split Word runs, preserving fonts/tables/headers/footers, outputting versioned DOCX and PDF without overwriting signed documents. |
| Storage | MySQL + Private Object Storage (Local / S3-MinIO) | MySQL holds structured metadata, jobs, audit logs, and confirmed business records; Object Storage holds immutable binaries keyed by random UUIDs. |

---

## 3. Document Processing State Machine

```mermaid
stateDiagram-v2
    [*] --> UPLOADED
    UPLOADED --> VALIDATING
    VALIDATING --> PREPROCESSING
    VALIDATING --> FAILED
    PREPROCESSING --> OCR_PROCESSING
    PREPROCESSING --> REQUIRES_REVIEW: Low image quality
    OCR_PROCESSING --> LAYOUT_ANALYSIS
    LAYOUT_ANALYSIS --> AI_EXTRACTING
    AI_EXTRACTING --> DATA_VALIDATING
    DATA_VALIDATING --> REQUIRES_REVIEW: Conflicts / Invalid / Missing required
    DATA_VALIDATING --> READY_FOR_CONFIRMATION: All required valid & matched
    REQUIRES_REVIEW --> CONFIRMED: User reviews & confirms
    READY_FOR_CONFIRMATION --> CONFIRMED: User confirms
    CONFIRMED --> COMPLETED
    UPLOADED --> CANCELLED
    PREPROCESSING --> CANCELLED
    OCR_PROCESSING --> CANCELLED
    FAILED --> VALIDATING: Bounded Reprocess
```

---

## 4. Module Layout

### Python Document AI Service (`document-ai-service/`)
- `app/api/` — FastAPI routes (`/health`, `/v1/ocr/process`, `/v1/identity/preprocess-and-ocr`, `/v1/contracts/analyze`)
- `app/core/` — Settings, model lifecycle manager (singleton warm-up, CPU/GPU auto-detection), PII-safe logging
- `app/quality/` — OpenCV blur (Laplacian variance), glare, brightness, resolution, corner/cut-off checks
- `app/preprocessing/` — OpenCV document detection, 4-point perspective warp, deskew, rotation, shadow/CLAHE normalization, CCCD front/back & QR ROI detection
- `app/ocr/` — PaddleOCR Vietnamese runner returning normalized `{ pageNumber, text, confidence, boundingBox, source }`
- `app/layout/` — PP-StructureV3 document layout analyzer (titles, headings, paragraphs, tables, signature regions, reading order)
- `app/extraction/` — Prompt templates, structured extraction & JSON Schema validation
- `app/reconciliation/` — Multi-source field reconciliation
- `app/tests/` — Automated pytest suite using synthetic anonymized Vietnamese fixtures

### Spring Boot Backend (`src/main/java/org/hlrcs/document/`)
- `config/` — `DocumentAiProperties`, async executor, storage configuration
- `entity/` & `repository/` — `DocumentRecord`, `DocumentProcessingJob`, `DocumentAuditLog`, `ContractTemplateAsset`, `ContractTemplateVersion`, `ContractDocumentVersion`
- `dto/` — Structured `ExtractedField`, `FieldEvidence`, `VerificationStatus`, job status, identity & contract extraction DTOs
- `storage/` — `DocumentObjectStorage`, `LocalPrivateObjectStorage`, `S3CompatibleObjectStorage`
- `client/` — `DocumentAiServiceClient` (HTTP client with timeout, bounded retry, circuit breaker)
- `quality/` — `DocumentImageQualityChecker` (Java 2D blur/glare/resolution guard)
- `extraction/` — `DocxContractReader`, `DocumentPrompts`, `DocumentSchemaValidator`, `EnhancedCitizenIdentityQr`
- `reconciliation/` — `DocumentReconciliationEngine`
- `validation/` — `DocumentBusinessValidator` (CCCD & Contract business rules)
- `orchestration/` — `DocumentProcessingOrchestrator` (idempotent async job pipeline + SHA-256 deduplication)
- `template/` & `generator/` — `ContractTemplateEngine` (Apache POI split-run placeholder replacement + validation), `ContractPdfExportService` (LibreOffice headless + PDFBox fallback)
- `service/` — `DocumentAuditService`, `PiiMasker`, `ContractTemplateService`, `HybridIdentityScanService`, `HybridContractScanService`
- `controller/` — `DocumentIntelligenceController`, `IdentityCardScanController`, `ContractIntelligenceController`
