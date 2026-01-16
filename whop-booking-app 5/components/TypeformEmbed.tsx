'use client'

import { useEffect, useRef } from 'react'

interface TypeformEmbedProps {
  formId: string
  onComplete?: () => void
  hiddenFields?: Record<string, string>
}

export default function TypeformEmbed({
  formId,
  onComplete,
  hiddenFields = {},
}: TypeformEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load Typeform embed script
    const script = document.createElement('script')
    script.src = '//embed.typeform.com/next/embed.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  useEffect(() => {
    // Initialize Typeform widget when script loads
    const initTypeform = () => {
      if (typeof window !== 'undefined' && (window as any).tf && containerRef.current) {
        const tf = (window as any).tf

        // Build hidden fields string
        const hiddenFieldsStr = Object.entries(hiddenFields)
          .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
          .join(',')

        // Create widget
        tf.createWidget(formId, {
          container: containerRef.current,
          hidden: hiddenFieldsStr || undefined,
          onSubmit: () => {
            onComplete?.()
          },
          onReady: () => {
            console.log('Typeform ready')
          },
        })
      }
    }

    // Check if script is already loaded
    if (typeof window !== 'undefined' && (window as any).tf) {
      initTypeform()
    } else {
      // Wait for script to load
      const checkInterval = setInterval(() => {
        if (typeof window !== 'undefined' && (window as any).tf) {
          clearInterval(checkInterval)
          initTypeform()
        }
      }, 100)

      return () => clearInterval(checkInterval)
    }
  }, [formId, hiddenFields, onComplete])

  return (
    <div className="typeform-container">
      <div
        ref={containerRef}
        data-tf-live={formId}
        style={{ width: '100%', height: '500px' }}
        className="bg-whop-card rounded-xl"
      />
    </div>
  )
}

// Alternative: Popup Typeform
export function TypeformPopup({
  formId,
  buttonText = 'Open Form',
  onComplete,
  hiddenFields = {},
}: TypeformEmbedProps & { buttonText?: string }) {
  const handleOpen = () => {
    if (typeof window !== 'undefined' && (window as any).tf) {
      const tf = (window as any).tf

      const hiddenFieldsStr = Object.entries(hiddenFields)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join(',')

      tf.createPopup(formId, {
        hidden: hiddenFieldsStr || undefined,
        onSubmit: () => {
          onComplete?.()
        },
      }).open()
    }
  }

  return (
    <button
      onClick={handleOpen}
      className="glow-button bg-gradient-to-r from-whop-accent to-purple-600 text-white font-semibold py-3 px-6 rounded-xl"
    >
      {buttonText}
    </button>
  )
}
