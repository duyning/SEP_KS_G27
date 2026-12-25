# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. Dockerfile · F00005 · docs/modules/M03.md.
# Đóng gói dịch vụ đọc tài liệu cùng môi trường Python và các thư viện cần khi chạy.
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DOC_AI_HOST=0.0.0.0 \
    DOC_AI_PORT=8091 \
    DOC_AI_OCR_DEVICE=cpu

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY app /app/app

EXPOSE 8091

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8091/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8091", "--workers", "1"]
