# DasCover - AI Cover Letter Generator

A simple Next.js application that generates personalized cover letters using OpenAI's GPT API.

## Features

- 📄 Upload your resume (PDF, DOC, DOCX, or TXT)
- 📝 Paste job description
- 🤖 AI-powered cover letter generation
- 🎨 Clean, modern UI with Tailwind CSS
- ⚡ Fast and responsive

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment on Vercel

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Import your repository on [Vercel](https://vercel.com)
3. Add your environment variable:
   - Go to Project Settings → Environment Variables
   - Add `OPENAI_API_KEY` with your OpenAI API key
4. Deploy!

## How It Works

1. User uploads their resume
2. User pastes the job description
3. Both are sent to the GPT API with a specialized prompt
4. GPT generates a personalized cover letter matching the job requirements with the candidate's skills
5. The cover letter is displayed for the user to copy and use

## Technologies

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **OpenAI API** - AI text generation

## License

MIT
