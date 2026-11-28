# NestHub Document Intelligence — Measured Benchmark Report

**Benchmark Harness**: [DocumentIntelligenceBenchmarkTest.java](file:///c:/Users/ADMIN/Downloads/KS_G27/Code/HL-RCS/HL-RCS/src/test/java/org/hlrcs/document/DocumentIntelligenceBenchmarkTest.java)  
**Execution Date**: 2026-11-27  
**Hardware**: AMD Ryzen 5 6600H (6C/12T), 15.31 GB RAM, NVIDIA GeForce RTX 3050 Laptop GPU (6 GB VRAM), JDK 26.0.1 (CPU execution)  
**Dataset**: Anonymized synthetic Vietnamese fixtures generated programmatically in-test (zero real personal CCCD or tenant data committed):
- **10 CCCD QR Card Fixtures**: Upright, 90°/180°/270° rotated, top-right embedded in 1200×760 card canvas, low-contrast washed-out scans, plus 3 intentional OCR-vs-QR mismatch cases.
- **10 Rental Contract DOCX Fixtures (100 target fields, 50 numeric fields)**: Vietnamese headers, Bên A/Bên B sections, leading-zero CCCDs, phone numbers, dates, and 2-column financial/utility tables (`Giá thuê`, `Tiền đặt cọc`, `Tiền điện`, `Tiền nước`, `Chỉ số điện khi bàn giao`).

---

## 1. Measured Before vs After Results (Executed Live on JVM)

| Metric | Old Baseline (Pre-Upgrade) | Initial Prototype (Before Table Fix) | Upgraded Pipeline (Final) | Notes |
|---|---|---|---|---|
| **CCCD QR Decode Rate** (10 synthetic cases) | **80.0%** (8/10) | 100.0% (10/10) | **100.0%** (10/10) | Multi-pass ZXing (top-right ROI + 90/180/270° rotation + contrast stretch + Hybrid/Global binarizer) recovers low-contrast/rotated cards that failed single-pass decoding. |
| **CCCD Avg Processing Latency** | **34.36 ms** | 101.93 ms | **71.98 ms** | Sub-100ms pure-Java multi-pass decode; upright cards exit on Pass 1. |
| **Cross-Source Conflict Detection Rate** | **0.0%** (no reconciliation) | 100.0% (3/3) | **100.0%** (3/3) | Flags `CONFLICT` + blocks confirmation on QR vs OCR ID mismatches instead of silently overwriting. |
| **DOCX Contract Format Support** | **0.0%** (Unsupported / HTTP 400) | Supported | **100.0%** (10/10) | Native Apache POI `DocxContractReader` (`DOCX_TEXT`). |
| **DOCX Contract Field Exact Match** (100 fields) | N/A (0% unsupported) | 50.0% (50/100) | **100.0%** (100/100) | Table row reading-order normalization eliminated all label/value split misses. |
| **DOCX Contract Numeric Accuracy** (50 numeric fields) | N/A (0% unsupported) | 0.0% (0/50) | **100.0%** (50/50) | Exact integer VND + electricity reading preservation. |
| **DOCX Extracted Field CER** | N/A | 33.05% | **0.00%** | Lossless OOXML extraction avoids OCR character drift on digital Word contracts. |
| **Contract Business Validation Pass Rate** | N/A | 0/10 | **10/10** | Passed `DocumentBusinessValidator` strict confirmation rules. |
| **DOCX Contract Avg Latency** | N/A | 16.86 ms | **12.69 ms** | Includes POI read + Regex parse + Reconciliation + Business Validation. |
| **Measured JVM Heap Delta (Full Suite)** | — | 77.97 MB | **232.94 MB** | Uncollected transient `BufferedImage` + POI DOM allocations during back-to-back batch test run. |

---

## 2. Unexecuted Benchmarks (Transparent Environment Blockers)

The following components are **fully implemented in code** but **not benchmarked live on this machine** because their native runtimes are not installed on the current Windows host:
1. **Python `document-ai-service` (OpenCV + PaddleOCR Vietnamese + PP-StructureV3)** — requires Python 3.10–3.12 or Docker. Once started locally (with `paddlepaddle-gpu` on the host's RTX 3050 6 GB or CPU fallback), enable `DOCUMENT_AI_HYBRID_ENABLED=true` and re-run benchmark against real scanned/handwritten JPEG/PDF contract images to measure scanned-image CER/WER and layout F1.
2. **LibreOffice Headless (`soffice`) DOCX → PDF latency** — requires LibreOffice installation; current live runs verified the pure-Java **Apache PDFBox** fallback renderer (`pdfRenderer = "PDFBOX_FALLBACK"`).

No synthetic or estimated PaddleOCR/VLM/LibreOffice numbers are fabricated in this report.
