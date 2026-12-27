import { suggestionTopics } from '../../constants/knowledgeAssistant'

interface WelcomePanelProps {
  theme: 'light' | 'dark'
  onPrompt: (prompt: string) => void
}

const features = [
  {
    icon: 'search',
    title: 'Search knowledge',
    description: 'Find guidance in company documents',
  },
  {
    icon: 'insights',
    title: 'Get clear answers',
    description: 'Ask questions in everyday language',
  },
  {
    icon: 'productivity',
    title: 'Be productive',
    description: 'Move from question to action',
  },
  {
    icon: 'trusted',
    title: 'Policy grounded',
    description: 'Answers based on internal documents',
  },
] as const

function FeatureIcon({ name }: { name: (typeof features)[number]['icon'] }) {
  const icons = {
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M8 10.5h5M10.5 8v5" /></>,
    insights: <><path d="M9 18h6M10 21h4M8.5 14.5a7 7 0 1 1 7 0c-.9.6-1.3 1.4-1.5 2.5h-4c-.2-1.1-.6-1.9-1.5-2.5Z" /><path d="M12 4v2" /></>,
    productivity: <><path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" /></>,
    trusted: <><path d="m12 3 8 3v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m8.5 11.5 2.3 2.3 4.7-5" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

export function WelcomePanel({ theme, onPrompt }: WelcomePanelProps) {
  const isDark = theme === 'dark'

  return (
    <section
      className={`rounded-[28px] border px-5 py-8 shadow-[0_20px_60px_rgba(16,75,111,0.08)] sm:px-8 sm:py-10 ${
        isDark
          ? 'border-[#173a53] bg-gradient-to-br from-[#0d263b]/95 via-[#0a1e31]/95 to-[#0b2137]/90'
          : 'border-[#dceaf1] bg-gradient-to-br from-white via-[#f7fcff] to-[#edf8fb]'
      }`}
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-[22px] bg-gradient-to-br from-[#63e1ec] via-[#24bad8] to-[#1682be] text-4xl font-black text-[#063052] shadow-[0_12px_30px_rgba(29,177,210,0.24)]">
          S
        </div>
        <h2 className={`mt-4 text-2xl font-bold tracking-[-0.04em] sm:text-4xl ${isDark ? 'text-[#f0f8fc]' : 'text-[#102e49]'}`}>
          Welcome to <span className="bg-gradient-to-r from-[#26b8d5] to-[#1874bc] bg-clip-text text-transparent">Safran Connect</span>
        </h2>
        <p className={`mx-auto mt-2 max-w-2xl text-sm leading-6 sm:text-base ${isDark ? 'text-[#9cb7c9]' : 'text-[#607b8d]'}`}>
          Your intelligent assistant for company information, policies, and more.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.title}
            className={`rounded-2xl border px-4 py-4 text-center transition hover:-translate-y-0.5 ${
              isDark
                ? 'border-[#1a3b54] bg-[#0b2033]/80 hover:border-[#28627b] hover:bg-[#0e293e]'
                : 'border-[#e1edf2] bg-white/90 hover:border-[#a9dce6] hover:bg-white'
            }`}
          >
            <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#20c0dc] to-[#1682bd] text-white shadow-[0_6px_18px_rgba(28,154,194,0.2)]">
              <FeatureIcon name={feature.icon} />
            </div>
            <h3 className={`mt-3 text-sm font-bold ${isDark ? 'text-[#e7f4fa]' : 'text-[#193b56]'}`}>{feature.title}</h3>
            <p className={`mx-auto mt-1 max-w-[190px] text-xs leading-5 ${isDark ? 'text-[#91adbf]' : 'text-[#708696]'}`}>{feature.description}</p>
          </div>
        ))}
      </div>

      {suggestionTopics.length > 0 ? (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {suggestionTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => onPrompt(topic)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition hover:-translate-y-0.5 sm:text-sm ${
                isDark
                  ? 'border-[#1e4864] bg-[#0d2b43] text-[#c5e9f1] hover:border-[#3bbbd2] hover:bg-[#103750]'
                  : 'border-[#cfe7ee] bg-white text-[#1d5e7a] hover:border-[#39b8cf] hover:bg-[#f3fcfe]'
              }`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 text-[#23bfd8]" fill="currentColor">
                <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" />
              </svg>
              {topic}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
