'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { EditorState, SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { LexicalComposer } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposer'
import { RichTextPlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalRichTextPlugin'
import { ContentEditable } from '@payloadcms/richtext-lexical/lexical/react/LexicalContentEditable'
import { OnChangePlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalOnChangePlugin'
import { HistoryPlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalHistoryPlugin'
import { LexicalErrorBoundary } from '@payloadcms/richtext-lexical/lexical/react/LexicalErrorBoundary'
import { MarkdownShortcutPlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalMarkdownShortcutPlugin'
import { HEADING } from '@payloadcms/richtext-lexical/lexical/markdown'
import { HeadingNode } from '@payloadcms/richtext-lexical/lexical/rich-text'

import { generateSlug, sanitizeEditorContent } from './utils'
import { useAutoSave } from './useAutoSave'
import { StatusIndicator } from './StatusIndicator'
import { ImageUploadPlugin } from './ImageUploadPlugin'

export interface ExistingPostData {
  id: string
  title: string
  content: SerializedEditorState | null
  PostType: string | null
  categories: Array<{ id: number; title: string }> | null
}

export interface DistractionFreeEditorProps {
  userId: string
  existingPost?: ExistingPostData | null
}

/**
 * Height of the on-screen keyboard. Only listen to `resize`: reacting to
 * `scroll` fires on every visual-viewport pan while typing and makes the
 * editor jump around.
 */
function useKeyboardInset() {
  const [keyboardInset, setKeyboardInset] = useState(0)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    let frame = 0

    function handleResize() {
      if (!viewport) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const offset = window.innerHeight - viewport.height
        setKeyboardInset(offset > 120 ? offset : 0)
      })
    }

    handleResize()
    viewport.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', handleResize)
    }
  }, [])

  return keyboardInset
}

function formatCurrentDate(): string {
  const now = new Date()
  return now
    .toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    .toUpperCase()
}

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Source+Serif+4:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&display=swap'

const editorStyles = `
.dfe-root {
  width: 100%;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}

.dfe-shell {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 1.75rem 1.25rem calc(10rem + env(safe-area-inset-bottom));
}

@media (min-width: 640px) {
  .dfe-shell {
    padding: 3rem 1.5rem 4rem;
  }
}

.dfe-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  flex-wrap: wrap;
}

@media (min-width: 640px) {
  .dfe-header {
    flex-wrap: nowrap;
  }
}

.dfe-header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-left: auto;
  flex-shrink: 0;
}

.dfe-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.65rem;
  min-width: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--theme-elevation-400, #6b7280);
}

.dfe-meta-sep {
  opacity: 0.5;
}

.dfe-category {
  background: transparent;
  border: none;
  border-bottom: 1px dashed transparent;
  outline: none;
  font: inherit;
  color: inherit;
  padding: 2px 0;
  margin: 0;
  min-width: 5ch;
  max-width: 40vw;
}

.dfe-category:focus {
  border-bottom-color: currentColor;
}

/* 16px prevents iOS from auto-zooming the viewport on focus. */
@media (hover: none), (pointer: coarse) {
  .dfe-category {
    font-size: 16px;
    letter-spacing: 0.05em;
    line-height: 1.4;
    padding: 4px 0;
  }
}

.dfe-title {
  display: block;
  width: 100%;
  margin: 0 0 1.25rem;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  resize: none;
  overflow: hidden;
  font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
  font-size: clamp(36px, 9vw, 58px);
  font-weight: 300;
  line-height: 1.05;
  letter-spacing: -0.02em;
  color: var(--theme-elevation-1000, #1a1a1a);
  caret-color: var(--theme-elevation-1000, #1a1a1a);
}

.dfe-title::placeholder {
  color: var(--theme-elevation-400, #9ca3af);
}

@media (min-width: 640px) {
  .dfe-title {
    margin-bottom: 1.75rem;
  }
}

.dfe-editor-wrap {
  margin-top: 2rem;
}

@media (min-width: 640px) {
  .dfe-editor-wrap {
    margin-top: 2.5rem;
  }
}

.dfe-editor {
  font-family: 'Source Serif 4', Georgia, 'Times New Roman', serif;
  font-size: 18px;
  line-height: 1.75;
  min-height: 60vh;
  min-height: 60dvh;
  outline: none;
  caret-color: var(--theme-elevation-1000, #1a1a1a);
  touch-action: manipulation;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  overflow-wrap: break-word;
}

@media (min-width: 640px) {
  .dfe-editor {
    font-size: 19px;
    line-height: 1.8;
  }
}

@media (min-width: 1024px) {
  .dfe-editor {
    font-size: 20px;
    line-height: 1.85;
  }
}

.dfe-paragraph {
  font-family: 'Source Serif 4', Georgia, 'Times New Roman', serif;
  font-size: 18px;
  line-height: 1.75;
  margin: 0 0 1.5rem;
  color: var(--theme-elevation-1000, #1a1a1a);
  overflow-wrap: break-word;
}

@media (min-width: 640px) {
  .dfe-paragraph {
    font-size: 19px;
    line-height: 1.8;
    margin-bottom: 1.75rem;
  }
}

@media (min-width: 1024px) {
  .dfe-paragraph {
    font-size: 20px;
    line-height: 1.85;
  }
}

.dfe-heading {
  font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
  font-weight: 300;
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin-top: 2rem;
  margin-bottom: 0.875rem;
  color: var(--theme-elevation-1000, #1a1a1a);
  overflow-wrap: break-word;
}

@media (min-width: 640px) {
  .dfe-heading {
    margin-top: 2.5rem;
    margin-bottom: 1rem;
  }
}

.dfe-h1 { font-size: clamp(36px, 9vw, 58px); }
.dfe-h2 { font-size: clamp(26px, 6vw, 34px); }
.dfe-h3 { font-size: clamp(22px, 5vw, 26px); }
.dfe-h4 { font-size: clamp(19px, 4.5vw, 22px); }

.dfe-bold { font-weight: 600; }
.dfe-italic { font-style: italic; }
.dfe-underline { text-decoration: underline; text-underline-offset: 3px; }

.dfe-placeholder {
  font-family: 'Source Serif 4', Georgia, 'Times New Roman', serif;
  font-size: 18px;
  line-height: 1.75;
  color: var(--theme-elevation-400, #9ca3af);
}

@media (min-width: 640px) {
  .dfe-placeholder {
    font-size: 19px;
    line-height: 1.8;
  }
}

@media (min-width: 1024px) {
  .dfe-placeholder {
    font-size: 20px;
    line-height: 1.85;
  }
}
`

