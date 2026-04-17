"use client";

import { useState } from "react";

import { Button } from "@/components/atoms/Button";
import { ResultCard } from "@/components/molecules/ResultCard";
import { useAuth } from "@/hooks/useAuth";
import { useDetection } from "@/hooks/useDetection";

export function FakeNewsAnalyzer() {
  const { hydrated, isAuthorized } = useAuth();
  const [text, setText] = useState("");
  const { textMutation } = useDetection();

  if (!hydrated || !isAuthorized) {
    return null;
  }

  return <div className="space-y-6"><div><p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Fake news analysis</p><h1 className="display-font mt-3 text-4xl font-semibold">Submit text for BERT inference</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">Best results come from full headlines or article excerpts with enough context. Example: <span className="font-medium">"Breaking: Government announces nationwide emergency after..."</span> plus the article body.</p></div><div className="glass rounded-[2rem] p-6"><textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste a headline or article body here..." className="min-h-[240px] w-full rounded-[1.5rem] border border-[var(--border)] bg-white/85 p-4 outline-none" /><div className="mt-4 flex justify-end"><Button onClick={() => textMutation.mutate({ text })} disabled={textMutation.isPending}>{textMutation.isPending ? "Analyzing..." : "Analyze text"}</Button></div></div><ResultCard result={textMutation.data} /></div>;
}
