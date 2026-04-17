"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/atoms/Button";
import { ResultCard } from "@/components/molecules/ResultCard";
import { useAuth } from "@/hooks/useAuth";
import { useDetection } from "@/hooks/useDetection";

export function DeepfakeUploader() {
  const { hydrated, isAuthorized } = useAuth();
  const [file, setFile] = useState(null);
  const { imageMutation } = useDetection();
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!hydrated || !isAuthorized) {
    return null;
  }

  return <div className="space-y-6"><div><p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Deepfake analysis</p><h1 className="display-font mt-3 text-4xl font-semibold">Upload an image for EfficientNet inference</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">Use a clear face image with one main subject, good lighting, and minimal heavy compression. Avoid screenshots of social posts or tiny thumbnails for best results.</p></div><div className="glass rounded-[2rem] p-6"><label className="flex min-h-[220px] cursor-pointer items-center justify-center rounded-[1.5rem] border border-dashed border-[var(--border)] bg-white/70 p-6 text-center text-[var(--muted)]"><input type="file" accept="image/*" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} /><span>{file ? file.name : "Drag an image here or click to browse"}</span></label>{previewUrl ? <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-3"><img src={previewUrl} alt={file?.name || "Selected preview"} className="max-h-[320px] w-full rounded-[1rem] object-contain" /><p className="mt-3 text-sm text-[var(--muted)]">Preview: {file?.name}</p></div> : null}<div className="mt-4 flex justify-end"><Button onClick={() => imageMutation.mutate(file)} disabled={!file || imageMutation.isPending}>{imageMutation.isPending ? "Analyzing..." : "Analyze image"}</Button></div></div><ResultCard result={imageMutation.data} /></div>;
}