/**
 * Converts upload nodes in serialized content to paragraph text placeholders.
 * This allows our minimal editor (which doesn't register UploadNode) to load
 * existing posts that contain inline images without crashing.
 * The markers are converted back to proper upload nodes on save.
 */
function convertUploadsToPlaceholders(content: Record<string, unknown>): Record<string, unknown> {
  const root = content.root as { children: Array<Record<string, unknown>>; [key: string]: unknown } | undefined
  if (!root?.children) return content

  const convertedChildren = root.children.map((node) => {
    if (node.type !== 'upload') return node

    const mediaId = typeof node.value === 'object' && node.value !== null
      ? (node.value as Record<string, unknown>).id
      : node.value
    const relationTo = node.relationTo || 'media'

    // Extract caption if present
    let caption = ''
    const fields = node.fields as Record<string, unknown> | null | undefined
    if (fields?.caption) {
      const captionRoot = (fields.caption as Record<string, unknown>)?.root as Record<string, unknown> | undefined
      const captionChildren = captionRoot?.children as Array<Record<string, unknown>> | undefined
      if (captionChildren?.[0]) {
        const textChildren = (captionChildren[0] as Record<string, unknown>).children as Array<Record<string, unknown>> | undefined
        if (textChildren?.[0]?.text) {
          caption = String(textChildren[0].text)
        }
      }
    }

    // Convert to a paragraph with our marker format. Relation comes first so
    // private-media uploads survive the round trip; legacy markers keep the
    // old `{{upload:id:filename[:caption]}}` shape.
    const marker = caption
      ? `{{upload:${relationTo}:${mediaId}:${caption}}}`
      : `{{upload:${relationTo}:${mediaId}}}`

    return {
      type: 'paragraph',
      version: 1,
      children: [
        {
          type: 'text',
          text: marker,
          version: 1,
          format: 0,
          mode: 'normal',
          style: '',
          detail: 0,
        },
      ],
      direction: 'ltr',
      format: '',
      indent: 0,
      textFormat: 0,
      textStyle: '',
    }
  })

  return {
    ...content,
    root: {
      ...root,
      children: convertedChildren,
    },
  }
}

