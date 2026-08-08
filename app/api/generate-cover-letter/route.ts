import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { extractText, truncate, UnsupportedFileError } from './extractText'

// Constructed per-request rather than at module scope, so `next build` does not
// require OPENAI_API_KEY to be present.
function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const resume = formData.get('resume') as File
    const jobDescription = formData.get('jobDescription') as string
    const customPrompt = formData.get('customPrompt') as string
    const extraNotes = formData.get('extraNotes') as string
    const extraFile = formData.get('extraFile') as File
    const profileDataString = formData.get('profileData') as string

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: 'Resume and job description are required' },
        { status: 400 }
      )
    }

    // Read resume file content
    const resumeText = await extractText(resume)

    // Parse profile data if available
    let profileInfo = ''
    if (profileDataString) {
      try {
        const profile = JSON.parse(profileDataString)
        profileInfo = `\n\nCANDIDATE PROFILE:
Name: ${profile.firstName} ${profile.lastName}
Email: ${profile.email}
School: ${profile.school}
Year: ${profile.year}`
      } catch (e) {
        // Profile parsing failed, continue without it
      }
    }

    // Use custom prompt if provided, otherwise use default
    const systemPrompt = customPrompt || `You are a professional cover letter writer. Generate a compelling, personalized cover letter based on the candidate's information. 

IMPORTANT: 
- Only use the company name if mentioned in the job description
- Do NOT use placeholders like [Company Name], [Position], [Your Name], etc.
- Write naturally without brackets
- Be professional and concise (300-400 words)
- Highlight relevant skills matching the job requirements
- Include strong opening, relevant body paragraphs, and confident closing
- Demonstrate enthusiasm and fit for the role`

    // Get current date
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })

    // Add extra notes if provided
    let extraNotesSection = ''
    if (extraNotes) {
      extraNotesSection = `\n\nEXTRA NOTES/CONTEXT:
${truncate(extraNotes, 10_000)}`
    }

    // Add extra file content if provided
    if (extraFile) {
      const extraFileText = await extractText(extraFile)
      extraNotesSection += `\n\nEXTRA FILE CONTENT (${extraFile.name}):
${extraFileText}`
    }

    const userPrompt = `Based on the following information, please generate a personalized cover letter.

TODAY'S DATE: ${currentDate}

RESUME:
${resumeText}

JOB DESCRIPTION:
${truncate(jobDescription, 20_000)}${profileInfo}${extraNotesSection}

Generate a professional cover letter that highlights how the candidate's skills and experience align with this position. 

FORMATTING REQUIREMENTS:
- Start with today's date (${currentDate}) at the top
- Use the candidate's actual name and information from the profile if provided
- End with "Sincerely," followed by the candidate's full name on the next line
- IMPORTANT: Write the candidate's name at the end EXACTLY as it appears at the top of the letter
- Use consistent name formatting throughout (if it's "John Doe" at the top, it must be "John Doe" at the bottom)
- Do not use any placeholder text in brackets`

    // Call OpenAI API
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const coverLetter = completion.choices[0]?.message?.content

    if (!coverLetter) {
      throw new Error('Failed to generate cover letter')
    }

    return NextResponse.json({ coverLetter })
  } catch (error: any) {
    console.error('Error generating cover letter:', error)

    if (error instanceof UnsupportedFileError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    if (error?.status === 429) {
      return NextResponse.json(
        { error: 'The service is busy right now. Please try again in a moment.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate cover letter' },
      { status: 500 }
    )
  }
}
