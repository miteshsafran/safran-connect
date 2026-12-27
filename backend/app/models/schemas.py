from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., max_length=2000)


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="Employee question",
    )
    history: List[ChatTurn] = Field(
        default_factory=list,
        max_length=6,
        description="Recent conversation turns for resolving follow-up questions",
    )


class ChatResponse(BaseModel):
    answer: str
    suggested_question: Optional[str] = None


class UploadedDocumentResponse(BaseModel):
    file_name: str
    content_type: Optional[str] = None
    size_bytes: int
    stored_path: str


class DocumentUploadResponse(BaseModel):
    uploaded: List[UploadedDocumentResponse]


class DocumentListResponse(BaseModel):
    documents: List[UploadedDocumentResponse]