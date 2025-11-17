# DasCover Demo - Cover Letter Generator

Next.js application that generates cover letters using OpenAI GPT API.

## Features
- Resume file upload
- Job description input
- Cover letter generation via GPT API
- Simple and functional for Vercel deployment

## Progress
- [x] Create copilot-instructions.md
- [x] Scaffold Next.js project
- [x] Create main UI page
- [x] Create API endpoint
- [x] Add environment files
- [x] Test and verify

## Setup Instructions

1. Add your OpenAI API key to `.env` file:
   ```
   OPENAI_API_KEY=your_key_here
   ```

2. Run development server:
   ```
   npm run dev
   ```

3. Open http://localhost:3000 (or 3001 if 3000 is in use)

## Deploy to Vercel

1. Push to GitHub
2. Import project on Vercel
3. Add OPENAI_API_KEY environment variable
4. Deploy!
