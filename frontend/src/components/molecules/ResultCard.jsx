import { Badge } from "@/components/atoms/Badge";
import { ConfidenceMeter } from "./ConfidenceMeter";

export function ResultCard({ result }) {
  if (!result) return null;
  const tone = result.prediction === "REAL" ? "success" : result.prediction === "FAKE" ? "danger" : "default";
  return <div className="glass rounded-[1.75rem] p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Detection result</p><h3 className="display-font mt-3 text-3xl font-semibold">{result.prediction}</h3></div><Badge tone={tone}>{result.model}</Badge></div><div className="mt-6 grid gap-4 md:grid-cols-[140px_1fr] md:items-start"><ConfidenceMeter value={result.confidence} /><div className="space-y-3 text-sm text-[var(--muted)]"><p>Confidence: {(result.confidence * 100).toFixed(1)}%</p>{result.status ? <p>Status: {result.status}</p> : null}{result.imageUrl ? <p>Stored image: <a href={result.imageUrl} target="_blank" rel="noreferrer" className="font-medium text-[var(--secondary)] underline">Open image</a></p> : null}{result.imageFilename ? <p>Saved as: {result.imageFilename}</p> : null}{result.weightsPath ? <p>Weights path: {result.weightsPath}</p> : null}{result.imageUrl ? <img src={result.imageUrl} alt="Stored detection" className="max-h-[260px] w-full rounded-[1rem] border border-[var(--border)] object-contain" /> : null}{result.error ? <p className="text-[var(--danger)]">{result.error}</p> : null}</div></div></div>;
}
