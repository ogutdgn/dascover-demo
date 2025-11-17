'use client'

import { useState, useEffect } from 'react'
import { FileText, Download, Eye, Trash2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import { toast } from 'react-toastify'
import jsPDF from 'jspdf'

interface CoverLetter {
  id: number
  content: string
  companyName: string
  firstName: string
  lastName: string
  createdAt: string
}

export default function MyCoverLettersPage() {
  const [coverLetters, setCoverLetters] = useState<CoverLetter[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  useEffect(() => {
    loadCoverLetters()
  }, [])

  const loadCoverLetters = () => {
    const stored = localStorage.getItem('coverLetters')
    if (stored) {
      setCoverLetters(JSON.parse(stored))
    }
  }

  const handleSelectToggle = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedIds.length === coverLetters.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(coverLetters.map(cl => cl.id))
    }
  }

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return
    
    const updated = coverLetters.filter(cl => !selectedIds.includes(cl.id))
    localStorage.setItem('coverLetters', JSON.stringify(updated))
    setCoverLetters(updated)
    setSelectedIds([])
    toast.success('Cleared selected cover letters', {
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    })
  }

  const handleDownload = (letter: CoverLetter) => {
    const firstName = letter.firstName || ''
    const lastName = letter.lastName || ''
    const companyName = letter.companyName || 'Company'
    
    let filename = ''
    if (firstName && lastName) {
      filename = `${firstName}-${lastName}-${companyName}-coverletter.pdf`
    } else {
      filename = `${companyName}-coverletter.pdf`
    }
    
    try {
      // Create new PDF document
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      })
      
      // PDF settings
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      const margin = 20
      const maxLineWidth = pageWidth - (margin * 2)
      const fontSize = 11
      const lineHeight = fontSize * 0.5 // Line height in mm
      
      doc.setFontSize(fontSize)
      
      // Split text into paragraphs first (preserve formatting)
      const paragraphs = letter.content.split('\n')
      
      let yPosition = margin
      
      paragraphs.forEach((paragraph) => {
        if (paragraph.trim() === '') {
          // Empty line - add space
          yPosition += lineHeight
          return
        }
        
        // Split long paragraphs into lines that fit the page width
        const lines = doc.splitTextToSize(paragraph, maxLineWidth)
        
        lines.forEach((line: string) => {
          // Check if we need a new page
          if (yPosition + lineHeight > pageHeight - margin) {
            doc.addPage()
            yPosition = margin
          }
          
          // Use encoding that supports special characters
          doc.text(line, margin, yPosition, { 
            maxWidth: maxLineWidth,
            align: 'left'
          })
          yPosition += lineHeight
        })
        
        // Add small space after each paragraph
        yPosition += lineHeight * 0.3
      })
      
      // Download the PDF
      doc.save(filename)
      
      toast.success('PDF downloaded successfully!', {
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      })
    } catch (error) {
      toast.error('Failed to generate PDF', {
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      })
      console.error('PDF generation error:', error)
    }
  }

  const handlePreview = (letter: CoverLetter) => {
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Cover Letter Preview</title>
            <style>
              @page { margin: 2cm; }
              body { 
                font-family: Arial, sans-serif;
                font-size: 11pt;
                line-height: 1.6;
                color: black;
                white-space: pre-wrap;
                margin: 0;
                padding: 20px;
                max-width: 800px;
              }
            </style>
          </head>
          <body>${letter.content}</body>
        </html>
      `)
      printWindow.document.close()
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors overflow-hidden">
      <Navbar />
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              My Cover Letters
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and manage your previously generated cover letters
            </p>
          </div>

          {coverLetters.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <button
                onClick={handleSelectAll}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                {selectedIds.length === coverLetters.length ? 'Deselect All' : 'Select All'}
              </button>
              
              {selectedIds.length > 0 && (
                <button
                  onClick={handleDeleteSelected}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                >
                  <Trash2 size={16} />
                  Delete Selected ({selectedIds.length})
                </button>
              )}
            </div>
          )}

          {/* Cover Letters List */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {coverLetters.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="p-6 bg-gray-100 dark:bg-gray-900 rounded-full mb-4">
                  <FileText size={48} className="text-gray-300 dark:text-gray-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-600 dark:text-gray-400">
                  No Cover Letters Yet
                </h3>
                <p className="text-center max-w-sm text-gray-500 dark:text-gray-500">
                  You haven't generated any cover letters yet. Create your first one to get started!
                </p>
              </div>
            ) : (
              <div className="max-h-[calc(100vh-300px)] overflow-y-auto">
                {coverLetters.map((letter) => (
                  <div
                    key={letter.id}
                    className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="p-4 flex items-start gap-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(letter.id)}
                        onChange={() => handleSelectToggle(letter.id)}
                        className="mt-1 w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {letter.companyName}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(letter.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => handlePreview(letter)}
                              className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                              title="Preview"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleDownload(letter)}
                              className="p-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                              title="Download"
                            >
                              <Download size={18} />
                            </button>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {letter.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
