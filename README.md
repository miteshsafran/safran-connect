# ConnectAI

ConnectAI is a local RAG (Retrieval-Augmented Generation) demo for asking
questions about internal company documents. It retrieves relevant document
chunks from Qdrant and uses an Ollama language model to generate answers from
that context.

## Current Features

- Chat interface with conversation history and follow-up questions
- Upload and list PDF, DOCX, and TXT documents
- Extract, chunk, and embed uploaded documents into Qdrant
- Semantic retrieval and cross-encoder reranking
- Local answer generation through Ollama
- Backend health endpoint and interactive API documentation

Authentication, role-based access control, PostgreSQL, and production
deployment are not implemented yet. Answers depend on the contents and quality
of the uploaded documents and retrieved passages.

## Technology

- Frontend: React, TypeScript, Vite
- Backend: Python, FastAPI
- RAG: LangChain text splitting and Ollama integrations
- Embeddings and chat model: Ollama
- Vector database: Qdrant
- PDF and DOCX parsing: PyMuPDF and python-docx

The default model names are `company-gemma:latest` and
`company-embedding:latest`; these are configured in `backend/app/config.py`.
Their Ollama Modelfiles are in `backend/app/ollama-models/`.

## Prerequisites

- Windows 10 or later
- Python 3.10 or later and the `py` launcher
- Node.js and npm
- Ollama for Windows
- Qdrant, either as a local Windows executable or with Docker

## Setup

### 1. Create the Ollama models

Start Ollama, open PowerShell at the repository root, and run:

```powershell
Push-Location backend/app/ollama-models
ollama create company-gemma -f GemmaModelfile
ollama create company-embedding -f EmbeddingModelfile
Pop-Location
ollama list
```

The first model creation may download model data and take a while.

### 2. Start Qdrant

With Docker:

```powershell
docker run -d --name qdrant -p 6333:6333 -p 6334:6334 -v qdrant_storage:/qdrant/storage qdrant/qdrant
```

Or start your local Qdrant executable and leave it running. The backend expects
Qdrant at `localhost:6333`. You can check the local service at
http://localhost:6333/.

### 3. Install and start the backend

In a new PowerShell terminal from the repository root:

```powershell
Set-Location backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

If PowerShell blocks activation, allow it for the current terminal and retry:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

The API is at http://localhost:8000, interactive API docs are at
http://localhost:8000/docs, and the health check is at
http://localhost:8000/health.

### 4. Install and start the frontend

In another PowerShell terminal from the repository root:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the local URL printed by Vite, normally http://localhost:5173.

## Using the Application

Open the Knowledge Base view in the frontend and upload PDF, DOCX, or TXT
files. Successful uploads are stored under `backend/documents/`, embedded, and
indexed in Qdrant. Then ask questions in Chat. Keep Ollama, Qdrant, the backend,
and the frontend running while using the app.

## Development Checks

```powershell
Push-Location frontend
npm run build
Pop-Location

Push-Location backend
python -m compileall -q app
Pop-Location
```