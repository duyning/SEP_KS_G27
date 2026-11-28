# NestHub Document AI Service (`document-ai-service`)

Python + FastAPI microservice providing OpenCV image preprocessing, quality gating, PaddleOCR Vietnamese OCR, and PP-StructureV3 document layout analysis for NestHub's Hybrid Document Intelligence System.

## Endpoints

- `GET /health`: Service and OCR runtime status.
- `POST /v1/quality/check`: Image blur, glare, brightness, and resolution check.
- `POST /v1/identity/scan`: OpenCV preprocessing + PaddleOCR + CCCD QR ROI crop + deterministic grounded field hints.
- `POST /v1/contracts/analyze`: Multi-page image/PDF rendering (`pypdfium2`) + OpenCV preprocessing + PaddleOCR + PP-StructureV3 layout & section analysis.

## Local Setup (Python 3.10–3.12)

```bash
cd document-ai-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
# CPU PaddlePaddle:
pip install paddlepaddle==3.0.0
# OR NVIDIA GPU (RTX 3050 / CUDA 12.x):
# pip install paddlepaddle-gpu==3.0.0 -i https://www.paddlepaddle.org.cn/packages/stable/cu123/

cp .env.example .env
uvicorn app.main:app --host 0.0.0.0 --port 8091
```

## Docker Setup

```bash
cd document-ai-service
cp .env.example .env
docker compose -f docker-compose.document-ai.yml up --build -d
```

## Running Tests

```bash
pytest app/tests/test_pipeline.py -v
```
