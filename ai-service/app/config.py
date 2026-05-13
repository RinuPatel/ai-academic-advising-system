from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):

    # ── Gemini API ───────────────────────
    google_api_key: str = Field(
        "",
        env="GOOGLE_API_KEY"
    )

    # ── OpenRouter API ───────────────────
    openrouter_api_key: str = Field(
        "",
        env="OPENROUTER_API_KEY"
    )

    # ── Embeddings ───────────────────────
    embedding_model: str = Field(
        "sentence-transformers/all-MiniLM-L6-v2",
        env="EMBEDDING_MODEL"
    )

    # ── Vector Store ─────────────────────
    vector_store_type: str = Field(
        "chroma",
        env="VECTOR_STORE_TYPE"
    )

    chroma_persist_dir: str = Field(
        "vectorstore/chroma_db",
        env="CHROMA_PERSIST_DIR"
    )

    # ── PDF Path ─────────────────────────
    pdf_path: str = Field(
        "data/handbook.pdf",
        env="PDF_PATH"
    )

    # ── Chunking ─────────────────────────
    chunk_size: int = Field(1500, env="CHUNK_SIZE")
    chunk_overlap: int = Field(300, env="CHUNK_OVERLAP")

    # ── Retrieval ────────────────────────
    retriever_k: int = Field(10, env="RETRIEVER_K")

    # ── API ──────────────────────────────
    api_host: str = Field("0.0.0.0", env="API_HOST")
    api_port: int = Field(8000, env="API_PORT")
    debug: bool = Field(True, env="DEBUG")

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()