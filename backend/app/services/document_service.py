from pathlib import Path
from uuid import uuid4

from app.rag.chunker import chunk_documents
from app.rag.embeddings import generate_embeddings
from app.rag.loader import DOCUMENTS_DIR, load_document
from app.rag.vector_store import create_collection, insert_chunks


class InvalidDocumentError(ValueError):
    pass


def store_and_index_document(
    file_name: str,
    content: bytes,
    content_type: str | None,
) -> dict:
    safe_name = Path(file_name).name
    suffix = Path(safe_name).suffix.lower()

    if suffix not in {".pdf", ".docx", ".txt"}:
        raise InvalidDocumentError(
            "Only PDF, DOCX, and TXT documents are supported."
        )

    if not content:
        raise InvalidDocumentError("The uploaded document is empty.")

    DOCUMENTS_DIR.mkdir(parents=True, exist_ok=True)

    stored_path = DOCUMENTS_DIR / safe_name
    if stored_path.exists():
        stored_path = DOCUMENTS_DIR / (
            f"{Path(safe_name).stem}-{uuid4().hex}{suffix}"
        )

    indexed = False
    try:
        stored_path.write_bytes(content)
        documents = load_document(stored_path)
        chunks = chunk_documents(documents)

        if not chunks:
            raise InvalidDocumentError(
                "No readable text was found in the uploaded document."
            )

        vectors = generate_embeddings(
            [chunk["text"] for chunk in chunks]
        )
        if not vectors:
            raise InvalidDocumentError(
                "Could not generate embeddings for the uploaded document."
            )

        create_collection(len(vectors[0]))
        insert_chunks(
            chunks,
            vectors,
            point_ids=[str(uuid4()) for _ in chunks],
        )
        indexed = True
    finally:
        if not indexed:
            stored_path.unlink(missing_ok=True)

    return {
        "file_name": safe_name,
        "content_type": content_type,
        "size_bytes": len(content),
        "stored_path": str(stored_path),
    }