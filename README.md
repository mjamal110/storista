# Starry Day Stories ✨

> Turn your child's real day into a magical bedtime story.

A Next.js app for parents: describe what happened in your child's day and receive a gentle, poetic, carousel-style children's story — thematically inspired by wonder, small journeys, starlight, and emotional growth.

---

## Features

- **Parent input form** — child name, age, day events, mood, length, and language (English / Arabic / Bilingual)
- **AI story generation** via OpenRouter (server-side only — API key never exposed to the browser)
- **Carousel reader** — one page at a time, dot navigation, previous/next, page counter
- **Illustration ideas** — collapsible visual prompt per page for future image generation
- **Privacy note** — reminds parents to avoid sensitive details
- **Mobile-first** responsive design with a premium night-sky aesthetic

---

## Quick Start

```bash
npm install
cp .env.local.example .env.local
# edit .env.local and add your OpenRouter key + model
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENROUTER_API_KEY` | Yes | Your OpenRouter API key — get one at https://openrouter.ai/keys |
| `OPENROUTER_MODEL` | No | Model ID (default: `anthropic/claude-haiku-4-5-20251001`) |

These variables are read **server-side only** in the API route. They are never sent to the browser.

---

## Tech Stack

- [Next.js 14](https://nextjs.org/) App Router
- TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [OpenRouter](https://openrouter.ai/) for LLM access

---

## Project Structure

```
app/
  layout.tsx              # Root layout + metadata
  page.tsx                # Landing, form, and carousel (client component)
  globals.css             # Tailwind + custom CSS variables
  api/
    generate-story/
      route.ts            # POST endpoint — calls OpenRouter, returns story JSON
.env.local.example        # Environment variable template
```

---

## Deploying

Works out of the box on [Vercel](https://vercel.com/). Set `OPENROUTER_API_KEY` and optionally `OPENROUTER_MODEL` in your project's environment variables.
