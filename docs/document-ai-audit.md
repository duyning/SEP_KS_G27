# NestHub Document Intelligence — Audit Report

Date: 2026-11-27  
Repository: `Code/HL-RCS/HL-RCS` (Branch: `integration/final-merge`)  
Scope: Backend (Spring Boot 4.1.1 / Java 17), Website (React 19 / Vite 7), Mobile (React Native 0.88 / Expo 58), AI/VLM & Document Storage.

---

## 1. Executive Summary

NestHub already contains a substantial first-generation Document AI stack for Vietnamese citizen identity cards (CCCD/CMND) and rental contracts:

- **Backend**: `RentalContractController`, `RentalContractScanService`, `TenantIdentityVlm`, `ContractVisionGateway`, `CitizenIdentityQr`, `LandlordIdentityReader`, `ExternalContractOcrParser`, `ContractPdfCompiler`, `RentalContractService`, and `RentalContractDocument`.
- **Libraries already present in `pom.xml`**: `org.apache.pdfbox:pdfbox:3.0.4`, `com.google.zxing:core:3.5.4`, `spring-boot-starter-validation`, `spring-boot-starter-restclient`.
- **AI/VLM providers currently configured**:
  - Primary gateway (`ContractVisionGateway`, provider `"HH Tech"`, Anthropic Messages API format, default model `claude-opus-5-5`).
  - Direct Gemini (`gemini-3.1-flash-lite`, `rental.contract.scan.*`, `tenant.identity.vlm.*`).
  - Direct Claude (`claude-haiku-5-5`, `tenant.identity.claude.*`).
- **Website**: `TenantIdentityUpload.jsx`, `RentalContractScanPanel.jsx`, `ExternalContractWizard.jsx`, `RentalContractEditor.jsx`, `RentalContractPreview.jsx`, `rental-contract-pdf.js` (`pdfmake`).
- **Mobile**: `contract-scan-sheet.tsx`, `contract-scan-upload.ts`, `contract-wizard.ts`, `rental-contracts.ts`, `rental-contract-export.ts`.

However, the current pipeline relies almost exclusively on sending raw or lightly downscaled phone images directly to remote VLM endpoints for both OCR and field extraction, lacks OpenCV preprocessing, PaddleOCR/PP-StructureV3 local layout & text recognition, Apache POI DOCX reading/generation, structured per-field provenance/reconciliation, and async job orchestration.

---

## 2. Environment & Hardware Audit (Verified 2026-11-27)

| Resource | Observed Value | Implication |
|---|---|---|
| CPU | AMD Ryzen 5 6600H (6C / 12T) | Strong CPU for Java PDFBox/POI/ZXing and CPU-fallback OCR |
| RAM | 15.31 GB | Sufficient for Spring Boot + PaddleOCR / PP-StructureV3 with controlled concurrency |
| GPU | NVIDIA GeForce RTX 3050 Laptop (6 GB VRAM, CUDA 12.4) | Capable of GPU-accelerated PaddleOCR when CUDA/Python runtime is provisioned |
| Java / Maven | JDK 26.0.1 (`--release 17`), `./mvnw.cmd` | Backend builds & tests run natively |
| Node.js | v24.22.2 | Frontend & Mobile tests and Vite builds run natively |
| Python 3.x | **Not installed** (WindowsApps alias stub only) | Python FastAPI `document-ai-service` can be authored with full tests & Docker config, but live PaddleOCR/OpenCV execution requires installing Python 3.10–3.12 or Docker |
| Docker | **Not installed** | `Dockerfile` / `docker-compose.yml` provided ready for deployment |
| LibreOffice (`soffice`) | **Not installed** | Contract PDF generation supports LibreOffice headless when present + pure-Java PDFBox fallback when absent |

---

## 3. Detailed Findings & Root-Cause Matrix

### 3.1 Identity Card (CCCD) Scanning Issues

