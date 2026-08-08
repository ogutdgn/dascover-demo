/**
 * Extracts plain text from an uploaded file.
 *
 * Uploads are accepted as .pdf/.doc/.docx/.txt. Reading a PDF or DOCX with
 * File.text() yields raw binary, which balloons into hundreds of thousands of
 * junk tokens and blows past the model's context window, so each format gets a
 * real parser here.
 */

/** ~4 chars per token, so 40k chars ≈ 10k tokens per file. */
const MAX_CHARS = 40_000

export class UnsupportedFileError extends Error {}

function normalize(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function truncate(text: string, maxChars = MAX_CHARS): string {
  if (text.length <= maxChars) return text
  return text.slice(0, maxChars) + '\n\n[... truncated ...]'
}

export async function extractText(file: File): Promise<string> {
  const name = file.name.toLowerCase()
  const buffer = await file.arrayBuffer()

  let raw: string

  if (name.endsWith('.pdf')) {
    const { extractText: extractPdfText, getDocumentProxy } = await import('unpdf')
    const pdf = await getDocumentProxy(new Uint8Array(buffer))
    const { text } = await extractPdfText(pdf, { mergePages: true })
    raw = Array.isArray(text) ? text.join('\n\n') : text
  } else if (name.endsWith('.docx')) {
    const mammoth = (await import('mammoth')).default
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(buffer) })
    raw = value
  } else if (name.endsWith('.txt') || name.endsWith('.md')) {
    raw = new TextDecoder().decode(buffer)
  } else if (name.endsWith('.doc')) {
    // Legacy binary .doc has no pure-JS parser; refuse instead of sending junk.
    throw new UnsupportedFileError(
      'Legacy .doc files are not supported. Please upload a PDF, DOCX, or TXT file.'
    )
  } else {
    throw new UnsupportedFileError(
      `Unsupported file type: ${file.name}. Please upload a PDF, DOCX, or TXT file.`
    )
  }

  const text = normalize(raw)

  if (!text) {
    throw new UnsupportedFileError(
      `Could not read any text from ${file.name}. If it is a scanned document, please upload a text-based version.`
    )
  }

  return truncate(text)
}
