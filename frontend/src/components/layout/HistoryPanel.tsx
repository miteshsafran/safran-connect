import type { ChatConversation } from '../../types/chat'

interface HistoryPanelProps {
  conversations: ChatConversation[]
  theme: 'light' | 'dark'
  onSelect: (conversation: ChatConversation) => void
  onClear: () => void
}

export function HistoryPanel({ conversations, theme, onSelect, onClear }: HistoryPanelProps) {
  const isDark = theme === 'dark'

  return (
    <section className="mx-auto w-full max-w-[980px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#20adc8]">Your workspace</p>
          <h2 className={`mt-2 text-3xl font-bold tracking-tight ${isDark ? 'text-[#f0f8fc]' : 'text-[#102e49]'}`}>Chat history</h2>
          <p className={`mt-2 text-sm ${isDark ? 'text-[#91adbf]' : 'text-[#6b8090]'}`}>Pick up where you left off.</p>
        </div>
        {conversations.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-[#25465d] text-[#a9c5d5] hover:border-[#d26670] hover:text-[#ffb8be]'
                : 'border-[#d4e4eb] text-[#657d8d] hover:border-[#d98a91] hover:text-[#b94a55]'
            }`}
          >
            Clear history
          </button>
        ) : null}
      </div>

      {conversations.length === 0 ? (
        <div className={`mt-8 rounded-3xl border border-dashed px-6 py-14 text-center ${isDark ? 'border-[#24435a] bg-[#0a1c2d]/70' : 'border-[#cfe0e8] bg-white/70'}`}>
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#0c3851] text-[#55d5e8]">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 11a8.5 8.5 0 1 1 2.2 6" />
              <path d="M3.5 5.5v5.5H9M12 7v5l3 2" />
            </svg>
          </div>
          <p className={`mt-4 font-semibold ${isDark ? 'text-[#e7f2f7]' : 'text-[#25465b]'}`}>No conversations yet</p>
          <p className={`mt-1 text-sm ${isDark ? 'text-[#91adbf]' : 'text-[#718897]'}`}>Your recent chats will appear here.</p>
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              onClick={() => onSelect(conversation)}
              className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
                isDark
                  ? 'border-[#173a53] bg-[#0b2032]/90 hover:border-[#267b91] hover:bg-[#0d263a]'
                  : 'border-[#dce9ef] bg-white/90 hover:border-[#a6d9e3] hover:bg-white'
              }`}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0c3851] text-[#55d5e8]">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-sm font-semibold ${isDark ? 'text-[#e7f2f7]' : 'text-[#25465b]'}`}>{conversation.title}</span>
                <span className={`mt-1 block text-xs ${isDark ? 'text-[#87a4b7]' : 'text-[#718897]'}`}>
                  {new Date(conversation.updatedAt).toLocaleString()} | {conversation.messages.length} messages
                </span>
              </span>
              <span className="text-lg text-[#36bdd2]" aria-hidden="true">&gt;</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
