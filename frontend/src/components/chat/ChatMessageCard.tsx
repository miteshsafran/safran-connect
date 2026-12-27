import type { ChatMessage } from '../../types/chat'

interface ChatMessageCardProps {
  message: ChatMessage
  theme: 'light' | 'dark'
}

export function ChatMessageCard({ message, theme }: ChatMessageCardProps) {
  const isDark = theme === 'dark'
  const isTyping = message.role === 'assistant' && message.content.trim().length === 0

  if (message.role === 'user') {
    return (
      <div
        className={`ml-auto max-w-[92%] rounded-[22px] rounded-br-md border px-4 py-3.5 text-sm font-medium leading-6 text-white shadow-[0_12px_30px_rgba(14,108,171,0.18)] sm:max-w-[78%] sm:px-6 sm:py-4 sm:text-base ${
          isDark
            ? 'border-[#3cbbd0]/40 bg-gradient-to-br from-[#147ca8] to-[#1855a0]'
            : 'border-[#1785a9]/20 bg-gradient-to-br from-[#168eb2] to-[#1765a6]'
        }`}
      >
        {message.content}
      </div>
    )
  }

  return (
    <article
      className={`flex gap-3 rounded-[22px] border p-4 backdrop-blur sm:gap-4 sm:rounded-[26px] sm:p-6 ${
        isDark
          ? 'border-[#173a53] bg-gradient-to-br from-[#0c2032]/95 to-[#0a192a]/95 shadow-[0_14px_38px_rgba(0,0,0,0.18)]'
          : 'border-[#d6e5ec] bg-white/90 shadow-[0_14px_38px_rgba(26,69,96,0.07)]'
      }`}
    >
      <div
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[14px] bg-gradient-to-br from-[#50d9e8] to-[#1684bd] text-[10px] font-black tracking-wide text-[#062038] shadow-[0_6px_18px_rgba(24,178,205,0.2)] sm:h-10 sm:w-10"
      >
        AI
      </div>
      <div className="min-w-0 flex-1">
        {isTyping ? (
          <div className="mt-3 inline-flex items-center gap-3" aria-live="polite">
            <span className={`text-sm font-medium sm:text-base ${isDark ? 'text-[#a7c4d2]' : 'text-[#607b8b]'}`}>Preparing a policy answer</span>
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#50d9e8]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#50d9e8] [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#50d9e8] [animation-delay:240ms]" />
            </span>
          </div>
        ) : (
          <>
            {message.suggestedQuestion ? (
              <div className={`mb-3 rounded-xl border px-3.5 py-3 ${
                isDark ? 'border-[#1d5269] bg-[#0b2a3b]' : 'border-[#cceaf0] bg-[#f0fbfd]'
              }`}>
                <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-[#68d7e5]' : 'text-[#087e9d]'}`}>
                  Suggested question
                </p>
                <p className={`mt-1 break-words text-sm leading-6 ${isDark ? 'text-[#c7e4ec]' : 'text-[#31576a]'}`}>
                  {message.suggestedQuestion}
                </p>
              </div>
            ) : null}
            <p className={`break-words text-sm leading-7 sm:text-base sm:leading-7 ${isDark ? 'text-[#d1e0e9]' : 'text-[#334e62]'}`}>{message.content}</p>
          </>
        )}
      </div>
    </article>
  )
}
