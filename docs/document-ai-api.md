# NestHub Document Intelligence — API Reference

## 1. Authentication & Security Headers

All endpoints require a valid NestHub JWT Bearer token (`Authorization: Bearer <jwt>`).
- Responses returning identity or contract extraction data set `Cache-Control: no-store`.
- File download endpoints additionally return `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment`.
- Owner isolation is strictly enforced on `documentId`, `roomId`, and `contractId`; cross-host access returns `HTTP 403 Forbidden`.

---

## 2. Document Lifecycle & Async Processing (`/api/documents`)

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/documents/upload` | Multipart upload (`file`, `category=IDENTITY_CARD\|RENTAL_CONTRACT\|CONTRACT_TEMPLATE`, optional `roomId`, `contractId`). Persists immutable binary to private storage with UUID key + SHA-256 deduplication. |
| `POST` | `/api/documents/{documentId}/process` | Starts async pipeline job (`consent=true\|false`, optional `Idempotency-Key` header). Returns `HTTP 202 Accepted` with initial `DocumentJobStatusResponse`. |
| `GET` | `/api/documents/{documentId}/status` | Returns real backend job stage (`UPLOADED`, `VALIDATING_FILE`, `PREPROCESSING`, `OCR_RUNNING`, `LAYOUT_ANALYZING`, `QR_DECODING`, `AI_EXTRACTING`, `RECONCILING`, `VALIDATING_BUSINESS_RULES`, `READY_FOR_REVIEW`, `CONFIRMED`, `FAILED`, `CANCELLED`). |
| `GET` | `/api/documents/{documentId}/extraction` | Returns full structured extraction payload once job reaches `READY_FOR_REVIEW` or `CONFIRMED`. |
| `GET` | `/api/documents/{documentId}/validation` | Returns `ValidationReport` (`valid`, `canConfirm`, `errorCount`, `warningCount`, `issues[]`). |
| `POST` | `/api/documents/{documentId}/reprocess` | Creates a bounded retry job for the stored immutable document. |
| `POST` | `/api/documents/{documentId}/confirm` | Accepts user-reviewed field map, re-runs strict business validation, marks job `CONFIRMED`, and logs audit trail. |

---

## 3. Identity Card (CCCD) Scanning (`/api/identity-cards`)

### `POST /api/identity-cards/scan` (`multipart/form-data`)
- Params: `files` (1–2 JPG/PNG images, max 10 MB), optional `roomId`, `consent` (`boolean`, default `false`).
- Pipeline: Quality Gate → Multi-pass ZXing QR (upright + top-right ROI + 90/180/270° rotation + contrast stretch + Hybrid/Global binarizer) → Optional Hybrid PaddleOCR (`document.ai.hybrid.enabled=true`) → Existing VLM (when `consent=true`) → Cross-source Reconciliation → Business Validation.
- Response (`ApiResponse<IdentityScanResponse>`):
  - `documentId`, `jobId`, `pipelineMode`, `processingMs`, `qrDecoded`, `hybridOcrUsed`
  - `quality`: `{ width, height, blurScore, glareRatio, meanBrightness, isBlurry, hasGlare, isTooDark, isTooBright, isLowResolution, usableForOcr, warnings[] }`
  - `fields`: map of canonical fields (`idNumber`, `oldIdentityNumber`, `fullName`, `dateOfBirth`, `gender`, `nationality`, `placeOfOrigin`, `permanentAddress`, `issueDate`, `expiryDate`, `issuePlace`), each as `ExtractedField`:
    ```json
    {
      "fieldName": "idNumber",
      "rawValue": "001204012345",
      "normalizedValue": "001204012345",
      "sources": ["ZXING_QR", "PADDLE_OCR"],
      "ocrConfidence": 1.0,
      "verificationStatus": "MATCHED",
      "evidence": { "page": 1, "bbox": null, "source": "ZXING_QR", "rawSnippet": "001204012345" },
      "requiresReview": false,
      "sourceValues": { "ZXING_QR": "001204012345", "PADDLE_OCR": "001204012345" },
      "note": "Các nguồn trích xuất khớp nhau (ZXING_QR, PADDLE_OCR)."
    }
    ```
  - `legacyFlatFields`: backward-compatible flat map (`tenantName`, `tenantIdentity`, `tenantBirthDate`, `tenantAddress`, `tenantIdentityDate`, `tenantIdentityPlace`).
  - `validation`: `ValidationReport`

### `POST /api/identity-cards/verify-fields` (`application/json`)
- Body: `Map<String, String>` of user-edited CCCD fields.
- Returns `ApiResponse<ValidationReport>` without mutating any DB entity.

---

## 4. Contract Extraction, Templates & Generation (`/api/contracts`)

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/contracts/extract` | Multipart extraction for JPG, PNG, PDF, and **DOCX** (`files`, optional `roomId`, `consent`). Routes `.docx` to Apache POI (`DOCX_TEXT`), text PDFs to PDFBox (`PDF_TEXT`), and scans to Hybrid PaddleOCR+PP-StructureV3 or VLM fallback. |
| `GET` | `/api/contracts/templates` | Lists built-in `nesthub-default-v1` DOCX template plus owner's custom uploaded templates. |
| `POST` | `/api/contracts/templates` | Uploads a custom `.docx` template with `{{placeholder}}` tags (`file`, optional `templateCode`, `name`, `description`). Extracts and persists placeholder catalog per version. |
| `POST` | `/api/contracts/preview` | Renders template text preview, detects `detectedPlaceholders`, `missingPlaceholders`, `resolvedKeys`, and runs `ValidationReport`. |
| `POST` | `/api/contracts/generate` | Generates versioned DOCX + PDF (`LibreOffice headless` if installed, else `PDFBox` fallback) for an owned `contractId`, storing immutable snapshots in private storage. Signed contracts always increment `versionNumber` and never overwrite earlier versions. |
| `GET` | `/api/contracts/{contractId}/versions` | Lists all generated document versions (`docxSha256`, `pdfSha256`, `pdfRenderer`, download URLs). |
| `GET` | `/api/contracts/{contractId}/download` | Authenticated download with `format=docx\|pdf` and optional `version=<int>`. |

---

## 5. Backward Compatibility (`/api/host/rental-contracts/**`)

All pre-existing `/api/host/rental-contracts/**` endpoints remain unchanged in contract and behavior, with two additive improvements:
1. `/api/host/rental-contracts/scan`, `/scan/inspect`, `/scan/vlm` now also accept `.docx` (`application/vnd.openxmlformats-officedocument.wordprocessingml.document`) extracted losslessly via Apache POI (`extractionMethod = "DOCX_TEXT"`).
2. `CitizenIdentityQr.decode(byte[])` now runs multi-pass ZXing decoding (ROI + rotations + contrast stretch + dual binarizers) transparently for all existing callers.

---

## 6. Internal Python Document AI Service (`document-ai-service`, Port `8091`)

Protected by `Authorization: Bearer <DOC_AI_API_TOKEN>`:
- `GET /health`
- `POST /v1/quality/check`
- `POST /v1/identity/scan`
- `POST /v1/contracts/analyze`
