"use client";

import { useState, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface StoryPage {
  pageNumber: number;
  heading: string;
  body: string;
  visualPrompt: string;
}

interface Story {
  title: string;
  moral: string;
  pages: StoryPage[];
}

interface FormState {
  childName: string;
  childAge: string;
  events: string;
  mood: string;
  storyLength: string;
  language: string;
}

// ─── Star field ───────────────────────────────────────────────────────────────

const STARS = Array.from({ length: 80 }, (_, i) => ({
  id: i,
  top: Math.abs(((i * 137.5) % 100)),
  left: Math.abs(((i * 97.3) % 100)),
  size: (i % 3) + 1,
  delay: (i % 5) * 0.7,
  duration: 2.5 + (i % 4) * 0.8,
}));

function StarField() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden>
      {STARS.map((s) => (
        <span
          key={s.id}
          className="star opacity-0"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Decorative planet ────────────────────────────────────────────────────────

function FloatingPlanet() {
  return (
    <div
      className="hidden md:block absolute right-8 top-20 w-24 h-24 rounded-full opacity-20 pointer-events-none"
      style={{
        background: "radial-gradient(circle at 35% 35%, #f5d97a, #8b6914 60%, #3b2506)",
        boxShadow: "0 0 40px rgba(245,217,122,0.15)",
        animation: "float 8s ease-in-out infinite",
      }}
      aria-hidden
    />
  );
}

// ─── Landing Hero ─────────────────────────────────────────────────────────────

function Hero() {
  return (
    <header className="relative text-center pt-16 pb-10 px-4">
      <FloatingPlanet />
      <div className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full border border-star-gold/25 bg-star-gold/5 text-star-gold/80 text-sm tracking-widest uppercase">
        <span>✦</span> Bedtime Stories <span>✦</span>
      </div>
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-star-pale leading-tight mb-4">
        Starry Day Stories
      </h1>
      <p className="text-lg sm:text-xl text-white/55 font-serif max-w-md mx-auto leading-relaxed">
        Turn your child&apos;s real day into a magical bedtime story.
      </p>
      <div className="mt-6 flex justify-center gap-2 text-star-gold/40 text-2xl" aria-hidden>
        <span>★</span>
        <span className="text-base self-center">·</span>
        <span className="text-base">✦</span>
        <span className="text-base self-center">·</span>
        <span>★</span>
      </div>
    </header>
  );
}

// ─── Mood selector ────────────────────────────────────────────────────────────

const MOODS = [
  { value: "happy", label: "Happy", emoji: "☀️" },
  { value: "brave", label: "Brave", emoji: "🦁" },
  { value: "curious", label: "Curious", emoji: "🔭" },
  { value: "difficult", label: "Difficult", emoji: "🌧️" },
  { value: "funny", label: "Funny", emoji: "🎭" },
  { value: "mixed", label: "Mixed", emoji: "🌈" },
];

function MoodPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {MOODS.map((m) => (
        <button
          key={m.value}
          type="button"
          onClick={() => onChange(m.value)}
          className={`rounded-xl py-3 flex flex-col items-center gap-1 border transition-all duration-200 text-sm font-serif
            ${
              value === m.value
                ? "border-star-gold/60 bg-star-gold/15 text-star-pale shadow-md shadow-star-gold/10"
                : "border-white/10 bg-white/4 text-white/50 hover:border-white/20 hover:bg-white/8 hover:text-white/70"
            }`}
        >
          <span className="text-xl">{m.emoji}</span>
          <span>{m.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Story Form ───────────────────────────────────────────────────────────────

const DEFAULT_FORM: FormState = {
  childName: "",
  childAge: "",
  events: "",
  mood: "happy",
  storyLength: "medium",
  language: "english",
};

function StoryForm({
  onStory,
}: {
  onStory: (story: Story) => void;
}) {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setLoading(true);
      try {
        const res = await fetch("/api/generate-story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Something went wrong. Please try again.");
          return;
        }
        onStory(data as Story);
      } catch {
        setError("Could not reach the server. Please check your connection.");
      } finally {
        setLoading(false);
      }
    },
    [form, onStory]
  );

  return (
    <section className="max-w-xl mx-auto px-4 pb-20">
      <div className="card-glass rounded-3xl p-6 sm:p-8 shadow-2xl">
        <h2 className="text-xl font-serif text-star-soft mb-1">
          Tell us about the day
        </h2>
        <p className="text-sm text-white/40 mb-6 font-serif">
          The more you share, the more magical the story.
        </p>

        {/* Privacy note */}
        <div className="mb-6 flex gap-2 rounded-xl bg-white/4 border border-white/8 px-4 py-3 text-xs text-white/40 font-serif leading-relaxed">
          <span className="shrink-0 mt-0.5">🔒</span>
          <span>
            Avoid entering private medical, school address, or other identifying
            details. Use a first name or nickname.
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Name + Age */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text" htmlFor="childName">
                Child&apos;s name
              </label>
              <input
                id="childName"
                className="input-field"
                type="text"
                placeholder="e.g. Lina"
                value={form.childName}
                onChange={set("childName")}
                required
                maxLength={40}
              />
            </div>
            <div>
              <label className="label-text" htmlFor="childAge">
                Age
              </label>
              <input
                id="childAge"
                className="input-field"
                type="number"
                placeholder="e.g. 5"
                value={form.childAge}
                onChange={set("childAge")}
                min={1}
                max={12}
              />
            </div>
          </div>

          {/* Events */}
          <div>
            <label className="label-text" htmlFor="events">
              What happened today?
            </label>
            <textarea
              id="events"
              className="input-field resize-none h-32"
              placeholder="She found a caterpillar in the garden, had a small argument with her friend but they made up, and helped make pancakes…"
              value={form.events}
              onChange={set("events")}
              required
              maxLength={1200}
            />
            <p className="text-right text-xs text-white/25 mt-1 font-serif">
              {form.events.length} / 1200
            </p>
          </div>

          {/* Mood */}
          <div>
            <label className="label-text">Mood of the day</label>
            <MoodPicker
              value={form.mood}
              onChange={(v) => setForm((f) => ({ ...f, mood: v }))}
            />
          </div>

          {/* Length + Language */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text" htmlFor="storyLength">
                Story length
              </label>
              <select
                id="storyLength"
                className="input-field"
                value={form.storyLength}
                onChange={set("storyLength")}
              >
                <option value="short">Short (4 pages)</option>
                <option value="medium">Medium (7 pages)</option>
                <option value="long">Long (10 pages)</option>
              </select>
            </div>
            <div>
              <label className="label-text" htmlFor="language">
                Language
              </label>
              <select
                id="language"
                className="input-field"
                value={form.language}
                onChange={set("language")}
              >
                <option value="english">English</option>
                <option value="arabic">Arabic</option>
                <option value="bilingual">Bilingual</option>
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-warm/10 border border-rose-warm/30 px-4 py-3 text-sm text-rose-soft font-serif"
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !form.childName.trim() || !form.events.trim()}
            className="btn-primary w-full text-base mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <SpinnerIcon />
                Weaving your story…
              </span>
            ) : (
              "✨ Generate Story"
            )}
          </button>
        </form>
      </div>
    </section>
  );
}

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

// ─── Carousel ─────────────────────────────────────────────────────────────────

function IllustrationIdea({ prompt }: { prompt: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-5 border-t border-white/8 pt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-xs text-white/35 hover:text-white/55 transition-colors font-serif"
      >
        <span
          className="transition-transform duration-200 inline-block"
          style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          ▶
        </span>
        Illustration idea
      </button>
      {open && (
        <p className="mt-2 text-xs text-white/30 font-serif leading-relaxed italic">
          {prompt}
        </p>
      )}
    </div>
  );
}

function Carousel({ story, onReset }: { story: Story; onReset: () => void }) {
  const [current, setCurrent] = useState(0);
  const total = story.pages.length;

  const prev = () => setCurrent((c) => Math.max(0, c - 1));
  const next = () => setCurrent((c) => Math.min(total - 1, c + 1));

  const page = story.pages[current];

  return (
    <section className="max-w-xl mx-auto px-4 pb-24">
      {/* Story header */}
      <div className="text-center mb-8 px-2">
        <div className="inline-flex items-center gap-2 text-star-gold/50 text-sm tracking-widest uppercase mb-3 font-serif">
          <span>✦</span> Your Story <span>✦</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-star-pale leading-snug">
          {story.title}
        </h2>
        <p className="mt-3 text-sm text-star-soft/60 font-serif italic max-w-sm mx-auto leading-relaxed">
          &ldquo;{story.moral}&rdquo;
        </p>
      </div>

      {/* Card */}
      <div className="card-glass rounded-3xl p-6 sm:p-8 shadow-2xl min-h-[340px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-5">
            <span className="text-xs text-star-gold/50 font-serif tracking-widest uppercase">
              Page {page.pageNumber} of {total}
            </span>
            <span className="text-star-gold/30 text-lg" aria-hidden>
              ✦
            </span>
          </div>
          <h3 className="text-xl font-serif font-semibold text-star-soft mb-4 leading-snug">
            {page.heading}
          </h3>
          <p className="text-white/75 font-serif leading-loose text-base sm:text-lg whitespace-pre-line">
            {page.body}
          </p>
        </div>
        <IllustrationIdea prompt={page.visualPrompt} />
      </div>

      {/* Controls */}
      <div className="mt-6 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={prev}
          disabled={current === 0}
          className="btn-nav"
          aria-label="Previous page"
        >
          ←
        </button>

        {/* Dots */}
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Story pages">
          {story.pages.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={`Page ${i + 1}`}
              onClick={() => setCurrent(i)}
              className={`rounded-full transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-star-gold/50
                ${
                  i === current
                    ? "w-5 h-2 bg-star-gold"
                    : "w-2 h-2 bg-white/20 hover:bg-white/40"
                }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          disabled={current === total - 1}
          className="btn-nav"
          aria-label="Next page"
        >
          →
        </button>
      </div>

      {/* Generate another */}
      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={onReset}
          className="text-sm text-white/35 hover:text-star-soft/70 font-serif underline underline-offset-4 transition-colors"
        >
          ← Create a new story
        </button>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="text-center py-8 text-xs text-white/20 font-serif tracking-wide">
      Made with wonder · Starry Day Stories
    </footer>
  );
}

// ─── Page root ────────────────────────────────────────────────────────────────

export default function Home() {
  const [story, setStory] = useState<Story | null>(null);

  return (
    <main className="relative min-h-screen">
      <StarField />

      {/* Night-sky gradient background */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse at 20% 10%, #141d57 0%, #080d2b 45%, #04071a 100%)",
        }}
        aria-hidden
      />

      <div className="relative z-10">
        <Hero />
        {story ? (
          <Carousel story={story} onReset={() => setStory(null)} />
        ) : (
          <StoryForm onStory={setStory} />
        )}
        <Footer />
      </div>
    </main>
  );
}
