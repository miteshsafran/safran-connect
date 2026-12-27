import type { ChatRequestPayload, ChatResponse } from '../types/chat'
import { postJson } from './httpClient'

export const chatService = {
  askQuestion(payload: ChatRequestPayload, signal?: AbortSignal) {
    return postJson<ChatResponse, ChatRequestPayload>('/api/chat', payload, signal)
  },
}
