import { useEffect, useRef, useState } from 'react'

import { ChatComposer } from '../components/chat/ChatComposer'
import { ChatMessageCard } from '../components/chat/ChatMessageCard'
import { AppMobileNavigation, AppSidebar } from '../components/layout/AppSidebar'
import { ChatHeader } from '../components/layout/ChatHeader'
import { HistoryPanel } from '../components/layout/HistoryPanel'
import { KnowledgeBasePanel } from '../components/layout/KnowledgeBasePanel'
import { WelcomePanel } from '../components/layout/WelcomePanel'
import { API_BASE_URL } from '../services/httpClient'
import { chatService } from '../services/chatService'
import { listDocuments, uploadDocument } from '../services/documentService'
import type { UploadedDocument } from '../services/documentService'
import type { AttachmentUploadItem, ChatConversation, ChatMessage } from '../types/chat'
import type { WorkspaceView } from '../components/layout/AppSidebar'


interface SendOptions {
  appendUserMessage?: boolean
  forcedPayload?: string
  forcedVisiblePrompt?: string
}


interface LastSubmission {
  payload: string
  visiblePrompt: string
}

function makeConversation(
  id: string,
  messages: ChatMessage[],
): ChatConversation | null {
  const firstQuestion = messages.find((message) => message.role === 'user')

  if (!firstQuestion) {
    return null
  }

  return {
    id,
    title: firstQuestion.content.slice(0, 72),
    updatedAt: Date.now(),
    messages,
  }
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const message = value as Record<string, unknown>
  return (
    typeof message.id === 'string'
    && (message.role === 'user' || message.role === 'assistant')
    && typeof message.content === 'string'
    && (message.suggestedQuestion === undefined || typeof message.suggestedQuestion === 'string')
  )
}

function isChatConversation(value: unknown): value is ChatConversation {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const conversation = value as Record<string, unknown>
  return (
    typeof conversation.id === 'string'
    && typeof conversation.title === 'string'
    && typeof conversation.updatedAt === 'number'
    && Array.isArray(conversation.messages)
    && conversation.messages.every(isChatMessage)
  )
}

function loadSavedConversations(): ChatConversation[] {
  const serialized = localStorage.getItem('safran-chat-history')

  if (!serialized) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(serialized)

    if (Array.isArray(parsed) && parsed.every(isChatConversation)) {
      return parsed
    }

    console.error('Saved chat history has an invalid format.')
  } catch (error) {
    console.error('Unable to parse saved chat history.', error)
  }

  return []
}

