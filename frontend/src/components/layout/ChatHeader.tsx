interface ChatHeaderProps {
  title: string
  subtitle: string
  theme: 'light' | 'dark'
  apiOnline: boolean | null
  onToggleTheme: () => void
}

export function ChatHeader({ title, subtitle, theme, apiOnline, onToggleTheme }: ChatHeaderProps) {
  const isDark = theme === 'dark'

  return (
    <header
      className={`sticky top-0 z-20 border-b px-4 py-3 backdrop-blur-2xl sm:px-8 sm:py-4 ${
        isDark
          ? 'border-[#183553] bg-[#061426]/90 shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
          : 'border-[#d7e5ef] bg-white/90 shadow-[0_8px_32px_rgba(15,48,74,0.06)]'
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <div className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#62e7f2] via-[#18b4d7] to-[#1767b7] shadow-[0_8px_24px_rgba(30,184,219,0.3)] sm:h-12 sm:w-12">
            <span className="text-xl font-black tracking-[-0.08em] text-[#052340] sm:text-2xl">S</span>
            <span className="absolute -bottom-2 -right-2 h-6 w-6 rounded-full border border-white/30 bg-white/20" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className={`truncate text-sm font-bold tracking-[-0.02em] sm:text-lg lg:text-xl ${isDark ? 'text-[#effaff]' : 'text-[#102c47]'}`}>{title}</h2>
              <span className={`hidden rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] sm:inline-flex ${isDark ? 'border-[#1c5269] bg-[#0b263c] text-[#74dff0]' : 'border-[#c6e9ef] bg-[#effbfc] text-[#087f99]'}`}>
                HR knowledge assistant
              </span>
            </div>
            <p className={`mt-0.5 hidden truncate text-xs font-medium sm:block ${isDark ? 'text-[#8da9c0]' : 'text-[#6b8092]'}`}>{subtitle}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className={`hidden items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] md:inline-flex ${isDark ? 'border-[#183d59] bg-[#0a1c30] text-[#9bc4d4]' : 'border-[#dbe8ef] bg-[#f7fbfd] text-[#60798a]'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${apiOnline === true ? 'bg-[#2bd39b]' : apiOnline === false ? 'bg-[#e7838c]' : 'animate-pulse bg-[#e8b95d]'}`} />
            {apiOnline === true ? 'Online' : apiOnline === false ? 'Offline' : 'Connecting'}
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`grid h-10 w-10 place-items-center rounded-xl border transition hover:-translate-y-0.5 sm:h-11 sm:w-11 ${
              isDark
                ? 'border-[#21435d] bg-[#0b2035] text-[#7de5f4] hover:border-[#2c7187] hover:bg-[#0e2b43]'
                : 'border-[#d4e4ed] bg-white text-[#176b8d] hover:border-[#9dd5e2] hover:bg-[#f1fbfd]'
            }`}
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2.5M12 19v2.5M21.5 12H19M5 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1 5.3 5.3" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
                <path d="M20.6 14.2A9 9 0 0 1 9.8 3.4a.8.8 0 0 0-1-.95A10 10 0 1 0 21.55 15.2a.8.8 0 0 0-.95-1Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