| # | Defect | Root Cause | Affected Files | Severity | Remediation |
|---|---|---|---|---|---|
| ID-1 | **Tenant CCCD ignores ZXing QR completely** | `TenantIdentityVlm.read()` sends raw JPG/PNG straight to VLM and explicitly instructs `"Không đọc QR"`. `CitizenIdentityQr` is only called in `LandlordIdentityReader`, never during tenant CCCD scan. | `TenantIdentityVlm.java`, `RentalContractScanService.java`, `CitizenIdentityQr.java` | **High** | Run multi-pass ZXing QR decoder (rotated/cropped/enhanced) in parallel with OCR + VLM, then reconcile all 3 sources via `DocumentReconciliationEngine`. |
| ID-2 | **Single-pass ZXing fails on angled, small, or low-contrast CCCD QR codes** | `CitizenIdentityQr.decode()` only tries one whole-image `HybridBinarizer` pass with no rotation, no top-right QR ROI crop, and no contrast normalization. | `CitizenIdentityQr.java` | **High** | Upgrade `CitizenIdentityQr` to attempt full-frame + top-right/bottom-left ROI crops + 90°/180°/270° rotations + `GlobalHistogramBinarizer` + contrast enhancement, and parse gender/old-CMND/Vietnamese CCCD variants safely. |
| ID-3 | **No image quality pre-check before sending to VLM** | Blurry, glared, dark, or tiny images are sent directly to remote VLM, causing hallucinated digits, wrong Vietnamese diacritics, and wasted API calls. | `TenantIdentityVlm.java`, `ContractPdfCompiler.java` | **High** | Add `DocumentImageQualityChecker` (resolution, Laplacian blur variance, glare ratio, brightness) + OpenCV preprocessing in `document-ai-service` (deskew, perspective crop, denoise, CLAHE contrast). Reject unusable images with clear retake prompt. |
| ID-4 | **Flat `Map<String, String>` return hides conflicts, raw values, and provenance** | `/rooms/{roomId}/tenant-identity` returns only `Map<String, String>` — callers cannot distinguish `MATCHED` vs `CONFLICT` vs `SINGLE_SOURCE`, cannot see raw vs normalized values, and cannot inspect evidence. | `RentalContractController.java`, `TenantIdentityVlm.java`, `TenantIdentityUpload.jsx` | **High** | Keep legacy endpoint backward-compatible while adding structured `/api/identity-cards/scan` and `/api/identity-cards/verify-fields` returning per-field `ExtractedField` (`rawValue`, `normalizedValue`, `sources`, `ocrConfidence`, `verificationStatus`, `evidence`, `requiresReview`). |
| ID-5 | **Silent auto-fill on Website without diff review** | `TenantIdentityUpload.jsx` immediately invokes `onRead(details)` and `RentalContractEditor.applyIdentity()` mutates draft fields without showing per-field conflict/source badges or side-by-side old-vs-new diff. | `TenantIdentityUpload.jsx`, `RentalContractEditor.jsx` | **Medium** | Upgrade `TenantIdentityUpload.jsx` to show per-field status badges (with icons + text, never color alone), raw vs normalized values, explicit diff choices when form fields already have values, and explicit user confirmation before applying. |

### 3.2 Rental Contract Scanning & Extraction Issues

