import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, MouseEvent as ReactMouseEvent } from 'react'

import type { AttachmentUploadItem } from '../../types/chat'

interface SpeechRecognitionEvent extends Event {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string
      }
    }
    length: number
  }
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionLike
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

interface ChatComposerProps {
  value: string
  loading: boolean
  theme: 'light' | 'dark'
  attachments: AttachmentUploadItem[]
  canRegenerate: boolean
  onValueChange: (value: string) => void
  onAttachFiles: (files: File[]) => void
  onRemoveAttachment: (attachmentId: string) => void
  onStopGeneration: () => void
  onRegenerate: () => void
  onSubmit: (valueOverride?: string) => void
}

export function ChatComposer({
  value,
  loading,
  theme,
  attachments,
  canRegenerate,
  onValueChange,
  onAttachFiles,
  onRemoveAttachment,
  onStopGeneration,
  onRegenerate,
  onSubmit,
}: ChatComposerProps) {
  const isDark = theme === 'dark'
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [voiceError, setVoiceError] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)

  const acceptedFileTypes =
    '.pdf,.docx,.txt'

  const hasContent = useMemo(
    () => value.trim().length > 0 || attachments.length > 0,
    [value, attachments],
  )
  const pendingUploads = useMemo(
    () => attachments.some((attachment) => attachment.status === 'uploading'),
    [attachments],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!hasContent || loading || isListening || pendingUploads) {
      return
    }

    const text = value.trim()
    onSubmit(text)
    setVoiceError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : []

    if (files.length > 0) {
      onAttachFiles(files)
      setVoiceError('')
    }

    setIsAttachMenuOpen(false)
  }

  const toggleAttachMenu = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsAttachMenuOpen((previousState) => !previousState)
  }

  const handleOpenFilePicker = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    fileInputRef.current?.click()
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  const startListening = () => {
    if (loading) {
      return
    }

    const SpeechRecognitionClass = window.SpeechRecognition ?? window.webkitSpeechRecognition

    if (!SpeechRecognitionClass) {
      setVoiceError('Voice input is not supported in this browser.')
      return
    }

    const recognition = new SpeechRecognitionClass()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const firstResult = event.results[0]
      const transcript = firstResult?.[0]?.transcript?.trim() ?? ''
      setVoiceError('')

      if (transcript.length > 0) {
        onValueChange(transcript)
        onSubmit(transcript)
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setIsListening(false)

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone access was denied. Please allow microphone permission and try again.')
        return
      }

      if (event.error === 'no-speech') {
        setVoiceError('No speech detected. Please try again.')
        return
      }

      setVoiceError('Unable to capture voice input right now. Please try again.')
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    setIsListening(true)
    setVoiceError('')

    try {
      recognition.start()
    } catch {
      setIsListening(false)
      setVoiceError('Unable to start microphone capture. Please try again.')
    }
  }

  useEffect(() => {
    const handleWindowClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsAttachMenuOpen(false)
      }
    }

    window.addEventListener('mousedown', handleWindowClick)

    return () => {
      window.removeEventListener('mousedown', handleWindowClick)
      recognitionRef.current?.stop()
    }
  }, [])

  return (
    <div className="px-1 pb-2 pt-1 sm:px-0 sm:pb-1">
      {attachments.length > 0 ? (
        <div className="mb-2 flex flex-wrap items-center gap-2 sm:mb-3">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className={`inline-flex max-w-full items-center gap-2 rounded-full border px-2 py-1 text-[11px] font-semibold sm:px-3 sm:text-xs ${
                attachment.status === 'error'
                  ? 'border-[#d56666] bg-[#3e1c20] text-[#ffc7c7]'
                  : isDark
                    ? 'border-[#2a4a7a] bg-[#101f3f] text-[#9cc2ff]'
                    : 'border-[#a4b3c9] bg-[#edf3fb] text-[#355375]'
              }`}
            >
              <span className="max-w-[170px] truncate sm:max-w-[240px]">{attachment.fileName}</span>
              <span>
                {attachment.status === 'uploading'
                  ? `${attachment.progress}%`
                  : attachment.status === 'uploaded'
                    ? 'done'
                    : 'failed'}
              </span>
              <button
                type="button"
                onClick={() => onRemoveAttachment(attachment.id)}
                className="grid h-4 w-4 place-items-center rounded-full text-[10px] font-bold opacity-80 hover:opacity-100"
                aria-label={`Remove ${attachment.fileName}`}
                title={`Remove ${attachment.fileName}`}
              >
                x
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <form
        className={`group/chat relative flex items-center gap-2 rounded-[22px] border p-2 transition duration-200 focus-within:ring-4 sm:gap-3 sm:rounded-[26px] sm:p-2.5 ${
          isDark
            ? 'border-[#1c405b] bg-[#081a2b]/95 shadow-[0_12px_36px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.035)] focus-within:border-[#35c8df] focus-within:ring-[#25bad4]/10'
            : 'border-[#d2e3eb] bg-white/95 shadow-[0_12px_36px_rgba(28,74,98,0.08)] focus-within:border-[#24a9c5] focus-within:ring-[#25bad4]/10'
        }`}
        onSubmit={handleSubmit}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedFileTypes}
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            disabled={loading}
            onClick={toggleAttachMenu}
            aria-label="Open attachment options"
            title="Open attachment options"
            className={`grid h-10 w-10 place-items-center rounded-[15px] transition group-hover/chat:scale-105 sm:h-11 sm:w-11 ${
              isDark
              ? 'bg-[#10283d] text-[#72d9e8] hover:bg-[#15354e]'
              : 'bg-[#edf7fa] text-[#157c98] hover:bg-[#dff2f6]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>

          {isAttachMenuOpen ? (
            <div
              className={`absolute bottom-12 left-0 z-20 w-56 rounded-2xl border p-2.5 shadow-2xl sm:bottom-14 sm:w-64 sm:rounded-3xl sm:p-3 ${
                isDark ? 'border-[#21435c] bg-[#0a1c2d] text-[#e7f2f6]' : 'border-[#d2e3eb] bg-white text-[#2f4b60]'
              }`}
            >
              <button
                type="button"
                onClick={handleOpenFilePicker}
                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-sm font-medium leading-none transition sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-3 sm:text-base ${
                  isDark ? 'hover:bg-[#112a40]' : 'hover:bg-[#eff8fa]'
                }`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M21 11.5 12.9 19.6a6 6 0 1 1-8.5-8.5l9.6-9.6a4.25 4.25 0 1 1 6 6l-9.6 9.6a2.5 2.5 0 0 1-3.5-3.5l8.5-8.5" />
                  </svg>
                </span>
                <span className="inline-flex items-center">Upload a policy document</span>
              </button>
            </div>
          ) : null}
        </div>

        <input
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={loading || isListening}
          placeholder={isListening ? '' : 'Ask about leave, benefits, or HR policies...'}
          className={`h-10 min-w-0 flex-1 rounded-xl border px-3 text-sm outline-none transition sm:h-12 sm:rounded-2xl sm:px-4 sm:text-base ${
            isDark
              ? 'border-transparent bg-transparent text-[#e2f0f5] placeholder:text-[#7190a4]'
              : 'border-transparent bg-transparent text-[#203e52] placeholder:text-[#7b92a1]'
          }`}
        />

        {hasContent ? (
          <button
            type="submit"
            disabled={loading || pendingUploads}
            aria-label="Send message"
            title="Send message"
            className="grid h-10 w-10 place-items-center rounded-[15px] bg-gradient-to-br from-[#55ddec] to-[#1a9fc8] text-[#05233b] shadow-[0_6px_18px_rgba(36,190,215,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(36,190,215,0.35)] disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:w-11"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m12 5 7 7M12 5 5 12M12 5v14" />
            </svg>
          </button>
        ) : (
          <>
            {loading ? (
              <button
                type="button"
                onClick={onStopGeneration}
                aria-label="Stop generation"
                title="Stop generation"
                className={`grid h-9 w-9 place-items-center rounded-full border transition sm:h-10 sm:w-10 ${
                  isDark
                    ? 'border-[#4f647f] bg-[#f0f0f0] text-[#1e2533]'
                    : 'border-[#1f5f96] bg-[#0b4b84] text-white'
                }`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="currentColor">
                  <rect x="7" y="7" width="10" height="10" rx="1.5" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                disabled={pendingUploads}
                onClick={isListening ? stopListening : startListening}
                aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                title={isListening ? 'Stop listening' : 'Start voice input'}
                className={`grid h-9 w-9 place-items-center rounded-full border transition group-hover/chat:scale-110 sm:h-10 sm:w-10 ${
                  isListening
                    ? isDark
                      ? 'border-[#4f647f] bg-[#f0f0f0] text-[#1e2533] animate-pulse'
                      : 'border-[#1f5f96] bg-[#0b4b84] text-white animate-pulse'
                    : isDark
                      ? 'border-transparent bg-transparent text-[#d7d9de] hover:bg-[#1a315f]'
                      : 'border-transparent bg-transparent text-[#5f6d86] hover:bg-[#e5edf8]'
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M12 15a3.5 3.5 0 0 0 3.5-3.5V7a3.5 3.5 0 0 0-7 0v4.5A3.5 3.5 0 0 0 12 15Z" />
                  <path d="M18.5 11.5A6.5 6.5 0 0 1 12 18a6.5 6.5 0 0 1-6.5-6.5M12 18v3" />
                </svg>
              </button>
            )}
          </>
        )}

        {isListening ? (
          <div className={`pointer-events-none absolute inset-0 flex items-center rounded-[24px] px-12 sm:rounded-[30px] sm:px-16 ${isDark ? 'bg-[#0b142a]' : 'bg-[#f9fbff]'}`}>
            <span className={`text-base font-medium sm:text-2xl ${isDark ? 'text-[#a3a6ae]' : 'text-[#4f5f7a]'}`}>Listening...</span>
          </div>
        ) : null}
      </form>

      <div className="mt-2 flex items-center justify-between">
        <p className={`text-[11px] ${voiceError ? 'text-[#e77b84]' : isDark ? 'text-[#7995a9]' : 'text-[#718a99]'}`}>
          {voiceError || (pendingUploads ? 'Wait for file uploads to finish before sending.' : 'Press Enter to send.')}
        </p>
        {canRegenerate && !loading ? (
          <button
            type="button"
            onClick={onRegenerate}
            className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
              isDark ? 'text-[#8fe8ff] hover:bg-[#14264b]' : 'text-[#1f4068] hover:bg-[#e2eaf3]'
            }`}
          >
            Regenerate
          </button>
        ) : null}
      </div>
    </div>
  )
}
