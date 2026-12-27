export interface ChatRequestPayload {
  question: string
  history?: ChatTurn[]
}

export interface ChatTurn {
  role: ChatRole
  content: string
}

export interface ChatResponse {
  answer: string
  suggested_question?: string | null
}

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  suggestedQuestion?: string
}

export interface ChatConversation {
  id: string
  title: string
  updatedAt: number
  messages: ChatMessage[]
}

export type AttachmentUploadStatus = 'uploading' | 'uploaded' | 'error'

export interface AttachmentUploadItem {
  id: string
  fileName: string
  status: AttachmentUploadStatus
  progress: number
  storedPath?: string
  error?: string
}