| # | Defect | Root Cause | Affected Files | Severity | Remediation |
|---|---|---|---|---|---|
| CT-1 | **DOCX contracts are rejected at upload** | `RentalContractScanService.validateSingleFile()` only permits `image/jpeg`, `image/png`, `application/pdf`. Hosts with `.docx` templates/contracts must manually convert to PDF/screenshots first, losing fidelity. | `RentalContractScanService.java`, `rental-contract-scan.js`, `contract-scan-sheet.tsx` | **High** | Add `org.apache.poi:poi-ooxml` and `DocxContractReader` to extract paragraphs, tables, headers, and footers verbatim with zero VLM cost. Enable `.docx` across Backend, Website, and Mobile. |
| CT-2 | **VLM prompt in `scanWithVlm` asks model to compute `endDate` and rewrite `terms`** | Lines 973 & 989 of `RentalContractScanService.java` ask VLM to infer `endDate` from duration and produce "clean" `terms`, violating strict verbatim/no-inference principles and risking silent rewriting of clauses or numbers. | `RentalContractScanService.java` | **High** | Redesign separated task prompts (Section 11 rules: untrusted data isolation, zero inference, raw vs normalized separation, evidence citations) + enforce independent backend JSON Schema validation (`DocumentSchemaValidator`). |
| CT-3 | **No local OCR / Layout Engine (PaddleOCR + PP-StructureV3)** | All image pages and scanned PDFs depend 100% on remote VLM APIs (high latency 15–60s, non-deterministic across runs, full PII sent externally, cost per page). | `RentalContractScanService.java`, `ContractVisionGateway.java` | **High** | Build `document-ai-service` (Python FastAPI + OpenCV + PaddleOCR + PP-StructureV3) + Spring Boot `DocumentAiServiceClient` with feature flag (`document.ai.hybrid.enabled`), circuit breaker, bounded retries, and automatic graceful fallback to existing VLM. |
| CT-4 | **`mergeWithAi` silently overwrites deterministic regex values with AI values** | `ExternalContractOcrParser.mergeWithAi()` blindly runs `merged.put(k, v)` for every AI field, overwriting deterministic matches instead of flagging `CONFLICT` when sources disagree. | `ExternalContractOcrParser.java` | **High** | Implement `DocumentReconciliationEngine` that compares PDFBox/DOCX/PaddleOCR/Regex vs AI/VLM values per field, emitting `MATCHED`, `CONFLICT`, `SINGLE_SOURCE`, `INVALID`, or `MISSING` with evidence. |
| CT-5 | **No asynchronous job lifecycle for multi-page documents** | Synchronous HTTP calls risk timeouts on 5–20 page contracts and provide no server-side idempotency, cancellation, or real backend stage tracking. | `RentalContractController.java`, `RentalContractScanService.java` | **Medium** | Add `DocumentProcessingJob` entity + `DocumentProcessingOrchestrator` with real stage states (`UPLOADED` → `VALIDATING` → `PREPROCESSING` → `OCR_PROCESSING` → `LAYOUT_ANALYSIS` → `AI_EXTRACTING` → `DATA_VALIDATING` → `REQUIRES_REVIEW` → `READY_FOR_CONFIRMATION` → `CONFIRMED` → `COMPLETED` / `FAILED` / `CANCELLED`), SHA-256 deduplication, and bounded concurrency. |
| CT-6 | **No DOCX Contract Template Engine or server-side DOCX/PDF contract generation** | Templates in `RentalContractService.templates()` are 3 hardcoded plain-text strings; PDFs are only built client-side in React via `pdfmake`. Hosts cannot upload custom `.docx` templates with `{{placeholder}}` tags or download formatted DOCX/PDF versions from server. | `RentalContractService.java`, `RentalContractPreview.jsx`, `rental-contract-pdf.js` | **High** | Build `ContractTemplateEngine` using Apache POI (handling split Word `XWPFRun` placeholders, tables, headers, footers, dynamic services, missing placeholder validation, template versioning) + PDF conversion (LibreOffice headless + PDFBox fallback) + immutable versioned `ContractDocumentVersion` storage. |
| CT-7 | **Document binaries stored only in MySQL `LONGBLOB` with no Object Storage abstraction** | `RentalContractDocument.fileContent` and `HostApplicationIdentity` store raw binaries in MySQL, limiting scalability and lacking random-key object storage layout (`documents/{identity-cards,rental-contracts,contract-templates}/...`). | `RentalContractDocument.java`, `RentalContractService.java` | **Medium** | Introduce `DocumentObjectStorage` abstraction (`LocalPrivateObjectStorage` default + `S3CompatibleObjectStorage` for MinIO/S3) with random UUID keys, SHA-256 checksums, MIME/size metadata, and immutable original preservation while preserving existing `RentalContractDocument` compatibility. |
| CT-8 | **Missing PII audit log & masking layer for document operations** | While `TenantIdentityVlm` avoids logging upstream bodies, there is no structured `document_audit_logs` table or centralized PII masking helper for CCCD/QR/contract access events. | `TenantIdentityVlm.java`, `RentalContractController.java` | **Medium** | Add `DocumentAuditService` + `DocumentAuditLog` entity + `PiiMasker` utility (masks CCCD to `********1234`, never persists/logs raw CCCD, QR strings, contract text, or tokens). |

---

## 4. Compatibility & Rollback Strategy

- **Zero breaking changes** to existing `/api/host/rental-contracts/**` endpoints used by Website and Mobile.
- **Feature flag**: `document.ai.hybrid.enabled` (default `false` until Python OCR service is running; when `false`, Spring Boot still runs local PDFBox/DOCX POI/multi-pass ZXing/Image Quality/Validation/Reconciliation + existing VLM fallback cleanly).
- **Additive MySQL migrations only**: No existing tables, columns, or production rows are dropped or altered destructively.
- **Independent rollback**: Setting `document.ai.hybrid.enabled=false` and `document.ai.service.enabled=false` immediately reverts OCR inference to the existing VLM path while preserving all validation, DOCX, ZXing, and template capabilities.
