import mimetypes

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.models.schemas import DocumentListResponse, DocumentUploadResponse
from app.rag.loader import DOCUMENTS_DIR
from app.services.document_service import (
    InvalidDocumentError,
    store_and_index_document,
)


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"],
)


@router.get(
    "",
    response_model=DocumentListResponse,
)
def list_documents():
    if not DOCUMENTS_DIR.exists():
        return {"documents": []}

    documents = [
        {
            "file_name": path.name,
            "content_type": mimetypes.guess_type(path.name)[0],
            "size_bytes": path.stat().st_size,
            "stored_path": str(path),
        }
        for path in sorted(DOCUMENTS_DIR.iterdir(), key=lambda item: item.name.casefold())
        if path.is_file() and path.suffix.lower() in {".pdf", ".docx", ".txt"}
    ]

    return {"documents": documents}


@router.post(
    "/upload",
    response_model=DocumentUploadResponse,
)
def upload_documents(files: list[UploadFile] = File(...)):
    uploaded = []

    for file in files:
        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="Each uploaded file must have a filename.",
            )

        if file.filename.lower().endswith((".pdf", ".docx", ".txt")) is False:
            raise HTTPException(
                status_code=415,
                detail="Only PDF, DOCX, and TXT documents are supported.",
            )

    for file in files:
        try:
            uploaded.append(
                store_and_index_document(
                    file_name=file.filename,
                    content=file.file.read(),
                    content_type=file.content_type,
                )
            )
        except InvalidDocumentError as error:
            raise HTTPException(
                status_code=422,
                detail=str(error),
            ) from error

    return {"uploaded": uploaded}