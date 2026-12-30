# Thread & Tone — AI Fashion Stylist

## Requirements
- Node.js 20.9 or newer
- Supabase project
- OpenAI API key

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Create a Supabase project at https://supabase.com.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. Copy the project URL and anon/public key into `.env.local`.
5. Add your OpenAI API key to `.env.local`. Never expose it with a `NEXT_PUBLIC_` prefix.
6. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production
Push this folder to its own GitHub repository, import it into Vercel, add the same environment variables in Project Settings → Environment Variables, then deploy.

## Important
- This is a production-oriented starter, not a substitute for security review and testing.
- Configure Supabase Auth email confirmation and password policies.
- Configure usage limits/rate limiting before public launch to control AI costs.
- The AI route authenticates the Supabase access token. Saved records are protected with Row Level Security.
