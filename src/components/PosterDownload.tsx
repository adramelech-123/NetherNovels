import { useState, useRef, useEffect } from 'react'
import type { Manga } from '@/types'
import { poster } from '@/lib'
import { downloadIcon } from '@/lib'

interface PosterDownloadProps {
  manga: Manga | Manga[]
}

export function PosterDownload({ manga }: PosterDownloadProps) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const ms = Array.isArray(manga) ? manga : [manga]

  const handleDownload = async () => {
    setPreviewOpen(true)
    setLoading(true)
    setError(null)
    try {
      const result = await poster(ms)
      setCanvas(result.canvas)
      setName(result.name)
      setLoading(false)
    } catch (err) {
      setError('Could not load the preview. Close and try again.')
      setLoading(false)
    }
  }

  const handleSave = () => {
    if (!canvas) return
    canvas.toBlob((blob) => {
      const filename = 'NetherNovels-' + name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 120) + '.png'
      const anchor = document.createElement('a')
      anchor.href = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png')
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      if (blob) setTimeout(() => URL.revokeObjectURL(anchor.href), 60000)
    }, 'image/png')
  }

  const handleClose = () => {
    setPreviewOpen(false)
    setCanvas(null)
    setName('')
    setError(null)
  }

  // Sync canvas to ref for rendering
  useEffect(() => {
    if (canvas && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
        canvasRef.current.width = canvas.width
        canvasRef.current.height = canvas.height
        ctx.drawImage(canvas, 0, 0)
      }
    }
  }, [canvas])

  if (!previewOpen) {
    return (
      <button className="download" onClick={handleDownload}>
        {downloadIcon} Download
      </button>
    )
  }

  return (
    <dialog className="preview" onClick={(e) => { if (e.target === e.currentTarget) handleClose() }} aria-labelledby="previewTitle">
      <div className="previewHead">
        <strong id="previewTitle">Download preview</strong>
        <button aria-label="Close preview" onClick={handleClose}>✕</button>
      </div>
      <div className="artwork" role="status">
        {loading && <p>Preparing image…</p>}
        {error && <p>{error}</p>}
        {canvas && <canvas ref={canvasRef} aria-label={name + ' ratings'} width={canvas.width} height={canvas.height} />}
      </div>
      <div className="previewFoot">
        <span>{canvas ? `PNG · ${canvas.width} × ${canvas.height}` : 'PNG image'}</span>
        <button className="save" hidden={!canvas || loading} onClick={handleSave}>
          Save PNG
        </button>
      </div>
    </dialog>
  )
}