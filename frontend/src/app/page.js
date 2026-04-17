"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, CheckCircle2, Eye, ImageUpscale, Newspaper, ShieldCheck, Sparkles, Workflow } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import { Navbar } from "@/components/organisms/Navbar";
import { useAuthStore } from "@/store/authStore";

const features = [
  { title: "BERT fake news screening", description: "Run article and headline analysis through a dedicated NLP service.", icon: Newspaper },
  { title: "EfficientNet deepfake checks", description: "Upload imagery for image-based authenticity scoring.", icon: ImageUpscale },
  { title: "Role-based operations", description: "Separate user and admin experiences with auditable history.", icon: ShieldCheck },
  { title: "Three-tier deployment", description: "Next.js, Express/Prisma, and FastAPI designed for production boundaries.", icon: BrainCircuit },
];

const workflow = [
  { title: "Ingest", description: "Paste suspicious text or upload an image in seconds.", icon: Sparkles },
  { title: "Analyze", description: "Dedicated models score misinformation and synthetic media risk.", icon: Eye },
  { title: "Act", description: "Track history, review confidence, and manage decisions in one place.", icon: Workflow },
];

const highlights = [
  "Real-time inference orchestration",
  "Secure user and admin workspaces",
  "Searchable detection history",
  "Cloud-ready media handling",
];

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const appHref = user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <div className="app-shell">
      <Navbar />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-6 pb-20 pt-10 md:px-10">
        <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="space-y-8">
            <span className="glass inline-flex rounded-full px-4 py-2 text-sm font-medium text-[var(--secondary)]">Production-ready intelligence for misinformation defense</span>
            <div className="space-y-5">
              <h1 className="display-font max-w-4xl text-5xl font-semibold leading-tight md:text-7xl">Trust signals for text, images, and the teams who have to make the call.</h1>
              <p className="max-w-2xl text-lg leading-8 text-[var(--muted)] md:text-xl">Sentinel AI combines a dedicated ML inference service, secure API layer, and a polished operations dashboard for moderators, analysts, and newsroom workflows.</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg"><Link href={hydrated && user ? appHref : "/signup"}>{hydrated && user ? "Continue Workspace" : "Get Started"} <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button asChild variant="secondary" size="lg"><Link href="/dashboard/fake-news">Explore Analyzer</Link></Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-3xl bg-white/55 px-4 py-3">
                  <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
                  <span className="text-sm font-medium text-[var(--foreground)]">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15 }} className="glass relative overflow-hidden rounded-[2rem] p-6">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--accent)]/35 blur-3xl" />
            <div className="absolute -bottom-12 left-10 h-40 w-40 rounded-full bg-[var(--primary)]/20 blur-3xl" />
            <div className="relative rounded-[1.5rem] border border-white/50 bg-[linear-gradient(135deg,rgba(31,78,95,0.97),rgba(198,93,46,0.88))] p-6 text-white">
              <div className="mb-8 flex items-center justify-between"><span className="text-sm uppercase tracking-[0.3em] text-white/70">Live Signals</span><span className="rounded-full bg-white/10 px-3 py-1 text-sm">Operational</span></div>
              <div className="grid gap-4">
                {[["ML service health", "Healthy"], ["Average detection confidence", "96.2%"], ["Protected routes", "Hydration-safe"], ["Storage mode", "Cloudinary ready"]].map(([label, value]) => (
                  <div key={label} className="rounded-3xl bg-white/10 p-4">
                    <p className="text-sm text-white/70">{label}</p>
                    <p className="mt-2 text-3xl font-semibold">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="glass rounded-[2rem] p-8">
            <p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Why it works</p>
            <h2 className="display-font mt-4 text-4xl font-semibold">A single interface for detection and response.</h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">The platform separates presentation, orchestration, and model inference so teams can scale detection workflows without dragging ML concerns into the frontend or business logic into the model service.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {workflow.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.article key={item.title} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: index * 0.08 }} className="glass rounded-[1.75rem] p-6">
                  <div className="mb-4 inline-flex rounded-2xl bg-[var(--primary)]/10 p-3 text-[var(--primary)]"><Icon className="h-6 w-6" /></div>
                  <p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">0{index + 1}</p>
                  <h3 className="display-font mt-3 text-2xl font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{item.description}</p>
                </motion.article>
              );
            })}
          </div>
        </section>
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: index * 0.08 }} className="glass rounded-[1.75rem] p-6">
                <div className="mb-5 inline-flex rounded-2xl bg-[var(--secondary)]/10 p-3 text-[var(--secondary)]"><Icon className="h-6 w-6" /></div>
                <h2 className="display-font text-2xl font-semibold">{feature.title}</h2>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{feature.description}</p>
              </motion.article>
            );
          })}
        </section>
        <section className="glass rounded-[2rem] p-8 md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Ready for the next step</p>
              <h2 className="display-font mt-4 text-4xl font-semibold md:text-5xl">Move from prototype detection to an operator-ready product.</h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">Sign in to continue scanning, review detection history, and manage accounts without losing your session on refresh.</p>
            </div>
            <div className="flex flex-wrap gap-4 lg:justify-end">
              <Button asChild size="lg"><Link href={hydrated && user ? appHref : "/login"}>{hydrated && user ? "Open Workspace" : "Sign In"}</Link></Button>
              <Button asChild variant="secondary" size="lg"><Link href="/signup">Create Account</Link></Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
