import { API_BASE_URL } from './httpClient'

export interface UploadedDocument {
  file_name: string
  content_type: string | null
  size_bytes: number
  stored_path: string
}

interface UploadDocumentsResponse {
  uploaded: UploadedDocument[]
}

interface ListDocumentsResponse {
  documents: UploadedDocument[]
}

export async function listDocuments(signal?: AbortSignal): Promise<UploadedDocument[]> {
  const response = await fetch(`${API_BASE_URL}/api/documents`, { signal })
  const payload = (await response.json().catch(() => ({}))) as Partial<ListDocumentsResponse> & {
    detail?: string
  }

  if (!response.ok) {
    throw new Error(payload.detail ?? 'Unable to load policy documents.')
  }

  if (!Array.isArray(payload.documents)) {
    throw new Error('The document list response was invalid.')
  }

  return payload.documents
}

export function uploadDocument(
  file: File,
  onProgress: (progressPercent: number) => void,
  signal?: AbortSignal,
): Promise<UploadedDocument> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/api/documents/upload`)

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        return
      }

      const progress = Math.min(100, Math.round((event.loaded / event.total) * 100))
      onProgress(progress)
    }

    xhr.onerror = () => {
      reject(new Error('Upload failed. Please try again.'))
    }

    xhr.onabort = () => {
      reject(new Error('Upload canceled.'))
    }

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as { detail?: string }
          reject(new Error(parsed.detail ?? 'Upload failed. Please try again.'))
        } catch {
          reject(new Error('Upload failed. Please try again.'))
        }
        return
      }

      try {
        const parsed = JSON.parse(xhr.responseText) as UploadDocumentsResponse
        const firstUploaded = parsed.uploaded[0]

        if (!firstUploaded) {
          reject(new Error('Upload response is missing file details.'))
          return
        }

        resolve(firstUploaded)
      } catch {
        reject(new Error('Unable to parse upload response.'))
      }
    }

    if (signal) {
      if (signal.aborted) {
        xhr.abort()
        return
      }

      signal.addEventListener(
        'abort',
        () => {
          xhr.abort()
        },
        { once: true },
      )
    }

    const formData = new FormData()
    formData.append('files', file)
    xhr.send(formData)
  })
}
