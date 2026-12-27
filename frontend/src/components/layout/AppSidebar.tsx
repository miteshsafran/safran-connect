export type WorkspaceView = 'chat' | 'history' | 'knowledge' | 'about'

const navigationItems: Array<{
  id: WorkspaceView
  label: string
  icon: 'chat' | 'history' | 'knowledge' | 'about'
}> = [
  { id: 'chat', label: 'New Chat', icon: 'chat' },
  { id: 'history', label: 'Chat History', icon: 'history' },
  { id: 'knowledge', label: 'Knowledge Base', icon: 'knowledge' },
  { id: 'about', label: 'About', icon: 'about' },
]

interface AppSidebarProps {
  activeView: WorkspaceView
  onNavigate: (view: WorkspaceView) => void
  onNewChat: () => void
}

function NavigationIcon({ icon }: { icon: (typeof navigationItems)[number]['icon'] }) {
  const paths = {
    chat: <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />,
    history: <><path d="M3.5 11a8.5 8.5 0 1 1 2.2 6" /><path d="M3.5 5.5v5.5H9" /><path d="M12 7v5l3 2" /></>,
    knowledge: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 5.5V19M8 7h8M8 11h7" /></>,
    about: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[icon]}
    </svg>
  )
}

function NavButton({
  id,
  label,
  icon,
  active,
  compact,
  onClick,
}: {
  id: WorkspaceView
  label: string
  icon: (typeof navigationItems)[number]['icon']
  active: boolean
  compact?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`group flex shrink-0 items-center gap-3 rounded-xl text-left text-sm font-semibold transition ${
        compact ? 'px-3 py-2.5' : 'w-full px-3.5 py-3'
      } ${
        active
          ? 'bg-gradient-to-r from-[#087eae] to-[#0874a5] text-white shadow-[0_8px_24px_rgba(0,132,180,0.2)]'
          : 'text-[#a9c2d5] hover:bg-[#102a42] hover:text-[#e9f8ff]'
      }`}
    >
      <NavigationIcon icon={icon} />
      <span className={compact ? 'whitespace-nowrap' : ''}>{label}</span>
      {id === 'chat' && !compact ? (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#6ce5ee]" />
      ) : null}
    </button>
  )
}

export function AppSidebar({ activeView, onNavigate, onNewChat }: AppSidebarProps) {
  return (
    <aside className="hidden w-[252px] shrink-0 flex-col border-r border-[#17344d] bg-[#06182c] px-4 py-6 text-white lg:flex">
      <div className="px-2">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-full border border-[#75dcf0]/70 bg-gradient-to-br from-[#49d5e8] to-[#1676ae] text-xl font-black text-[#052340]">
            S
          </div>
          <span className="text-[20px] font-black tracking-[-0.06em]">SAFRAN</span>
        </div>
        <h1 className="mt-5 text-lg font-bold tracking-tight text-[#f3f9fc]">Safran Connect</h1>
        <p className="mt-1 text-sm text-[#94b1c6]">AI Assistant</p>
      </div>

      <nav className="mt-9 space-y-2" aria-label="Main navigation">
        {navigationItems.map((item) => (
          <NavButton
            key={item.id}
            {...item}
            active={item.id === activeView}
            onClick={() => (item.id === 'chat' ? onNewChat() : onNavigate(item.id))}
          />
        ))}
      </nav>

      <div className="mt-auto">
        <div className="rounded-2xl border border-[#1b3d58] bg-gradient-to-br from-[#0b233a] to-[#081a2d] p-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#d9f5fc]">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#0c4160] text-[#61d7eb]">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
                <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
              </svg>
            </span>
            Powered by Safran
          </div>
          <p className="mt-2 text-xs leading-5 text-[#8faec2]">Answers grounded in your company documents.</p>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-[#18344c] px-1 pt-4">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-[#c4c7ff] text-xs font-bold text-[#162744]">HR</div>
          <div>
            <p className="text-sm font-semibold text-[#e2eef5]">Employee workspace</p>
            <p className="text-xs text-[#8ba7ba]">Safran Connect</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export function AppMobileNavigation({
  activeView,
  theme,
  onNavigate,
  onNewChat,
}: AppSidebarProps & { theme: 'light' | 'dark' }) {
  const isDark = theme === 'dark'

  return (
    <nav
      className={`flex gap-2 overflow-x-auto border-b px-3 py-2 lg:hidden ${
        isDark ? 'border-[#17344d] bg-[#071a2d]' : 'border-[#d7e6ed] bg-white'
      }`}
      aria-label="Main navigation"
    >
      {navigationItems.map((item) => (
        <NavButton
          key={item.id}
          {...item}
          compact
          active={item.id === activeView}
          onClick={() => (item.id === 'chat' ? onNewChat() : onNavigate(item.id))}
        />
      ))}
    </nav>
  )
}
