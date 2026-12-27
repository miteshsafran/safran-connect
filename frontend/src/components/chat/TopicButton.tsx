interface TopicButtonProps {
  title: string
  onClick: (topic: string) => void
}

export function TopicButton({ title, onClick }: TopicButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(title)}
      className="rounded-2xl border border-[#8f9cb1] bg-white px-6 py-4 text-left text-xl font-semibold text-[#2b3a55] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)] transition hover:bg-[#f6f8fb]"
    >
      {title}
    </button>
  )
}
