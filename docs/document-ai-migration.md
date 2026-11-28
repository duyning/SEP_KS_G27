# NestHub Document Intelligence — Safe Migration & Rollback Plan

## 1. Zero-Breaking-Change Guarantees
- **Database**: `sql/migrations/20261127_document_intelligence.sql` is 100% additive (`CREATE TABLE IF NOT EXISTS` for 6 new tables). Zero columns or tables in `rental_contracts`, `rental_contract_documents`, `rooms`, `users`, or `host_applications` were altered or dropped.
- **API**: Every legacy `/api/host/rental-contracts/**` route preserves its exact URL, HTTP method, request shape, and response envelope.
- **UI**: `TenantIdentityUpload.jsx`, `RentalContractScanPanel.jsx`, `RoomContractsPanel.jsx`, and `mobile/src/components/host/contract-scan-sheet.tsx` keep all existing props and user flows intact while adding structured verification badges, `.docx` support, and server-side DOCX export.

---

## 2. Feature-Flagged Phased Rollout

| Phase | Flag Setting | Active Behavior |
|---|---|---|
| **Phase 0 (Default / Safe Baseline)** | `DOCUMENT_AI_HYBRID_ENABLED=false` | Multi-pass ZXing QR, Java 2D image quality gate, Apache POI `.docx` reader & template engine, PDFBox PDF export, cross-source reconciliation, business validation, private UUID storage, and existing VLM fallback run inside Spring Boot with zero external Python dependency. |
| **Phase 1 (Canary Hybrid OCR)** | `DOCUMENT_AI_HYBRID_ENABLED=true` (staging / selected host) | Spring Boot invokes Python `document-ai-service` (OpenCV + PaddleOCR + PP-StructureV3) on port `8091`. If `document-ai-service` times out or returns 5xx, Spring Boot automatically falls back to ZXing + VLM + PDFBox/POI with a user-visible notice. |
| **Phase 2 (Production Hybrid + LibreOffice)** | `DOCUMENT_AI_HYBRID_ENABLED=true` + `DOCUMENT_PDF_LIBREOFFICE_PATH` set | Full GPU/CPU PaddleOCR + PP-StructureV3 layout analysis + LibreOffice headless pixel-perfect DOCX→PDF export. |

---

## 3. Instant Rollback Procedure

If any issue occurs after enabling the hybrid OCR service:
1. Set `DOCUMENT_AI_HYBRID_ENABLED=false` and restart Spring Boot (or stop the `document-ai-service` container — Spring Boot immediately falls back without downtime).
2. Existing `/api/host/rental-contracts/**` workflows continue functioning normally.
3. Because signed contract versions are immutable and new tables are isolated, no database rollback or data loss occurs.
