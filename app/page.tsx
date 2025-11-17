'use client'

import { useState, useEffect } from 'react'
import { Upload, FileText, Sparkles, Copy, Check, Settings, RotateCcw, ChevronDown, ChevronUp, Loader2, Download, Paperclip, X, Building2, Briefcase } from 'lucide-react'
import Navbar from './components/Navbar'
import { toast } from 'react-toastify'
import jsPDF from 'jspdf'

const DEFAULT_PROMPT = `You are a professional cover letter writer. Generate a compelling, personalized cover letter based on the candidate's information. 

IMPORTANT: 
- Start the letter with today's date at the top
- Only use the company name if mentioned in the job description
- Do NOT use placeholders like [Company Name], [Position], [Your Name], etc.
- Write naturally without brackets
- Be professional and concise (300-400 words)
- Highlight relevant skills matching the job requirements
- Include strong opening, relevant body paragraphs, and confident closing
- Demonstrate enthusiasm and fit for the role
- Use the candidate's actual name from their profile if provided
- End with "Sincerely," followed by the candidate's full name
- CRITICAL: Write the name at the END exactly as it appears at the TOP of the letter (same spelling, same format)`

export default function Home() {
  const [resume, setResume] = useState<File | null>(null)
  const [companyName, setCompanyName] = useState('')
  const [positionTitle, setPositionTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [extraNotes, setExtraNotes] = useState('')
  const [extraFile, setExtraFile] = useState<File | null>(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customPrompt, setCustomPrompt] = useState(DEFAULT_PROMPT)
  const [originalPrompt, setOriginalPrompt] = useState(DEFAULT_PROMPT)
  const [showPrompt, setShowPrompt] = useState(false)
  const [copied, setCopied] = useState(false)
  const [promptHasChanges, setPromptHasChanges] = useState(false)

  // Load saved data from sessionStorage on mount
  useEffect(() => {
    const savedPrompt = localStorage.getItem('coverLetterPrompt')
    if (savedPrompt) {
      setCustomPrompt(savedPrompt)
      setOriginalPrompt(savedPrompt)
    }

    // Restore session data
    const sessionData = sessionStorage.getItem('coverLetterFormData')
    if (sessionData) {
      try {
        const data = JSON.parse(sessionData)
        setCompanyName(data.companyName || '')
        setPositionTitle(data.positionTitle || '')
        setJobDescription(data.jobDescription || '')
        setExtraNotes(data.extraNotes || '')
        setCoverLetter(data.coverLetter || '')
        setLoading(data.loading || false)
      } catch (e) {
        console.error('Failed to restore session data:', e)
      }
    }

    // Restore resume file
    const resumeData = sessionStorage.getItem('resumeFile')
    if (resumeData) {
      try {
        const fileData = JSON.parse(resumeData)
        // Convert base64 back to File
        fetch(fileData.content)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], fileData.name, { type: fileData.type })
            setResume(file)
          })
      } catch (e) {
        console.error('Failed to restore resume file:', e)
      }
    }

    // Restore extra file
    const extraFileData = sessionStorage.getItem('extraFile')
    if (extraFileData) {
      try {
        const fileData = JSON.parse(extraFileData)
        // Convert base64 back to File
        fetch(fileData.content)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], fileData.name, { type: fileData.type })
            setExtraFile(file)
          })
      } catch (e) {
        console.error('Failed to restore extra file:', e)
      }
    }
  }, [])

  // Save form data to sessionStorage whenever it changes
  useEffect(() => {
    const formData = {
      companyName,
      positionTitle,
      jobDescription,
      extraNotes,
      coverLetter,
      loading
    }
    sessionStorage.setItem('coverLetterFormData', JSON.stringify(formData))
  }, [companyName, positionTitle, jobDescription, extraNotes, coverLetter, loading])

  // Track prompt changes
  useEffect(() => {
    setPromptHasChanges(customPrompt !== originalPrompt)
  }, [customPrompt, originalPrompt])

  // Save prompt to localStorage when it changes
  const handlePromptSave = () => {
    localStorage.setItem('coverLetterPrompt', customPrompt)
    setOriginalPrompt(customPrompt)
    setPromptHasChanges(false)
    toast.success('Prompt saved successfully!', {
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    })
  }

  const handlePromptReset = () => {
    setCustomPrompt(DEFAULT_PROMPT)
    setOriginalPrompt(DEFAULT_PROMPT)
    localStorage.setItem('coverLetterPrompt', DEFAULT_PROMPT)
    setPromptHasChanges(false)
    toast.info('Prompt reset to default!', {
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    })
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setResume(file)
      setError('')
      
      // Save file to sessionStorage
      const reader = new FileReader()
      reader.onload = (event) => {
        const fileData = {
          name: file.name,
          type: file.type,
          content: event.target?.result as string
        }
        sessionStorage.setItem('resumeFile', JSON.stringify(fileData))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveResume = () => {
    setResume(null)
    sessionStorage.removeItem('resumeFile')
  }

  const handleExtraFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setExtraFile(file)
      
      // Save file to sessionStorage
      const reader = new FileReader()
      reader.onload = (event) => {
        const fileData = {
          name: file.name,
          type: file.type,
          content: event.target?.result as string
        }
        sessionStorage.setItem('extraFile', JSON.stringify(fileData))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveExtraFile = () => {
    setExtraFile(null)
    sessionStorage.removeItem('extraFile')
  }

  // Extract company name from job description
  const extractCompanyName = (text: string): string => {
    const companyMatch = text.match(/(?:at|@|for)\s+([A-Z][A-Za-z\s&.]+?)(?:\s|,|\.|\n|$)/i)
    return companyMatch ? companyMatch[1].trim() : 'Company'
  }

  const saveCoverLetterToHistory = (coverLetterText: string, companyName: string) => {
    const profileData = localStorage.getItem('userProfile')
    const profile = profileData ? JSON.parse(profileData) : null
    
    const coverLetterEntry = {
      id: Date.now(),
      content: coverLetterText,
      companyName: companyName,
      firstName: profile?.firstName || '',
      lastName: profile?.lastName || '',
      createdAt: new Date().toISOString(),
    }

    const existingLetters = localStorage.getItem('coverLetters')
    const letters = existingLetters ? JSON.parse(existingLetters) : []
    letters.unshift(coverLetterEntry)
    localStorage.setItem('coverLetters', JSON.stringify(letters))
  }

  const handleDownloadPDF = () => {
    const profileData = localStorage.getItem('userProfile')
    const profile = profileData ? JSON.parse(profileData) : null
    
    const firstName = profile?.firstName || ''
    const lastName = profile?.lastName || ''
    const pdfCompanyName = companyName || 'Company'
    
    let filename = ''
    if (firstName && lastName) {
      filename = `${firstName}-${lastName}-${pdfCompanyName}-coverletter.pdf`
    } else {
      filename = `${pdfCompanyName}-coverletter.pdf`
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
      const paragraphs = coverLetter.split('\n')
      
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

  const handleGenerate = async () => {
    if (!resume) {
      setError('Please upload your resume')
      return
    }
    if (!companyName.trim()) {
      setError('Please provide company name')
      return
    }
    if (!positionTitle.trim()) {
      setError('Please provide position title')
      return
    }
    if (!jobDescription.trim()) {
      setError('Please provide job description')
      return
    }

    setLoading(true)
    setError('')
    setCoverLetter('')

    try {
      // Get profile data
      const profileData = localStorage.getItem('userProfile')
      const profile = profileData ? JSON.parse(profileData) : null

      const formData = new FormData()
      formData.append('resume', resume)
      formData.append('jobDescription', jobDescription)
      formData.append('customPrompt', customPrompt)
      
      if (extraNotes.trim()) {
        formData.append('extraNotes', extraNotes)
      }

      if (extraFile) {
        formData.append('extraFile', extraFile)
      }
      
      if (profile) {
        formData.append('profileData', JSON.stringify(profile))
      }

      const response = await fetch('/api/generate-cover-letter', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate cover letter')
      }

      setCoverLetter(data.coverLetter)
      
      // Save to history
      saveCoverLetterToHistory(data.coverLetter, companyName)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(coverLetter)
    setCopied(true)
    toast.success('Copied to clipboard!', {
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    })
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors overflow-hidden">
      <Navbar />
      
      {/* Split Screen Layout */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Left Panel - Input/Editing */}
        <div className="w-full lg:w-1/2 h-1/2 lg:h-full bg-white dark:bg-gray-800 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-4">
            <div className="max-w-2xl mx-auto">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Create Cover Letter
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Upload your resume and job description to generate a personalized cover letter
                </p>
              </div>

              <div className="space-y-6">
              {/* Resume Upload */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <Upload size={18} />
                  Upload Resume
                </label>
                {resume ? (
                  <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg">
                    <FileText size={20} className="text-green-600 dark:text-green-400 flex-shrink-0" />
                    <span className="flex-1 text-sm font-medium text-green-700 dark:text-green-300 truncate">
                      {resume.name}
                    </span>
                    <button
                      onClick={handleRemoveResume}
                      className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                      title="Remove file"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 6L6 18M6 6l12 12"/>
                      </svg>
                    </button>
                    <label className="cursor-pointer px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                      Change File
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.txt"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-gray-600 dark:text-gray-400 file:mr-4 file:py-3 file:px-6 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 file:cursor-pointer cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700 transition-colors"
                    />
                  </div>
                )}
              </div>

              {/* Company Name */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <Building2 size={18} />
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter company name..."
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors"
                />
              </div>

              {/* Position Title */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <Briefcase size={18} />
                  Position Title
                </label>
                <input
                  type="text"
                  value={positionTitle}
                  onChange={(e) => setPositionTitle(e.target.value)}
                  placeholder="Enter position title..."
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors"
                />
              </div>

              {/* Job Description */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <FileText size={18} />
                  Job Description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here..."
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors resize-none"
                />
              </div>

              {/* Extra Notes (Optional) */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <FileText size={18} />
                  Extra Notes <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  value={extraNotes}
                  onChange={(e) => setExtraNotes(e.target.value)}
                  placeholder="Add any additional context or specific points you want the AI to consider..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors resize-none"
                />
                
                {/* Extra File Upload */}
                <div className="mt-3">
                  {extraFile ? (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <Paperclip size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      <span className="flex-1 text-sm font-medium text-blue-700 dark:text-blue-300 truncate">
                        {extraFile.name}
                      </span>
                      <button
                        onClick={handleRemoveExtraFile}
                        className="p-1 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                        title="Remove file"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer text-sm font-medium border border-gray-300 dark:border-gray-600">
                      <Paperclip size={16} />
                      Attach Extra File (PDF/Word)
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleExtraFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Custom Prompt Section */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowPrompt(!showPrompt)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <Settings size={18} />
                    AI Prompt Settings
                  </div>
                  {showPrompt ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
                </button>
                
                {showPrompt && (
                  <div className="p-4 space-y-3 bg-white dark:bg-gray-800">
                    <textarea
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="Customize the AI prompt..."
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm transition-colors resize-none"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handlePromptSave}
                        disabled={!promptHasChanges}
                        className="flex-1 px-4 py-2 bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:hover:bg-gray-400 transition-colors"
                      >
                        Save Prompt
                      </button>
                      <button
                        onClick={handlePromptReset}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-600 dark:bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
                      >
                        <RotateCcw size={16} />
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}
              </div>
            </div>
          </div>

          {/* Sticky Generate Button at Bottom */}
          <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-6 lg:p-8">
            <div className="max-w-2xl mx-auto space-y-3">
              <button
                onClick={handleGenerate}
                disabled={loading || !resume || !companyName.trim() || !positionTitle.trim() || !jobDescription.trim() || !customPrompt.trim()}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-4 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:hover:shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Generating... Waiting for AI response</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generate Cover Letter
                  </>
                )}
              </button>
              {(!resume || !companyName.trim() || !positionTitle.trim() || !jobDescription.trim() || !customPrompt.trim()) && !loading && (
                <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                  {!resume ? 'Please upload your resume' : !companyName.trim() ? 'Please enter company name' : !positionTitle.trim() ? 'Please enter position title' : !jobDescription.trim() ? 'Please add job description' : 'Please configure AI prompt'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Output */}
        <div className="w-full lg:w-1/2 h-1/2 lg:h-full overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="p-4 sm:p-6 lg:p-8 h-full">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                <Loader2 className="animate-spin mb-4 text-indigo-600 dark:text-indigo-400" size={48} />
                <p className="text-lg font-medium">Generating your cover letter...</p>
                <p className="text-sm mt-2">This may take a few moments</p>
              </div>
            ) : coverLetter ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Your Cover Letter
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors text-sm font-medium"
                    >
                      {copied ? (
                        <>
                          <Check size={16} />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={16} />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDownloadPDF}
                      className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors text-sm font-medium"
                    >
                      <Download size={16} />
                      Download PDF
                    </button>
                  </div>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <pre className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 font-sans text-sm leading-relaxed">
                    {coverLetter}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
                <div className="p-6 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                  <FileText size={48} className="text-gray-300 dark:text-gray-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-600 dark:text-gray-400">
                  No Cover Letter Yet
                </h3>
                <p className="text-center max-w-sm text-gray-500 dark:text-gray-500">
                  Upload your resume and job description, then click generate to create your personalized cover letter
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
