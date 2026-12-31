"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Resume = {
  id: string;
  title: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  summary: string | null;
  skills: string[] | null;
  education: unknown;
  experience: unknown;
  projects: unknown;
  certifications: unknown;
};

type CoverLetterResult = {
  subject_line: string;
  cover_letter: string;
  word_count: number;
  tone_used: string;
  key_points_highlighted: string[];
};

type Tone = "professional" | "enthusiastic" | "concise" | "creative";

const TONES: { id: Tone; label: string; description: string; emoji: string }[] = [
  { id: "professional", label: "Professional", description: "Formal, confident, clear", emoji: "💼" },
  { id: "enthusiastic", label: "Enthusiastic", description: "Warm, genuine excitement", emoji: "🌟" },
  { id: "concise", label: "Concise", description: "Under 200 words, punchy", emoji: "⚡" },
  { id: "creative", label: "Creative", description: "Compelling hook, distinctive", emoji: "🎨" },
];

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://my-ats-app.onrender.com"
).replace(/\/$/, "");

export default function CoverLetterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [tone, setTone] = useState<Tone>("professional");

  const [result, setResult] = useState<CoverLetterResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatingStatus, setGeneratingStatus] = useState("Preparing...");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Progress UX
  useEffect(() => {
    if (!generating) { setGeneratingStatus("Preparing..."); return; }
    const steps = [
      "Reading your resume...",
      "Analyzing job requirements...",
      "Matching your experience to the role...",
      "Writing your cover letter...",
      "Polishing the final draft...",
    ];
    setGeneratingStatus(steps[0]);
    let i = 1;
    const interval = window.setInterval(() => {
      if (i < steps.length) { setGeneratingStatus(steps[i]); i++; }
    }, 2000);
    return () => window.clearInterval(interval);
  }, [generating]);

  // Load resumes
  useEffect(() => {
    const load = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) { router.push("/login"); return; }

      const { data, error } = await supabase
        .from("resumes")
        .select("id,title,full_name,email,phone,location,linkedin,github,summary,skills,education,experience,projects,certifications")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) { setError("Unable to load resumes."); setLoading(false); return; }
      setResumes(data ?? []);

      // Pre-select from URL param
      const resumeId = searchParams.get("resumeId");
      if (resumeId && data?.find((r) => r.id === resumeId)) {
        setSelectedResumeId(resumeId);
      } else if (data && data.length > 0) {
        setSelectedResumeId(data[0].id);
      }

      // Pre-fill job details from URL
      const jt = searchParams.get("jobTitle");
      const co = searchParams.get("company");
      if (jt) setJobTitle(decodeURIComponent(jt));
      if (co) setCompanyName(decodeURIComponent(co));

      setLoading(false);
    };
    load();
  }, [router, supabase, searchParams]);

  const handleGenerate = async () => {
    setError("");
    setResult(null);
    if (!selectedResumeId) { setError("Please select a resume."); return; }
    if (!jobDescription.trim()) { setError("Please paste the job description."); return; }

    setGenerating(true);

    try {
      const resume = resumes.find((r) => r.id === selectedResumeId);
      if (!resume) { setError("Resume not found."); return; }

      const response = await fetch(`${API_URL}/cover-letter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume,
          job_description: jobDescription,
          job_title: jobTitle || null,
          company_name: companyName || null,
          tone,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data?.detail === "string" ? data.detail : "Unable to generate cover letter.");
      }

      setResult(data as CoverLetterResult);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Unable to connect to the AI backend.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.cover_letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const content = `Subject: ${result.subject_line}\n\n${result.cover_letter}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cover-letter-${companyName || "job"}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading Cover Letter Generator...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">

        <button onClick={() => router.push("/dashboard")} className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
          ← Dashboard
        </button>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
            AI Cover Letter Generator
          </p>
          <h1 className="mt-2 text-3xl font-bold">Write your cover letter with AI</h1>
          <p className="mt-2 max-w-3xl text-slate-400">
            Paste a job description, choose your tone and get a personalized cover letter in seconds — using only facts from your resume.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-800 bg-red-950/40 p-4 text-red-300">{error}</div>
        )}

        {resumes.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-700 p-10 text-center">
            <h2 className="text-xl font-semibold">Create a resume first</h2>
            <button onClick={() => router.push("/resumes/new")} className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-semibold">
              Create Resume
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">

            {/* ── LEFT ── */}
            <section className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div>
                <label className="mb-2 block text-sm font-medium">Select Resume</label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => { setSelectedResumeId(e.target.value); setResult(null); }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                </select>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium">Job Title</label>
                <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Software Engineer"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500" />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium">Company Name</label>
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Google"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500" />
              </div>

              <div className="mt-5">
                <label className="mb-3 block text-sm font-medium">Tone</label>
                <div className="grid grid-cols-2 gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        tone === t.id
                          ? "border-indigo-500 bg-indigo-500/10"
                          : "border-slate-700 hover:border-slate-600"
                      }`}
                    >
                      <span className="text-xl">{t.emoji}</span>
                      <p className="mt-1 text-sm font-semibold">{t.label}</p>
                      <p className="text-xs text-slate-400">{t.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium">Job Description</label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={16}
                  placeholder="Paste the full job description here..."
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="mt-6 w-full rounded-xl bg-indigo-600 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generating ? generatingStatus : "✉ Generate Cover Letter"}
              </button>

              {generating && (
                <div className="mt-4 rounded-xl border border-indigo-800/50 bg-indigo-950/20 p-4">
                  <p className="text-sm text-indigo-300">AI is writing your cover letter...</p>
                  <p className="mt-1 text-xs text-slate-500">Usually takes 5-10 seconds. First request may be slower.</p>
                </div>
              )}

              <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs leading-5 text-slate-500">
                  ResumeAI will only use facts from your resume. It will not invent employers, skills, metrics or achievements.
                  Always review before sending.
                </p>
              </div>
            </section>

            {/* ── RIGHT ── */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              {!result ? (
                <div className="flex min-h-[650px] items-center justify-center text-center">
                  <div>
                    <div className="text-6xl">✉️</div>
                    <h2 className="mt-5 text-xl font-semibold">AI Cover Letter</h2>
                    <p className="mt-2 max-w-md text-slate-400">
                      Select your resume, paste a job description, choose a tone and generate your cover letter.
                    </p>
                  </div>
                </div>
              ) : (
                <div>

                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-indigo-400">Cover letter ready</p>
                      <h2 className="mt-1 text-2xl font-bold">Your Cover Letter</h2>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                      >
                        Regenerate
                      </button>
                      <button
                        onClick={handleCopy}
                        className="rounded-xl border border-indigo-700 bg-indigo-950/40 px-4 py-2 text-sm font-medium text-indigo-300 hover:bg-indigo-900/40"
                      >
                        {copied ? "✓ Copied!" : "Copy"}
                      </button>
                      <button
                        onClick={handleDownload}
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
                      >
                        Download
                      </button>
                    </div>
                  </div>

                  {/* Subject line */}
                  <div className="mt-5 rounded-xl border border-slate-700 bg-slate-950 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email Subject Line</p>
                    <p className="mt-2 font-medium text-white">{result.subject_line}</p>
                  </div>

                  {/* Stats */}
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-slate-950 p-3 text-center">
                      <p className="text-xl font-bold text-white">{result.word_count}</p>
                      <p className="text-xs text-slate-500">Words</p>
                    </div>
                    <div className="rounded-xl bg-slate-950 p-3 text-center">
                      <p className="text-xl font-bold text-indigo-400 capitalize">{result.tone_used}</p>
                      <p className="text-xs text-slate-500">Tone</p>
                    </div>
                    <div className="rounded-xl bg-slate-950 p-3 text-center">
                      <p className="text-xl font-bold text-green-400">{result.key_points_highlighted.length}</p>
                      <p className="text-xs text-slate-500">Key Points</p>
                    </div>
                  </div>

                  {/* Key points used */}
                  {result.key_points_highlighted.length > 0 && (
                    <div className="mt-4 rounded-xl border border-green-900/50 bg-green-950/20 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-green-400">Resume Points Used</p>
                      <ul className="mt-2 space-y-1">
                        {result.key_points_highlighted.map((point, i) => (
                          <li key={i} className="text-sm text-green-300">✓ {point}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Cover letter body */}
                  <div className="mt-5 rounded-xl border border-slate-700 bg-white p-6">
                    <p className="whitespace-pre-wrap font-serif text-sm leading-7 text-slate-800">
                      {result.cover_letter}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={handleCopy}
                      className="flex-1 rounded-xl border border-indigo-700 py-3 font-semibold text-indigo-300 hover:bg-indigo-950/40"
                    >
                      {copied ? "✓ Copied to Clipboard" : "Copy to Clipboard"}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="flex-1 rounded-xl bg-indigo-600 py-3 font-semibold hover:bg-indigo-500"
                    >
                      Download .txt
                    </button>
                  </div>

                </div>
              )}
            </section>

          </div>
        )}
      </div>
    </main>
  );
}
