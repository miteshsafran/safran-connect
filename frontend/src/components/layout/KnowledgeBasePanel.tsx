import type { ChangeEvent } from 'react'

import type { UploadedDocument } from '../../services/documentService'

interface KnowledgeBasePanelProps {
  documents: UploadedDocument[]
  loading: boolean
  uploading: boolean
  uploadProgress: number
  error: string
  theme: 'light' | 'dark'
  onUpload: (files: File[]) => void
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function KnowledgeBasePanel({
  documents,
  loading,
  uploading,
  uploadProgress,
  error,
  theme,
  onUpload,
}: KnowledgeBasePanelProps) {
  const isDark = theme === 'dark'

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : []

    if (files.length > 0) {
      onUpload(files)
    }

    event.target.value = ''
  }

  return (
    <section className="mx-auto w-full max-w-[980px]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#20adc8]">Company information</p>
        <h2 className={`mt-2 text-3xl font-bold tracking-tight ${isDark ? 'text-[#f0f8fc]' : 'text-[#102e49]'}`}>Knowledge base</h2>
        <p className={`mt-2 text-sm ${isDark ? 'text-[#91adbf]' : 'text-[#6b8090]'}`}>Documents here are indexed for policy questions.</p>
      </div>

      <div className={`mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
        isDark ? 'border-[#1a4059] bg-[#0b2032]/90' : 'border-[#dce9ef] bg-white/90'
      }`}>
        <div>
          <p className={`text-sm font-semibold ${isDark ? 'text-[#e7f2f7]' : 'text-[#25465b]'}`}>Add policy documents</p>
          <p className={`mt-1 text-xs ${isDark ? 'text-[#91adbf]' : 'text-[#718897]'}`}>PDF, DOCX, and TXT files are supported.</p>
        </div>
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#12a7ce] to-[#187dc0] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(20,143,190,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(20,143,190,0.3)] ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
          {uploading ? `Uploading ${uploadProgress}%` : 'Upload documents'}
          <input
            type="file"
            multiple
            accept=".pdf,.docx,.txt"
            className="sr-only"
            disabled={uploading}
            onChange={handleFileSelect}
          />
        </label>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-[#d67078]/40 bg-[#a6333e]/10 px-4 py-3 text-sm text-[#ed9ca3]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h3 className={`text-sm font-bold ${isDark ? 'text-[#dcebf2]' : 'text-[#29475c]'}`}>Indexed documents</h3>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isDark ? 'bg-[#102b40] text-[#9ac7d3]' : 'bg-[#edf7fa] text-[#477386]'}`}>
            {documents.length}
          </span>
        </div>

        {loading ? (
          <div className={`rounded-2xl border p-6 text-sm ${isDark ? 'border-[#173a53] bg-[#0a1c2d] text-[#91adbf]' : 'border-[#dce9ef] bg-white text-[#718897]'}`}>
            Loading documents...
          </div>
        ) : documents.length === 0 ? (
          <div className={`rounded-2xl border border-dashed p-8 text-center ${isDark ? 'border-[#24435a] bg-[#0a1c2d]/70' : 'border-[#cfe0e8] bg-white/70'}`}>
            <p className={`text-sm font-semibold ${isDark ? 'text-[#dcebf2]' : 'text-[#29475c]'}`}>No policy documents found</p>
            <p className={`mt-1 text-xs ${isDark ? 'text-[#91adbf]' : 'text-[#718897]'}`}>Upload a document to make it searchable by the assistant.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((document) => (
              <div
                key={document.stored_path}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                  isDark ? 'border-[#173a53] bg-[#0a1c2d]/80' : 'border-[#dce9ef] bg-white/85'
                }`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0c3851] text-[10px] font-bold uppercase text-[#6bd7e8]">
                  {document.file_name.split('.').pop() ?? 'doc'}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm font-semibold ${isDark ? 'text-[#e7f2f7]' : 'text-[#25465b]'}`}>{document.file_name}</span>
                  <span className={`mt-1 block text-xs ${isDark ? 'text-[#87a4b7]' : 'text-[#718897]'}`}>{formatBytes(document.size_bytes)}</span>
                </span>
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#29c6a2]" title="Indexed" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
