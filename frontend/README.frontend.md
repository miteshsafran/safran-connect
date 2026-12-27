# Safran Connect Frontend Guide

Project-specific frontend documentation for the HR Knowledge Assistant UI.

## Overview

This frontend is built with React, TypeScript, and Vite.
It provides:

- Chat interface for HR policy Q&A
- PDF, DOCX, and TXT uploads that are indexed for chat
- Citation/source display from backend responses
- Theme toggle for light and dark modes

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS 4

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- Backend API running locally (default: http://127.0.0.1:8000)

## Install and Run

1. Open a terminal in the frontend folder.
2. Install dependencies:

npm install

3. Start development server:

npm run dev

4. Open the URL shown by Vite (usually http://localhost:5173).

## Environment Variables

The app reads this variable:

- VITE_API_BASE_URL: Backend API base URL

Default value when not set:

http://127.0.0.1:8000

To override, create a .env file inside frontend:

VITE_API_BASE_URL=http://127.0.0.1:8000

## Available Scripts

- npm run dev: start local dev server
- npm run build: run type-check and production build
- npm run preview: preview production build locally
- npm run lint: run Oxlint checks

## Backend Routes Used by Frontend

- POST /api/chat
- POST /api/documents/upload

## Important Frontend Files

- src/services/httpClient.ts: API base URL and JSON POST helper
- src/services/chatService.ts: chat request client
- src/services/documentService.ts: file upload with progress tracking
- src/pages/KnowledgeAssistantPage.tsx: main page orchestration

## Folder Structure

src/
  components/
    chat/
    layout/
  constants/
  pages/
  services/
  types/

## Production Build

npm run build
npm run preview

## Quick Troubleshooting

- If chat requests fail: verify backend is running and VITE_API_BASE_URL is correct.
- If uploads fail: verify the backend is running; uploads support PDF, DOCX, and TXT files.
- If CORS errors appear: allow frontend origin in backend CORS configuration.
