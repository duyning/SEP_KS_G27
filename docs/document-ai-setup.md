# NestHub Document Intelligence — Local & Docker Setup Guide

## 1. Environment & Hardware Baseline (Verified 2026-11-27)

- **Target Host Tested**: Windows 11, AMD Ryzen 5 6600H (6C/12T), 15.31 GB RAM, NVIDIA GeForce RTX 3050 Laptop GPU (6 GB VRAM, CUDA 12.4).
- **Verified Installed Runtimes**:
  - JDK 26.0.1 (compiles cleanly with Maven `<java.version>17</java.version>` via `.\mvnw.cmd`)
  - Node.js `v24.22.2` (`npm.cmd` / `npx.cmd`)
- **Host Blockers Observed on Current Dev Machine** (why Python OCR & LibreOffice PDF run in graceful fallback mode locally until installed):
  1. **Python 3.10–3.12** is not installed on PATH (`python`/`python3` point to Windows Store stub aliases).
  2. **Docker Desktop** is not installed.
  3. **LibreOffice (`soffice.exe`)** is not installed.

---

## 2. Spring Boot Backend Setup (`Code/HL-RCS/HL-RCS`)

1. Copy `.env.example` values into your local environment or `config/*.properties` (never commit secrets).
2. Apply the safe additive SQL migration on MySQL 8.0+:
   ```sql
   SOURCE sql/migrations/20261127_document_intelligence.sql;
   ```
   *(Spring JPA `ddl-auto=update` will also create the new tables automatically in dev/H2 test profiles without modifying existing tables.)*
3. Feature flags in `application.properties`:
   - `document.ai.hybrid.enabled=false` (default safe mode: multi-pass ZXing QR + Apache POI DOCX + PDFBox + existing VLM + Reconciliation + Validation).
   - Set `DOCUMENT_AI_HYBRID_ENABLED=true` once `document-ai-service` is running on port `8091`.
4. Start backend:
   ```powershell
   cd Code\HL-RCS\HL-RCS
   .\mvnw.cmd spring-boot:run
   ```

---

## 3. Enabling Python Document AI Service (`document-ai-service/`)

### Option A: Local Python Virtual Environment (Recommended for RTX 3050 GPU)
Install Python 3.11 (64-bit) from https://www.python.org/downloads/ and run:
```powershell
cd Code\HL-RCS\HL-RCS\document-ai-service
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# For CPU mode:
pip install paddlepaddle==3.0.0
# OR for NVIDIA RTX 3050 GPU (CUDA 12.x):
# pip install paddlepaddle-gpu==3.0.0 -i https://www.paddlepaddle.org.cn/packages/stable/cu123/

Copy-Item .env.example .env
# Edit .env: set DOC_AI_API_TOKEN matching Spring Boot DOCUMENT_AI_SERVICE_TOKEN
# Set DOC_AI_OCR_DEVICE=gpu (if paddlepaddle-gpu installed) or cpu

uvicorn app.main:app --host 0.0.0.0 --port 8091 --workers 1
```

### Option B: Docker Compose (with optional MinIO S3-compatible private storage)
```powershell
cd Code\HL-RCS\HL-RCS\document-ai-service
Copy-Item .env.example .env
docker compose -f docker-compose.document-ai.yml up --build -d
# Optional with MinIO:
docker compose -f docker-compose.document-ai.yml --profile storage up --build -d
```

---

## 4. Enabling LibreOffice Headless DOCX → PDF Conversion

By default, when LibreOffice is absent, `ContractPdfExportService` falls back cleanly to pure-Java **Apache PDFBox** with Vietnamese TrueType font loading (`times.ttf`/`arial.ttf`/`DejaVuSerif.ttf`).

To enable pixel-perfect Word table & typography rendering via LibreOffice headless:
1. Install LibreOffice (`https://www.libreoffice.org/`).
2. Set `DOCUMENT_PDF_LIBREOFFICE_PATH=C:\Program Files\LibreOffice\program\soffice.exe` (or `/usr/bin/soffice` on Linux).
3. `ContractPdfExportService` automatically detects `soffice` and records `pdfRenderer = "LIBREOFFICE_HEADLESS"` on generated contract versions.

---

## 5. Website & Mobile Dev Commands

```powershell
# Website
cd Code\HL-RCS\HL-RCS\frontend
npm.cmd test
npm.cmd run build

# Mobile (Expo 58)
cd Code\HL-RCS\HL-RCS\mobile
npx.cmd tsc --noEmit
node --experimental-strip-types --test tests/rental-contracts.test.ts tests/tenancy-contract-flow.test.ts
```
