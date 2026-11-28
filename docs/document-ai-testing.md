# NestHub Document Intelligence — Testing Report

**Date Executed**: 2026-11-27  
**Environment**: Windows 11, AMD Ryzen 5 6600H, 15.31 GB RAM, NVIDIA RTX 3050 Laptop (6 GB VRAM), JDK 26.0.1 (`--release 17`), Node.js v24.22.2

---

## 1. Executed Test Suites Summary

| Layer | Command | Suites / Tests | Status |
|---|---|---|---|
| **Spring Boot — New Document Intelligence Unit Tests** | `.\mvnw.cmd test -Dtest=DocumentIntelligenceUnitTests` | 6 / 6 | **PASSED** (`0.824 s`) |
| **Spring Boot — New API, E2E & RBAC Security Tests** | `.\mvnw.cmd test -Dtest=DocumentIntelligenceApiTests` | 2 / 2 | **PASSED** (`17.97 s`) |
| **Spring Boot — Real Benchmark Suite** | `.\mvnw.cmd test -Dtest=DocumentIntelligenceBenchmarkTest` | 1 / 1 | **PASSED** (`2.151 s`) |
| **Spring Boot — Legacy Contract Regression Suite** | `.\mvnw.cmd test -Dtest=RentalContractTests,RentalContractScanTests,TenantIdentityVlmTests,ContractHandoverElectricitySyncTests` | 43 / 43 | **PASSED** (`49.63 s`) |
| **Spring Boot Combined Total** | `.\mvnw.cmd test -Dtest="DocumentIntelligence*,RentalContract*,TenantIdentity*,ContractHandover*"` | **52 / 52** | **BUILD SUCCESS** |
| **Website Frontend Unit Tests** | `npm.cmd test` (`frontend/`) | **422 / 422** | **PASSED** (`26.02 s`) |
| **Website Frontend Production Build** | `npm.cmd run build` (`frontend/`) | 2,618 modules | **PASSED** (`28.95 s`) |
| **Mobile TypeScript Check** | `npx.cmd tsc --noEmit` (`mobile/`) | Full project | **PASSED** (0 errors) |
| **Mobile Contract & Scan Flow Tests** | `node --experimental-strip-types --test tests/rental-contracts.test.ts tests/tenancy-contract-flow.test.ts` | **11 / 11** | **PASSED** (`1.23 s`) |
| **Python FastAPI Service (`document-ai-service`)** | `pytest app/tests/test_pipeline.py -v` | Implemented (5 tests) | **NOT EXECUTED ON HOST** (Python 3.x & Docker not installed on current Windows machine) |

---

## 2. Coverage Highlights

### 2.1 Backend Unit Tests (`DocumentIntelligenceUnitTests`)
- Multi-pass ZXing CCCD QR decoding across 0°, 90°, 180°, 270° rotations, top-right card ROI embedding, and low-contrast washed-out QR cards.
- Pure-Java 2D image quality gate distinguishing crisp documents vs flat/blurry vs overexposed/glared photos.
- Apache POI `DocxContractReader` preserving Vietnamese paragraphs and table row/cell structure.
- `ContractTemplateEngine` merging fragmented Word `XWPFRun` placeholders (`{{ten` + `ant.full` + `Name}}`), replacing table placeholders, detecting missing placeholders, and exporting PDF via `ContractPdfExportService`.
- `DocumentReconciliationEngine` accurately classifying `MATCHED`, `CONFLICT` (with `requiresReview=true` and preserved source candidates), `SINGLE_SOURCE`, and `MISSING`.
- `DocumentSchemaValidator`, `DocumentBusinessValidator`, and `PiiMasker` enforcing strict schema, conflict confirmation blocking, and PII redaction (`001204012345` → `********2345`, QR/transcript redacted).

### 2.2 Backend API, Integration & Security Tests (`DocumentIntelligenceApiTests`)
- Full HTTP round-trip on `/api/identity-cards/scan` with a 90°-rotated CCCD QR PNG, verifying `qrDecoded=true`, leading-zero ID preservation (`001204012345`), `READY_FOR_REVIEW` status, and user confirmation (`CONFIRMED`).
- Cross-host RBAC isolation test confirming Host B receives **HTTP 403 Forbidden** when attempting to inspect Host A's identity document status or download Host A's generated contract PDF.
- Full HTTP round-trip on `/api/contracts/extract` (`.docx`), `/api/documents/upload` (verifying SHA-256 deduplication on repeat upload), `/api/contracts/preview`, `/api/contracts/generate` (verifying version increment v1 → v2 without overwriting v1), `/api/contracts/{id}/download?format=docx|pdf` (verifying `PK` DOCX and `%PDF-` magic headers).
- Legacy backward compatibility verified: `/api/host/rental-contracts/scan` accepts `.docx` and returns `extractionMethod = "DOCX_TEXT"`.

### 2.3 Real Bug Caught & Fixed During Testing
1. **DOCX Table Cell Joining**: Initial benchmark execution revealed `0/50` numeric field accuracy when `DocxContractReader` joined 2-column key-value table cells with `" | "` (`Giá thuê: | 3.500.000 VNĐ/tháng`), breaking regex extraction. Updating `formatTableRowForReading` to emit natural `"Label: Value"` reading order while preserving structured `rows` in table metadata improved numeric accuracy from **0.0% → 100.0% (50/50)** and overall field exact match from **50.0% → 100.0% (100/100)**.
2. **Frontend Auth Import**: Vite production build caught an incorrect import (`apiFetch`) in `frontend/src/services/document-intelligence.js`; fixed to use the repository's canonical `request` helper from `auth.js`, after which `vite build` succeeded cleanly.

---

## 3. Honest Disclosure of Environment Blockers

- **Python 3.10–3.12**, **Docker**, and **LibreOffice (`soffice`)** are not installed on the current host machine.
- Therefore, `document-ai-service/app/tests/test_pipeline.py` and live PaddleOCR/PP-StructureV3/LibreOffice headless runs could not be executed locally. All Python modules, Dockerfile, docker-compose, and tests are implemented and ready to run once Python 3.11 or Docker is installed per [docs/document-ai-setup.md](file:///c:/Users/ADMIN/Downloads/KS_G27/Code/HL-RCS/HL-RCS/docs/document-ai-setup.md).
