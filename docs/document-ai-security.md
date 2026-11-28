# NestHub Document Intelligence — Security & Privacy Controls

## 1. Threat Model & Protected Assets
- **Citizen Identity Cards (CCCD/CMND)**: 12-digit / 9-digit identity numbers, full name, birth date, permanent address, raw QR strings, front/back photos.
- **Rental Contracts**: Landlord and tenant PII, financial terms, signatures, uploaded scans, generated DOCX/PDF files.
- **Internal Service & AI Credentials**: `DOCUMENT_AI_SERVICE_TOKEN`, `GEMINI_API_KEY`, `TENANT_IDENTITY_VLM_API_KEY`, `APP_JWT_SECRET`.

---

## 2. Implemented Controls

### 2.1 Private Object Storage & Key Hygiene (`LocalPrivateObjectStorage`)
- Every binary is stored outside public static web directories under `./storage/private-documents` (or configured private S3 bucket).
- Storage keys are strictly UUID-based (`documents/{category}/yyyy/MM/{uuid}.{ext}`) — **never** contain CCCD digits, tenant names, room numbers, or raw uploaded filenames.
- Strict path normalization (`resolveSafe`) blocks `..` traversal and absolute-path injection.
- Originals are written with `CREATE_NEW` immutability and indexed with SHA-256 checksums.

### 2.2 PII Masking & Safe Audit Logging (`PiiMasker` + `DocumentAuditService`)
- `PiiMasker.maskIdentityNumber("001204012345")` → `********2345`.
- `PiiMasker.maskPhone("0987654321")` → `*******321`.
- `PiiMasker.sanitizeAuditMetadata(...)` automatically redacts keys matching `token|secret|apikey|qr` (`[REDACTED]`) and omits `rawText|transcript|body` (`[OMITTED:<len>_CHARS]`).
- Neither Spring Boot nor Python FastAPI logs raw CCCD images, QR payloads, or full contract text.

### 2.3 Access Control (RBAC + Owner Isolation)
- All Document Intelligence endpoints require authenticated JWTs via `@PreAuthorize`.
- `DocumentProcessingOrchestrator.requireOwnedDocument` and `requireOwnedContract` verify `ownerUserId == currentUser.getUserId()` on every status, extraction, validation, confirm, reprocess, version list, and download call. Cross-host attempts return `HTTP 403 Forbidden` (verified by `DocumentIntelligenceApiTests`).
- All sensitive JSON and file responses include `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.

### 2.4 Prompt Injection & Anti-Hallucination Defenses
- Strict JSON schemas (`src/main/resources/schemas/*.schema.json`) + independent `DocumentSchemaValidator` reject unexpected fields, malformed dates, and invalid ID formats before business logic runs.
- `DocumentPrompts` explicitly treats document text as untrusted data and forbids fabricating missing values or guessing characters.
- `DocumentReconciliationEngine` never silently overwrites or guesses when two sources disagree on critical fields — it sets `verificationStatus = CONFLICT` and blocks confirmation (`validation.canConfirm = false`) until the user explicitly chooses or edits the value.

### 2.5 Upload & Processing Guardrails
- Strict MIME + magic-byte validation (`%PDF-` for PDF, OOXML `PK` + Apache POI parse for `.docx`, ImageIO decode for JPG/PNG).
- Enforced max file size (`10 MB` configurable), max page limit (`20 pages`), bounded retries, and shared-secret Bearer token between Spring Boot and `document-ai-service`.
- Retention metadata (`retention_until`) defaults to 90 days for `IDENTITY_CARD` documents and 3 years for `RENTAL_CONTRACT` documents.
