# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. config.py · F00010 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «config».
# Được tham chiếu từ «routes.py», «main.py», «engine.py», «checker.py», «test_pipeline.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «Settings».
from pydantic_settings import BaseSettings, SettingsConfigDict


# Tổ chức dữ liệu và phương thức cho cấu hình.
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="DOC_AI_", env_file=".env", extra="ignore")

    host: str = "0.0.0.0"
    port: int = 8091
    api_token: str = ""
    log_level: str = "INFO"
    device: str = "cpu"
    model_dir: str = "./models"
    warmup_on_startup: bool = True
    lazy_load: bool = False
    max_workers: int = 2

    ocr_lang: str = "vi"
    text_recognition_model_dir: str | None = None
    enable_structure_v3: bool = True
    ocr_confidence_threshold: float = 0.78

    min_width: int = 480
    min_height: int = 300
    blur_laplacian_threshold: float = 45.0
    max_glare_ratio: float = 0.14
    min_brightness: float = 35.0
    max_brightness: float = 240.0

    max_file_bytes: int = 10 * 1024 * 1024
    max_pages: int = 20
    job_timeout_seconds: int = 90


settings = Settings()
