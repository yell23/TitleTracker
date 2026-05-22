import React, { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, Printer, QrCode } from 'lucide-react'

interface QRCodeDisplayProps {
  trackingNumber: string
  serviceTitle: string
}

export default function QRCodeDisplay({ trackingNumber, serviceTitle }: QRCodeDisplayProps) {
  const qrRef = useRef<HTMLDivElement>(null)
  const baseUrl = import.meta.env.VITE_APP_URL || window.location.origin
  const trackUrl = `${baseUrl}/track?id=${trackingNumber}`

  const handleDownload = () => {
    if (!qrRef.current) return
    
    const svg = qrRef.current.querySelector('svg')
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      canvas.width = img.width + 40 // Add some padding
      canvas.height = img.height + 40
      
      if (ctx) {
        ctx.fillStyle = 'white'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 20, 20)
      }

      const pngFile = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.download = `QR_${trackingNumber}.png`
      downloadLink.href = `${pngFile}`
      downloadLink.click()
    }
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
  }

  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=600,height=600')
    if (!printWindow) return

    const svg = qrRef.current?.querySelector('svg')
    const svgData = svg ? new XMLSerializer().serializeToString(svg) : ''

    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${trackingNumber}</title>
          <style>
            body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .container { text-align: center; border: 2px dashed #ccc; padding: 40px; border-radius: 16px; }
            h2 { margin: 0 0 10px 0; font-size: 18px; color: #333; }
            .tracking { font-family: monospace; font-size: 24px; font-weight: bold; margin-top: 20px; color: #000; letter-spacing: 2px; }
            svg { width: 256px; height: 256px; }
            .footer { margin-top: 20px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>${serviceTitle}</h2>
            ${svgData}
            <div class="tracking">${trackingNumber}</div>
            <div class="footer">Scan to track progress on TitleTrack</div>
          </div>
          <script>
            window.onload = () => { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden max-w-sm w-full mx-auto">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between bg-gray-50/50 dark:bg-[#1A1A1A]">
        <div className="flex items-center">
          <QrCode className="w-5 h-5 text-gray-400 mr-2" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Service QR Code</h3>
        </div>
      </div>
      
      <div className="p-8 flex flex-col items-center justify-center">
        <div 
          ref={qrRef} 
          className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6"
        >
          <QRCodeSVG 
            value={trackUrl}
            size={200}
            level="H"
            includeMargin={true}
            fgColor="#000000"
            bgColor="#ffffff"
            imageSettings={{
              src: '/vite.svg', // Fallback center logo, can be replaced with actual logo
              x: undefined,
              y: undefined,
              height: 24,
              width: 24,
              excavate: true,
            }}
          />
        </div>
        
        <div className="text-center w-full">
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 line-clamp-1">{serviceTitle}</h4>
          <p className="text-xl font-bold font-mono text-gray-900 dark:text-white tracking-widest bg-gray-100 dark:bg-[#1A1A1A] py-2 px-4 rounded-lg inline-block w-full">
            {trackingNumber}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px bg-gray-100 dark:bg-dark-border border-t border-gray-100 dark:border-dark-border">
        <button 
          onClick={handleDownload}
          className="flex items-center justify-center py-4 bg-white dark:bg-dark-surface hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 font-medium transition-colors"
        >
          <Download className="w-4 h-4 mr-2" /> Download
        </button>
        <button 
          onClick={handlePrint}
          className="flex items-center justify-center py-4 bg-white dark:bg-dark-surface hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 font-medium transition-colors"
        >
          <Printer className="w-4 h-4 mr-2" /> Print
        </button>
      </div>
    </div>
  )
}
