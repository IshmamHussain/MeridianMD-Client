'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Calendar,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  Stethoscope,
} from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';
import type { TriageResponse } from '@/lib/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  triage?: TriageResponse;
}

const STARTER_PROMPTS = [
  'I have been getting throbbing right-sided migraines with screen glare twice a week.',
  'Occasional chest tightness and fast heartbeat after climbing stairs.',
  'My 4-year-old has had a dry cough and mild fever for two days.',
  'Dry itchy rash patches appearing on my forearms this winter.',
  'Lower back stiffness and knee soreness after running.',
];

function urgencyBadge(urgency: 'Routine' | 'Prompt' | 'Emergency') {
  if (urgency === 'Emergency') {
    return 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800';
  }
  if (urgency === 'Prompt') {
    return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800';
  }
  return 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800';
}

function AiAssistantInner() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am the MeridianMD AI Health Assistant. Describe your symptoms, duration, or healthcare question—I will guide you toward the right medical department and match you with verified MeridianMD Specialists.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const autoSentRef = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: clean };
    const nextHistory = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await apiFetch<TriageResponse & { success: boolean }>('/api/ai/triage', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({
          message: clean,
          history: nextHistory.slice(-8),
        }),
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        triage: res,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI Health Assistant is temporarily unavailable.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (initialQuery && !autoSentRef.current) {
      autoSentRef.current = true;
      sendMessage(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const latestTriage =
    [...messages].reverse().find((m) => m.triage && m.triage.recommendedSpecialists.length > 0)?.triage || null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
            MeridianMD AI Health Assistant
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)]">
            Describe your symptoms to receive preliminary triage guidance, recommended clinical departments, and live matched specialists on MeridianMD.
          </p>
        </div>
        <Link
          href="/specialists"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-pine)] hover:underline"
        >
          Browse full doctor directory <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Prominent Mandatory Safety Disclaimer */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
        <p>
          <strong>Clinical Safety Notice:</strong> MeridianMD AI Health Assistant offers preliminary informational triage and department guidance only. It does <strong>not</strong> replace a licensed physician’s diagnosis or emergency medical treatment. For severe chest pain, breathing distress, stroke signs, or urgent trauma, call 999 or go to the nearest emergency department immediately.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Chat Interface */}
        <section className="cs-surface flex h-[620px] flex-col overflow-hidden rounded-3xl lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-pine-soft)] text-[var(--color-pine)]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-[var(--color-ink)]">Symptom Triage Conversation</h2>
                <p className="text-[11px] text-[var(--color-muted)]">Powered by Gemini AI + Live MeridianMD Specialist Catalog</p>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[var(--color-pine)] text-[#fcfbf8] dark:bg-[#8ed462] dark:text-[#071917]'
                      : 'border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
                  }`}
                >
                  {msg.triage && (msg.triage.urgency || msg.triage.recommendedDepartments.length > 0) && (
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      {msg.triage.urgency && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${urgencyBadge(
                            msg.triage.urgency
                          )}`}
                        >
                          {msg.triage.urgency === 'Emergency' && <AlertTriangle className="h-3 w-3" />}
                          Triage Level: {msg.triage.urgency}
                        </span>
                      )}
                      {msg.triage.recommendedDepartments.map((dept) => (
                        <span
                          key={dept}
                          className="rounded-full bg-[var(--color-pine-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-pine)]"
                        >
                          {dept}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="whitespace-pre-line">{msg.content}</p>

                  {msg.triage && msg.triage.careTips.length > 0 && (
                    <div className="mt-3 border-t border-[var(--color-border)] pt-2.5">
                      <p className="text-xs font-bold text-[var(--color-ink)]">Helpful Next Steps:</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[var(--color-muted)]">
                        {msg.triage.careTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.triage && msg.triage.followUpQuestions.length > 0 && (
                    <div className="mt-3 border-t border-[var(--color-border)] pt-2.5">
                      <p className="text-xs font-bold text-[var(--color-ink)]">Suggested replies:</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.triage.followUpQuestions.map((q, i) => (
                          <button
                            key={i}
                            type="button"
                            disabled={sending}
                            onClick={() => sendMessage(q)}
                            className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] px-3 py-1 text-left text-[11px] font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-land)] hover:bg-[var(--color-pine-soft)] disabled:opacity-50"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div
                  className="inline-flex items-center gap-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-3 text-xs font-medium text-[var(--color-muted)]"
                  aria-live="polite"
                >
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#68b96a] [animation-delay:-0.25s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#f5e211] [animation-delay:-0.12s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#ff705d]" />
                  </span>
                  <span>MeridianMD AI is thinking</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms (e.g., recurring headache, fever, knee pain)..."
                className="cs-input flex-1 rounded-xl px-4 py-2.5 text-sm"
                disabled={sending}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="cs-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </div>
          </form>
        </section>

        {/* Right Live Recommended Specialists Panel */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="cs-surface rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
              {latestTriage ? 'Matched MeridianMD Specialists' : 'Common Symptom Starters'}
            </h2>
            {!latestTriage ? (
              <div className="mt-4 space-y-2.5">
                <p className="text-xs text-[var(--color-muted)]">
                  Tap any example below to see live AI triage and real matching specialists:
                </p>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="block w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3 text-left text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-pine)] hover:bg-[var(--color-pine-soft)]/50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                <p className="text-xs text-[var(--color-muted)]">
                  Recommended Department(s):{' '}
                  <strong className="text-[var(--color-ink)]">{latestTriage.recommendedDepartments.join(', ')}</strong>
                </p>
                {latestTriage.recommendedSpecialists.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)]/60 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={doc.image}
                        alt={doc.name}
                        className="h-14 w-14 shrink-0 rounded-xl border border-[var(--color-border)] object-cover object-top"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <h3 className="truncate font-display text-sm font-bold text-[var(--color-ink)]">
                            {doc.name}
                          </h3>
                          <BadgeCheck className="h-4 w-4 shrink-0 text-[var(--color-pine)]" />
                        </div>
                        <p className="truncate text-xs font-semibold text-[var(--color-copper)]">{doc.department}</p>
                        <p className="truncate text-[11px] text-[var(--color-muted)]">
                          {doc.clinicName} • {doc.city}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--color-ink)]">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                            {doc.averageRating}
                          </span>
                          <span className="tabular-mono font-bold text-[var(--color-pine)]">
                            ৳{doc.consultationFee.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-muted)]">
                        <Calendar className="h-3 w-3 text-[var(--color-copper)]" />
                        {doc.nextAvailableSlot
                          ? `${doc.nextAvailableSlot.date} ${doc.nextAvailableSlot.startTime}`
                          : 'Slots open'}
                      </span>
                      <Link
                        href={`/specialists/${doc.id}`}
                        className="cs-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        Book Slot <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cs-surface rounded-3xl p-5">
            <div className="flex items-start gap-3">
              <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-pine)]" />
              <div>
                <h3 className="font-display text-sm font-bold text-[var(--color-ink)]">Prefer Direct Specialist Search?</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                  Compare all verified physicians by consultation fee, city, and live slot availability.
                </p>
                <Link
                  href="/specialists"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-pine)] hover:underline"
                >
                  Open Specialist Catalog <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function AiAssistantPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[var(--color-muted)]">Loading AI Assistant...</div>}>
        <AiAssistantInner />
      </Suspense>
      <Footer />
    </div>
  );
}
