"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/atoms/Badge";
import { formatDate } from "@/utils/formatDate";

export function DetectionTable({ rows, title, showFilters = false }) {
  const [filter, setFilter] = useState("ALL");
  const filteredRows = useMemo(() => filter === "ALL" ? rows : rows.filter((row) => row.type === filter || row.result === filter), [filter, rows]);

  return <div className="glass rounded-[2rem] p-6"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="display-font text-2xl font-semibold">{title}</h2>{showFilters ? <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-full border border-[var(--border)] bg-white/80 px-4 py-2 text-sm"><option value="ALL">All</option><option value="FAKE_NEWS">Fake News</option><option value="DEEPFAKE">Deepfake</option><option value="REAL">Real</option><option value="FAKE">Fake</option></select> : null}</div><div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="text-[var(--muted)]"><tr><th className="pb-3">Type</th><th className="pb-3">Result</th><th className="pb-3">Confidence</th><th className="pb-3">Created</th></tr></thead><tbody>{filteredRows.map((row) => <tr key={row.id} className="border-t border-[var(--border)]"><td className="py-4">{row.type}</td><td className="py-4"><Badge tone={row.result === "REAL" ? "success" : row.result === "FAKE" ? "danger" : "default"}>{row.result}</Badge></td><td className="py-4">{Math.round((row.confidenceScore || 0) * 100)}%</td><td className="py-4">{formatDate(row.createdAt)}</td></tr>)}</tbody></table></div></div>;
}