export function DistractionFreeEditor({ userId, existingPost }: DistractionFreeEditorProps) {
  const [editorState, setEditorState] = useState<SerializedEditorState | null>(null)
  const [title, setTitle] = useState(existingPost?.title || '')
  const [slug, setSlug] = useState(() =>
    existingPost?.title ? generateSlug(existingPost.title) : '',
  )
  const [category, setCategory] = useState(() => {
    if (existingPost?.categories && existingPost.categories.length > 0) {
      return existingPost.categories[0].title.toUpperCase()
    }
    return 'NOTAS'
  })
  const editorContainerRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const keyboardInset = useKeyboardInset()

  const formattedDate = useMemo(() => formatCurrentDate(), [])

  const { saveStatus, lastSavedAt } = useAutoSave({
    userId,
    editorState,
    title,
    slug,
    initialPostId: existingPost?.id || null,
    category,
  })

  // Keep the caret above the keyboard once it opens. No smooth scrolling and
  // no re-centering: the browser already keeps the caret visible on iOS, this
  // only corrects the cases where the last lines end up hidden.
  useEffect(() => {
    if (keyboardInset <= 0) return
    const activeElement = document.activeElement
    if (!activeElement || !editorContainerRef.current?.contains(activeElement)) return

    const frame = requestAnimationFrame(() => {
      const selection = window.getSelection()
      const viewport = window.visualViewport
      if (!selection || selection.rangeCount === 0 || !viewport) return

      const caretRect = selection.getRangeAt(0).getBoundingClientRect()
      const visibleBottom = viewport.offsetTop + viewport.height
      const margin = 32

      if (caretRect.bottom > visibleBottom - margin) {
        window.scrollBy({ top: caretRect.bottom - visibleBottom + margin + 48 })
      }
    })

    return () => cancelAnimationFrame(frame)
  }, [keyboardInset])

  // Grow the title textarea with its content so long titles never scroll.
  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [title])

  const handleTitleChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextTitle = event.target.value.replace(/\n/g, ' ')
    setTitle(nextTitle)
    setSlug(generateSlug(nextTitle))
  }, [])

  const handleEditorChange = useCallback((state: EditorState) => {
    const serialized = state.toJSON()
    const sanitized = sanitizeEditorContent(serialized)
    setEditorState(sanitized)
  }, [])

  // Build initialConfig with editorState if editing existing post
  const composerConfig = useMemo(() => {
    if (existingPost?.content) {
      // Convert upload nodes to text placeholders so our minimal editor can parse them
      const safeContent = convertUploadsToPlaceholders(existingPost.content as unknown as Record<string, unknown>)
      return {
        ...initialConfig,
        editorState: JSON.stringify(safeContent),
      }
    }
    return initialConfig
  }, [existingPost])

  return (
    <div
      className="dfe-root"
      style={
        keyboardInset > 0
          ? { paddingBottom: `${keyboardInset + 96}px` }
          : undefined
      }
    >
      <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      <style dangerouslySetInnerHTML={{ __html: editorStyles }} />

      <div className="dfe-shell">
        {/* Header: meta left, actions right. Wraps on phones. */}
        <header className="dfe-header">
          <div className="dfe-meta">
            <span>Post</span>
            <span aria-hidden="true" className="dfe-meta-sep">·</span>
            <time>{formattedDate}</time>
            <span aria-hidden="true" className="dfe-meta-sep">·</span>
            <input
              type="text"
              className="dfe-category"
              value={category}
              onChange={(e) => setCategory(e.target.value.toUpperCase())}
              style={{ width: `${Math.max(category.length + 1, 5)}ch` }}
              enterKeyHint="done"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Categoría del post"
            />
          </div>

          <div className="dfe-header-actions">
            <StatusIndicator saveStatus={saveStatus} lastSavedAt={lastSavedAt} />
          </div>
        </header>

        {/* Title */}
        <textarea
          ref={titleRef}
          className="dfe-title"
          value={title}
          onChange={handleTitleChange}
          placeholder="Título"
          rows={1}
          aria-label="Título del post"
          autoComplete="off"
          enterKeyHint="next"
        />

        {/* Editor */}
        <div className="dfe-editor-wrap" ref={editorContainerRef}>
          <LexicalComposer initialConfig={composerConfig}>
            <div style={{ position: 'relative', minHeight: '60vh' }}>
              <RichTextPlugin
                contentEditable={
                  <ContentEditable
                    className="dfe-editor"
                    aria-label="Editor de contenido"
                  />
                }
                placeholder={
                  <div
                    className="dfe-placeholder"
                    style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
                  >
                    Comienza a escribir...
                  </div>
                }
                ErrorBoundary={LexicalErrorBoundary}
              />
            </div>
            <OnChangePlugin onChange={handleEditorChange} ignoreSelectionChange />
            <HistoryPlugin />
            <MarkdownShortcutPlugin transformers={[HEADING]} />
            <ImageUploadPlugin />
          </LexicalComposer>
        </div>
      </div>
    </div>
  )
}

const initialConfig = {
  namespace: 'DistractionFreeEditor',
  nodes: [HeadingNode],
  onError: (error: Error) => console.error('[DistractionFreeEditor]', error),
  theme: {
    heading: {
      h1: 'dfe-heading dfe-h1',
      h2: 'dfe-heading dfe-h2',
      h3: 'dfe-heading dfe-h3',
      h4: 'dfe-heading dfe-h4',
    },
    paragraph: 'dfe-paragraph',
    text: {
      bold: 'dfe-bold',
      italic: 'dfe-italic',
      underline: 'dfe-underline',
    },
  },
}