export function KnowledgeAssistantPage() {
  const [composerValue, setComposerValue] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('safran-theme')
    return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'light'
  })
  const [attachments, setAttachments] = useState<AttachmentUploadItem[]>([])
  const [lastSubmission, setLastSubmission] = useState<LastSubmission | null>(null)
  const [activeView, setActiveView] = useState<WorkspaceView>('chat')
  const [activeConversationId, setActiveConversationId] = useState(() => `conversation-${Date.now()}`)
  const [conversations, setConversations] = useState<ChatConversation[]>(loadSavedConversations)
  const [documents, setDocuments] = useState<UploadedDocument[]>([])
  const [documentsLoading, setDocumentsLoading] = useState(false)
  const [documentsUploading, setDocumentsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [documentsError, setDocumentsError] = useState('')
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)

  const requestControllerRef = useRef<AbortController | null>(null)
  const uploadControllerMapRef = useRef<Record<string, AbortController>>({})
  const streamIntervalRef = useRef<number | null>(null)
  const streamResolverRef = useRef<(() => void) | null>(null)

  const isDark = theme === 'dark'

  useEffect(() => {
    localStorage.setItem('safran-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('safran-chat-history', JSON.stringify(conversations))
  }, [conversations])

  useEffect(() => {
    const controller = new AbortController()
    const checkApi = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal })
        setApiOnline(response.ok)
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          setApiOnline(false)
        }
      }
    }

    void checkApi()
    const intervalId = window.setInterval(checkApi, 30_000)

    return () => {
      controller.abort()
      window.clearInterval(intervalId)
    }
  }, [])

  const refreshDocuments = async () => {
    setDocumentsLoading(true)
    setDocumentsError('')

    try {
      setDocuments(await listDocuments())
    } catch (error) {
      setDocumentsError(error instanceof Error ? error.message : 'Unable to load documents.')
    } finally {
      setDocumentsLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const conversation = makeConversation(activeConversationId, messages)

      if (!conversation) {
        return
      }

      setConversations((previousConversations) => [
        conversation,
        ...previousConversations.filter((item) => item.id !== activeConversationId),
      ].slice(0, 25))
    }, 350)

    return () => window.clearTimeout(timeoutId)
  }, [activeConversationId, messages])

  useEffect(() => {
    return () => {
      requestControllerRef.current?.abort()

      if (streamIntervalRef.current !== null) {
        window.clearInterval(streamIntervalRef.current)
      }

      Object.values(uploadControllerMapRef.current).forEach((controller) => {
        controller.abort()
      })
    }
  }, [])

  const updateAttachment = (id: string, update: Partial<AttachmentUploadItem>) => {
    setAttachments((previousAttachments) =>
      previousAttachments.map((attachment) =>
        attachment.id === id
          ? {
              ...attachment,
              ...update,
            }
          : attachment,
      ),
    )
  }

  const handleAttachFiles = (files: File[]) => {
    const nextItems = files.map((file, index) => ({
      id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 9)}`,
      fileName: file.name,
      status: 'uploading' as const,
      progress: 0,
    }))

    setAttachments((previousAttachments) => [...previousAttachments, ...nextItems])

    nextItems.forEach((item, index) => {
      const file = files[index]
      const uploadController = new AbortController()
      uploadControllerMapRef.current[item.id] = uploadController

      uploadDocument(
        file,
        (progressPercent) => {
          updateAttachment(item.id, {
            progress: progressPercent,
          })
        },
        uploadController.signal,
      )
        .then((uploaded) => {
          updateAttachment(item.id, {
            status: 'uploaded',
            progress: 100,
            storedPath: uploaded.stored_path,
          })
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : 'Upload failed.'
          updateAttachment(item.id, {
            status: 'error',
            error: message,
          })
        })
        .finally(() => {
          delete uploadControllerMapRef.current[item.id]
        })
    })
  }

  const handleRemoveAttachment = (attachmentId: string) => {
    const uploadController = uploadControllerMapRef.current[attachmentId]

    if (uploadController) {
      uploadController.abort()
      delete uploadControllerMapRef.current[attachmentId]
    }

    setAttachments((previousAttachments) =>
      previousAttachments.filter((attachment) => attachment.id !== attachmentId),
    )
  }

  const finalizeAssistantMessage = (assistantId: string, content: string) => {
    setMessages((previousMessages) =>
      previousMessages.map((message) =>
        message.id === assistantId
          ? {
              ...message,
              content,
            }
          : message,
      ),
    )
  }

  const setSuggestedQuestion = (assistantId: string, suggestedQuestion: string) => {
    setMessages((previousMessages) =>
      previousMessages.map((message) =>
        message.id === assistantId
          ? {
              ...message,
              suggestedQuestion,
            }
          : message,
      ),
    )
  }

  const streamAssistantMessage = (
    assistantId: string,
    answer: string,
  ) => {
    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current)
      streamIntervalRef.current = null
    }

    return new Promise<void>((resolve) => {
      const text = answer || 'I could not generate an answer for this request.'
      let cursor = 0
      const step = 4

      streamResolverRef.current = resolve
      streamIntervalRef.current = window.setInterval(() => {
        cursor = Math.min(text.length, cursor + step)
        finalizeAssistantMessage(assistantId, text.slice(0, cursor))

        if (cursor >= text.length && streamIntervalRef.current !== null) {
          window.clearInterval(streamIntervalRef.current)
          streamIntervalRef.current = null
          streamResolverRef.current = null
          resolve()
        }
      }, 18)
    })
  }

  const stopGeneration = () => {
    requestControllerRef.current?.abort()
    requestControllerRef.current = null

    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current)
      streamIntervalRef.current = null
    }

    if (streamResolverRef.current) {
      streamResolverRef.current()
      streamResolverRef.current = null
    }

    setMessages((previousMessages) => {
      const next = [...previousMessages]

      for (let index = next.length - 1; index >= 0; index -= 1) {
        const message = next[index]

        if (message.role === 'assistant') {
          if (!message.content.trim()) {
            next[index] = {
              ...message,
              content: 'Response stopped.',
            }
          }
          break
        }
      }

      return next
    })

    setLoading(false)
  }

  const sendMessage = async (question: string, options?: SendOptions) => {
    if (loading) {
      return
    }

    const trimmedQuestion = question.trim()
    const uploadedAttachments = attachments.filter((attachment) => attachment.status === 'uploaded')
    const hasUploadingAttachment = attachments.some((attachment) => attachment.status === 'uploading')

    if (hasUploadingAttachment) {
      return
    }

    if (!trimmedQuestion && uploadedAttachments.length === 0 && !options?.forcedPayload) {
      return
    }

    const attachmentNames = uploadedAttachments.map((attachment) => attachment.fileName)
    const attachmentContext =
      attachmentNames.length > 0
        ? ` Attached files: ${attachmentNames.join(', ')}.`
        : ''

    const payloadQuestion =
      options?.forcedPayload
      ?? (
        trimmedQuestion.length > 0
          ? `${trimmedQuestion}${attachmentContext}`
          : `Please answer based on the uploaded HR policy documents.${attachmentContext}`
      )

    const visiblePrompt =
      options?.forcedVisiblePrompt
      ?? (trimmedQuestion.length > 0
        ? trimmedQuestion
        : `Uploaded files: ${attachmentNames.join(', ')}`)

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: visiblePrompt,
    }

    const assistantId = `assistant-${Date.now()}`
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
    }

    setLoading(true)
    setComposerValue('')

    if (!options?.forcedPayload) {
      setLastSubmission({
        payload: payloadQuestion,
        visiblePrompt,
      })
    }

    if (!options?.forcedPayload) {
      setAttachments([])
    }

    setMessages((previousMessages) => {
      if (options?.appendUserMessage === false) {
        return [...previousMessages, assistantPlaceholder]
      }

      return [...previousMessages, userMessage, assistantPlaceholder]
    })

    const requestController = new AbortController()
    requestControllerRef.current = requestController

    try {
      const history = messages
        .filter((message) => message.id !== 'assistant-welcome' && message.content.trim().length > 0)
        .slice(-6)
        .map(({ role, content }) => ({ role, content }))

      const response = await chatService.askQuestion({
        question: payloadQuestion,
        history,
      }, requestController.signal)

      if (response.suggested_question) {
        setSuggestedQuestion(assistantId, response.suggested_question)
      }

      await streamAssistantMessage(assistantId, response.answer)
    } catch (error) {
      const isAbortError = error instanceof DOMException && error.name === 'AbortError'

      if (!isAbortError) {
        finalizeAssistantMessage(
          assistantId,
          error instanceof Error
            ? error.message
            : 'Unable to fetch response from the assistant at the moment.',
        )
      }
    } finally {
      requestControllerRef.current = null
      setLoading(false)
    }
  }

  const regenerateLastResponse = async () => {
    if (!lastSubmission || loading) {
      return
    }

    setMessages((previousMessages) => {
      const next = [...previousMessages]

      for (let index = next.length - 1; index >= 0; index -= 1) {
        if (next[index].role === 'assistant') {
          next.splice(index, 1)
          break
        }
      }

      return next
    })

    await sendMessage(lastSubmission.visiblePrompt, {
      appendUserMessage: false,
      forcedPayload: lastSubmission.payload,
      forcedVisiblePrompt: lastSubmission.visiblePrompt,
    })
  }

  const handleNewChat = () => {
    const currentConversation = makeConversation(activeConversationId, messages)

    if (currentConversation) {
      setConversations((previousConversations) => [
        currentConversation,
        ...previousConversations.filter((item) => item.id !== activeConversationId),
      ].slice(0, 25))
    }

    requestControllerRef.current?.abort()
    requestControllerRef.current = null

    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current)
      streamIntervalRef.current = null
    }

    streamResolverRef.current?.()
    streamResolverRef.current = null
    Object.values(uploadControllerMapRef.current).forEach((controller) => controller.abort())
    uploadControllerMapRef.current = {}

    setActiveConversationId(`conversation-${Date.now()}`)
    setActiveView('chat')
    setMessages([])
    setAttachments([])
    setComposerValue('')
    setLastSubmission(null)
    setLoading(false)
  }

  const handleSelectConversation = (conversation: ChatConversation) => {
    const currentConversation = makeConversation(activeConversationId, messages)

    if (currentConversation) {
      setConversations((previousConversations) => [
        currentConversation,
        ...previousConversations.filter((item) => item.id !== activeConversationId),
      ].slice(0, 25))
    }

    requestControllerRef.current?.abort()
    requestControllerRef.current = null

    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current)
      streamIntervalRef.current = null
    }

    streamResolverRef.current?.()
    streamResolverRef.current = null

    setActiveConversationId(conversation.id)
    setActiveView('chat')
    setMessages(conversation.messages)
    setComposerValue('')
    setLastSubmission(null)
    setLoading(false)
  }

  const handleKnowledgeUpload = async (files: File[]) => {
    setDocumentsUploading(true)
    setDocumentsError('')

    try {
      for (const file of files) {
        await uploadDocument(file, setUploadProgress)
      }

      await refreshDocuments()
    } catch (error) {
      setDocumentsError(error instanceof Error ? error.message : 'Unable to upload documents.')
    } finally {
      setDocumentsUploading(false)
      setUploadProgress(0)
    }
  }

  const handleNavigate = (view: WorkspaceView) => {
    setActiveView(view)

    if (view === 'knowledge') {
      void refreshDocuments()
    }
  }

  return (
    <div className={`min-h-screen w-full ${
      isDark
        ? 'bg-[radial-gradient(ellipse_at_18%_0%,_#10314a_0%,_#08192d_36%,_#04101e_75%)]'
        : 'bg-[radial-gradient(ellipse_at_50%_0%,_#f4fcff_0%,_#edf5fa_48%,_#e5eef5_100%)]'
    }`}>
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px]">
        <AppSidebar
          activeView={activeView}
          onNavigate={handleNavigate}
          onNewChat={handleNewChat}
        />
        <div className={`flex min-w-0 flex-1 flex-col ${
          isDark ? 'bg-[#061321]/90' : 'bg-white/55'
        }`}>
          <ChatHeader
            title="Safran AI Assistant"
            subtitle="Ask. Discover. Get the right answers."
            theme={theme}
            apiOnline={apiOnline}
            onToggleTheme={() => setTheme((previousTheme) => (previousTheme === 'dark' ? 'light' : 'dark'))}
          />
          <AppMobileNavigation
            activeView={activeView}
            theme={theme}
            onNavigate={handleNavigate}
            onNewChat={handleNewChat}
          />

          {activeView === 'chat' ? (
            <main className="relative flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
              <div className="pointer-events-none absolute -left-28 top-0 h-72 w-72 rounded-full bg-[#13b8d8]/[0.06] blur-3xl" />
              <div className="relative mx-auto w-full max-w-[1080px]">
                {messages.length === 0 ? (
                  <WelcomePanel
                    theme={theme}
                    onPrompt={(prompt) => {
                      void sendMessage(prompt)
                    }}
                  />
                ) : (
                  <div className="space-y-4 pb-5 sm:space-y-5">
                    {messages.map((message) => (
                      <ChatMessageCard key={message.id} message={message} theme={theme} />
                    ))}
                  </div>
                )}
              </div>
            </main>
          ) : activeView === 'history' ? (
            <main className="flex-1 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
              <HistoryPanel
                conversations={conversations}
                theme={theme}
                onSelect={handleSelectConversation}
                onClear={() => setConversations([])}
              />
            </main>
          ) : activeView === 'knowledge' ? (
            <main className="flex-1 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
              <KnowledgeBasePanel
                documents={documents}
                loading={documentsLoading}
                uploading={documentsUploading}
                uploadProgress={uploadProgress}
                error={documentsError}
                theme={theme}
                onUpload={(files) => {
                  void handleKnowledgeUpload(files)
                }}
              />
            </main>
          ) : (
            <main className="flex-1 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
              <section className={`mx-auto w-full max-w-[980px] rounded-3xl border p-6 sm:p-9 ${
                isDark ? 'border-[#173a53] bg-[#0b2032]/90' : 'border-[#dce9ef] bg-white/90'
              }`}>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#20adc8]">About this workspace</p>
                <h2 className={`mt-2 text-3xl font-bold tracking-tight ${isDark ? 'text-[#f0f8fc]' : 'text-[#102e49]'}`}>Safran Connect</h2>
                <p className={`mt-3 max-w-2xl text-sm leading-7 ${isDark ? 'text-[#a0b8c8]' : 'text-[#61798a]'}`}>
                  An AI assistant for finding clear answers in company policies and employee guidance.
                  Answers are generated from the documents indexed in the Knowledge Base.
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {[
                    ['Policy search', 'Find relevant passages from indexed company documents.'],
                    ['Follow-up questions', 'Recent messages help resolve references in the conversation.'],
                  ].map(([title, description]) => (
                    <div key={title} className={`rounded-2xl border p-4 ${isDark ? 'border-[#1b3d56] bg-[#0d263a]' : 'border-[#e0edf2] bg-[#f7fbfd]'}`}>
                      <h3 className={`text-sm font-bold ${isDark ? 'text-[#e7f2f7]' : 'text-[#25465b]'}`}>{title}</h3>
                      <p className={`mt-1 text-xs leading-5 ${isDark ? 'text-[#91adbf]' : 'text-[#718897]'}`}>{description}</p>
                    </div>
                  ))}
                </div>
              </section>
            </main>
          )}

          {activeView === 'chat' ? (
            <div className={`sticky bottom-0 z-10 border-t backdrop-blur-2xl ${
              isDark ? 'border-[#14324a] bg-[#061321]/95' : 'border-[#d8e6ee] bg-white/90'
            }`}>
              <div className="mx-auto w-full max-w-[1080px] px-4 pb-3 pt-3 sm:px-7 sm:pb-5 sm:pt-4 lg:px-10">
                <ChatComposer
                  value={composerValue}
                  loading={loading}
                  theme={theme}
                  attachments={attachments}
                  canRegenerate={Boolean(lastSubmission)}
                  onValueChange={setComposerValue}
                  onAttachFiles={handleAttachFiles}
                  onRemoveAttachment={handleRemoveAttachment}
                  onStopGeneration={stopGeneration}
                  onRegenerate={regenerateLastResponse}
                  onSubmit={(valueOverride) => sendMessage(valueOverride ?? composerValue)}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
