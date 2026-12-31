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
  projects: unknown;
  experience: unknown;
  certifications: unknown;
};

type SemanticResponse = {
  semantic_score: number;
  similarity: number;
  level: string;
};

type ScoreBreakdown = {
  skills: number;
  keywords: number;
  semantic: number;
  experience: number;
  education: number;
  completeness: number;
};

type KeywordMatch = {
  keyword: string;
  matched: boolean;
  importance: "high" | "medium" | "low";
};

type ScoreFix = {
  area: string;
  issue: string;
  fix: string;
  impact: "high" | "medium" | "low";
};

type AnalysisResult = {
  overallScore: number;
  letterGrade: string;
  gradeLabel: string;
  breakdown: ScoreBreakdown;
  matchedSkills: string[];
  missingSkills: string[];
  detectedJobSkills: string[];
  semanticLevel: string;
  recommendations: string[];
  keywordMatches: KeywordMatch[];
  fixes: ScoreFix[];
};

// ─── SKILL GROUPS ────────────────────────────────────────────────────────────

const SKILL_GROUPS: Record<string, string[]> = {
  python: ["python"],
  java: ["java"],
  javascript: ["javascript", "java script", "js"],
  typescript: ["typescript", "type script", "ts"],
  react: ["react", "react.js", "reactjs"],
  nextjs: ["next.js", "nextjs", "next js"],
  nodejs: ["node.js", "nodejs", "node js"],
  sql: ["sql"],
  mysql: ["mysql"],
  postgresql: ["postgresql", "postgres"],
  mongodb: ["mongodb", "mongo db"],
  "machine learning": ["machine learning", "ml"],
  "deep learning": ["deep learning", "dl"],
  "artificial intelligence": ["artificial intelligence", "ai"],
  nlp: ["nlp", "natural language processing"],
  "computer vision": ["computer vision", "cv"],
  "generative ai": ["generative ai", "genai", "gen ai"],
  llm: ["llm", "large language model", "large language models"],
  rag: ["rag", "retrieval augmented generation", "retrieval-augmented generation"],
  tensorflow: ["tensorflow"],
  pytorch: ["pytorch", "torch"],
  "scikit-learn": ["scikit-learn", "scikit learn", "sklearn"],
  keras: ["keras"],
  pandas: ["pandas"],
  numpy: ["numpy"],
  opencv: ["opencv", "open cv"],
  langchain: ["langchain"],
  huggingface: ["huggingface", "hugging face"],
  aws: ["aws", "amazon web services"],
  azure: ["azure", "microsoft azure"],
  gcp: ["gcp", "google cloud", "google cloud platform"],
  docker: ["docker"],
  kubernetes: ["kubernetes", "k8s"],
  git: ["git"],
  github: ["github"],
  linux: ["linux"],
  fastapi: ["fastapi", "fast api"],
  flask: ["flask"],
  django: ["django"],
  "rest api": ["rest api", "restful api"],
  "data science": ["data science"],
  "data analysis": ["data analysis", "data analytics"],
  "data visualization": ["data visualization", "data visualisation"],
  statistics: ["statistics", "statistical analysis"],
  "power bi": ["power bi", "powerbi"],
  tableau: ["tableau"],
  excel: ["excel", "microsoft excel"],
  communication: ["communication", "communication skills"],
  leadership: ["leadership"],
  "problem solving": ["problem solving", "problem-solving"],
  teamwork: ["teamwork", "team player", "collaboration"],
  agile: ["agile"],
  scrum: ["scrum"],
  "c++": ["c++", "cpp"],
  "c#": ["c#", "csharp"],
  go: ["golang", "go language"],
  rust: ["rust"],
  kotlin: ["kotlin"],
  swift: ["swift"],
  flutter: ["flutter"],
  "react native": ["react native"],
  vue: ["vue", "vue.js", "vuejs"],
  angular: ["angular"],
  tailwind: ["tailwind", "tailwindcss"],
  figma: ["figma"],
  "ci/cd": ["ci/cd", "cicd", "continuous integration", "continuous deployment"],
  terraform: ["terraform"],
  spark: ["spark", "apache spark"],
  hadoop: ["hadoop"],
  kafka: ["kafka", "apache kafka"],
  elasticsearch: ["elasticsearch"],
  redis: ["redis"],
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://my-ats-app.onrender.com"
).replace(/\/$/, "");

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function normalize(text: string) {
  return text.toLowerCase().replace(/[^\w+#.\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function hasPhrase(text: string, variants: string[]) {
  const normalizedText = normalize(text);
  return variants.some((variant) => {
    const nv = normalize(variant);
    if (nv.length <= 2) {
      const escaped = nv.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|\\s)${escaped}($|\\s)`, "i").test(normalizedText);
    }
    return normalizedText.includes(nv);
  });
}

function extractSkills(text: string) {
  const detected: string[] = [];
  Object.entries(SKILL_GROUPS).forEach(([canonical, variants]) => {
    if (hasPhrase(text, variants)) detected.push(canonical);
  });
  return Array.from(new Set(detected));
}

function buildResumeText(resume: Resume) {
  return [
    resume.full_name ?? "",
    resume.summary ?? "",
    resume.skills?.join(" ") ?? "",
    JSON.stringify(resume.education ?? ""),
    JSON.stringify(resume.projects ?? ""),
    JSON.stringify(resume.experience ?? ""),
    JSON.stringify(resume.certifications ?? ""),
  ].join(" ");
}

function hasUsefulArrayData(value: unknown) {
  if (!Array.isArray(value)) return false;
  return value.some((item) => {
    if (typeof item !== "object" || item === null) return false;
    return Object.values(item as Record<string, unknown>).some(
      (v) => typeof v === "string" && v.trim().length > 0
    );
  });
}

function calculateCompleteness(resume: Resume) {
  const checks = [
    Boolean(resume.full_name),
    Boolean(resume.email),
    Boolean(resume.phone),
    Boolean(resume.location),
    Boolean(resume.summary),
    Boolean(resume.skills && resume.skills.length > 0),
    hasUsefulArrayData(resume.education),
    hasUsefulArrayData(resume.projects),
    hasUsefulArrayData(resume.experience),
    Boolean(resume.linkedin || resume.github),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function calculateExperienceMatch(resume: Resume, jd: string) {
  const hasExperience = hasUsefulArrayData(resume.experience);
  const hasProjects = hasUsefulArrayData(resume.projects);
  const nJD = normalize(jd);
  const asksExperience = nJD.includes("experience") || nJD.includes("years") || nJD.includes("year");
  if (!asksExperience) return hasExperience || hasProjects ? 100 : 75;
  if (hasExperience) return 100;
  if (hasProjects) return 70;
  return 30;
}

function calculateEducationMatch(resume: Resume, jd: string) {
  const hasEducation = hasUsefulArrayData(resume.education);
  const nJD = normalize(jd);
  const requiresEducation =
    nJD.includes("bachelor") || nJD.includes("master") || nJD.includes("degree") ||
    nJD.includes("b.tech") || nJD.includes("btech") || nJD.includes("computer science");
  if (!requiresEducation) return hasEducation ? 100 : 80;
  return hasEducation ? 100 : 30;
}

function getLetterGrade(score: number): { grade: string; label: string; color: string; bg: string } {
  if (score >= 85) return { grade: "A", label: "Excellent Match", color: "text-green-400", bg: "bg-green-950/40 border-green-700" };
  if (score >= 70) return { grade: "B", label: "Good Match", color: "text-blue-400", bg: "bg-blue-950/40 border-blue-700" };
  if (score >= 55) return { grade: "C", label: "Fair Match", color: "text-yellow-400", bg: "bg-yellow-950/40 border-yellow-700" };
  if (score >= 40) return { grade: "D", label: "Weak Match", color: "text-orange-400", bg: "bg-orange-950/40 border-orange-700" };
  return { grade: "F", label: "Poor Match", color: "text-red-400", bg: "bg-red-950/40 border-red-700" };
}

function generateFixes(data: {
  skills: number;
  semantic: number;
  experience: number;
  education: number;
  completeness: number;
  missingSkills: string[];
  resume: Resume;
}): ScoreFix[] {
  const fixes: ScoreFix[] = [];

  if (!data.resume.summary) {
    fixes.push({
      area: "Summary",
      issue: "No professional summary found",
      fix: "Add a 2-3 sentence summary tailored to this role. It's the first thing recruiters read.",
      impact: "high",
    });
  }

  if (data.skills < 50 && data.missingSkills.length > 0) {
    fixes.push({
      area: "Skills",
      issue: `Missing ${data.missingSkills.length} skills the job requires`,
      fix: `Add these skills if you have them: ${data.missingSkills.slice(0, 5).join(", ")}`,
      impact: "high",
    });
  } else if (data.skills < 75 && data.missingSkills.length > 0) {
    fixes.push({
      area: "Skills",
      issue: `${data.missingSkills.length} job skills not found on your resume`,
      fix: `Consider adding: ${data.missingSkills.slice(0, 4).join(", ")} if you have experience with them`,
      impact: "medium",
    });
  }

  if (data.semantic < 50) {
    fixes.push({
      area: "Language & Keywords",
      issue: "Resume language doesn't closely match job description",
      fix: "Use the AI Resume Tailor to rewrite your summary and experience using the job's exact terminology.",
      impact: "high",
    });
  }

  if (!data.resume.phone) {
    fixes.push({ area: "Contact Info", issue: "Phone number missing", fix: "Add your phone number to the contact section.", impact: "medium" });
  }
  if (!data.resume.location) {
    fixes.push({ area: "Contact Info", issue: "Location missing", fix: "Add your city/country to show you're in the right region.", impact: "low" });
  }
  if (!data.resume.linkedin) {
    fixes.push({ area: "Links", issue: "LinkedIn profile missing", fix: "Add your LinkedIn URL — most recruiters verify it.", impact: "medium" });
  }
  if (!data.resume.github && data.skills > 30) {
    fixes.push({ area: "Links", issue: "GitHub profile missing", fix: "Add your GitHub — especially important for tech roles.", impact: "medium" });
  }

  if (data.experience < 70) {
    fixes.push({
      area: "Experience",
      issue: "Limited work experience detected",
      fix: "Add internships, freelance work, or strong academic projects to demonstrate practical skills.",
      impact: "high",
    });
  }

  if (data.completeness < 80) {
    fixes.push({
      area: "Completeness",
      issue: `Resume is ${data.completeness}% complete`,
      fix: "Fill in all sections: summary, skills, education, experience, projects and contact details.",
      impact: "medium",
    });
  }

  if (!hasUsefulArrayData(data.resume.projects as unknown)) {
    fixes.push({
      area: "Projects",
      issue: "No projects listed",
      fix: "Add 2-3 relevant projects with technologies used and outcomes. Critical for freshers and tech roles.",
      impact: "high",
    });
  }

  return fixes.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.impact] - order[b.impact];
  });
}

function buildKeywordMatches(
  jobSkills: string[],
  resumeSkills: string[],
  jobDescription: string,
): KeywordMatch[] {
  const jdLower = jobDescription.toLowerCase();

  const highImportanceSignals = [
    "required", "must have", "essential", "minimum", "mandatory",
    "you must", "need to have", "we require",
  ];
  const isHighImportance = (skill: string) =>
    highImportanceSignals.some((signal) => {
      const idx = jdLower.indexOf(signal);
      if (idx === -1) return false;
      const surrounding = jdLower.slice(Math.max(0, idx - 100), idx + 200);
      return surrounding.includes(skill.toLowerCase());
    });

  return jobSkills.map((skill) => ({
    keyword: skill,
    matched: resumeSkills.includes(skill),
    importance: isHighImportance(skill) ? "high" : "medium",
  }));
}

async function getSemanticScore(resumeText: string, jd: string): Promise<SemanticResponse> {
  const response = await fetch(`${API_URL}/semantic-match`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_text: resumeText, job_description: jd }),
  });
  if (!response.ok) throw new Error("Semantic backend request failed.");
  return (await response.json()) as SemanticResponse;
}

function generateRecommendations(data: {
  skills: number;
  semantic: number;
  experience: number;
  education: number;
  completeness: number;
  missingSkills: string[];
}): string[] {
  const recs: string[] = [];
  if (data.skills < 70) recs.push("Your resume has a low direct skills match. Add more relevant skills from the job description.");
  if (data.semantic < 60) recs.push("Resume language doesn't closely match the job. Use the AI Tailor to rewrite your summary and experience.");
  if (data.missingSkills.length > 0) recs.push(`Add these missing skills if applicable: ${data.missingSkills.slice(0, 6).join(", ")}`);
  if (data.experience < 70) recs.push("Add relevant projects, internship, or freelance experience to show practical skills.");
  if (data.education < 70) recs.push("The job mentions an education requirement. Make sure your education section is complete.");
  if (data.completeness < 80) recs.push("Complete all resume sections — summary, skills, education, projects, experience and contact details.");
  if (data.skills >= 80 && data.semantic >= 70) recs.push("Strong foundation. Focus on achievement-based bullet points with specific metrics and outcomes.");
  return recs;
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export default function ATSAnalyzerPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingJob, setLoadingJob] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState("Preparing analysis...");
  const [error, setError] = useState("");
  const [activeResultTab, setActiveResultTab] = useState<"score" | "keywords" | "fixes">("score");

  // Progress UX
  useEffect(() => {
    if (!analyzing) { setAnalysisStatus("Preparing analysis..."); return; }
    const steps = [
      "Checking AI service...",
      "Comparing resume skills with the job...",
      "Calculating semantic similarity...",
      "Building your ATS score...",
      "Generating fix recommendations...",
    ];
    setAnalysisStatus(steps[0]);
    let index = 1;
    const interval = window.setInterval(() => {
      if (index < steps.length) { setAnalysisStatus(steps[index]); index++; }
    }, 1500);
    return () => window.clearInterval(interval);
  }, [analyzing]);

  // Load resumes
  useEffect(() => {
    const loadResumes = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) { router.push("/login"); return; }
      const { data, error } = await supabase
        .from("resumes")
        .select("id,title,full_name,email,phone,location,linkedin,github,summary,skills,education,projects,experience,certifications")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) { setError("Unable to load resumes."); setLoading(false); return; }
      setResumes(data ?? []);
      if (data && data.length > 0) setSelectedResumeId(data[0].id);
      setLoading(false);
    };
    loadResumes();
  }, [router, supabase]);

  // Load saved job
  useEffect(() => {
    const loadSavedJob = async () => {
      const jobId = searchParams.get("jobId");
      if (!jobId) return;
      setLoadingJob(true);
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) { setLoadingJob(false); return; }
      const { data, error } = await supabase
        .from("job_applications")
        .select("job_title, company_name, job_description")
        .eq("id", jobId).eq("user_id", user.id).single();
      if (error) { setError("The saved job could not be loaded."); setLoadingJob(false); return; }
      setJobTitle(data.job_title ?? "");
      setCompanyName(data.company_name ?? "");
      setJobDescription(data.job_description ?? "");
      setLoadingJob(false);
    };
    loadSavedJob();
  }, [searchParams, supabase]);

  // ─── ANALYZE ───────────────────────────────────────────────────────────────

  const analyzeResume = async () => {
    setError("");
    setResult(null);
    if (!selectedResumeId) { setError("Please select a resume."); return; }
    if (!jobDescription.trim()) { setError("Please paste a job description."); return; }
    setAnalyzing(true);

    try {
      const resume = resumes.find((r) => r.id === selectedResumeId);
      if (!resume) { setError("Selected resume was not found."); return; }

      const resumeText = buildResumeText(resume);
      const jobSkills = extractSkills(jobDescription);
      const resumeSkills = extractSkills(resumeText);
      const matchedSkills = jobSkills.filter((s) => resumeSkills.includes(s));
      const missingSkills = jobSkills.filter((s) => !resumeSkills.includes(s));

      const skillsScore = jobSkills.length > 0
        ? Math.round((matchedSkills.length / jobSkills.length) * 100)
        : 50;

      const experienceScore = calculateExperienceMatch(resume, jobDescription);
      const educationScore = calculateEducationMatch(resume, jobDescription);
      const completenessScore = calculateCompleteness(resume);

      const semantic = await getSemanticScore(resumeText, jobDescription);
      const semanticScore = semantic.semantic_score;

      const overallScore = Math.round(
        skillsScore * 0.3 +
        skillsScore * 0.1 +
        semanticScore * 0.25 +
        experienceScore * 0.15 +
        educationScore * 0.1 +
        completenessScore * 0.1
      );

      const gradeInfo = getLetterGrade(overallScore);
      const recommendations = generateRecommendations({
        skills: skillsScore, semantic: semanticScore,
        experience: experienceScore, education: educationScore,
        completeness: completenessScore, missingSkills,
      });

      const keywordMatches = buildKeywordMatches(jobSkills, resumeSkills, jobDescription);
      const fixes = generateFixes({
        skills: skillsScore, semantic: semanticScore,
        experience: experienceScore, education: educationScore,
        completeness: completenessScore, missingSkills, resume,
      });

      const finalResult: AnalysisResult = {
        overallScore,
        letterGrade: gradeInfo.grade,
        gradeLabel: gradeInfo.label,
        breakdown: {
          skills: skillsScore, keywords: skillsScore,
          semantic: semanticScore, experience: experienceScore,
          education: educationScore, completeness: completenessScore,
        },
        matchedSkills, missingSkills,
        detectedJobSkills: jobSkills,
        semanticLevel: semantic.level,
        recommendations,
        keywordMatches,
        fixes,
      };

      setResult(finalResult);
      setActiveResultTab("score");

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("ats_analyses").insert({
          user_id: user.id,
          resume_id: resumes.find((r) => r.id === selectedResumeId)?.id,
          job_title: jobTitle || null,
          company_name: companyName || null,
          job_description: jobDescription,
          match_score: overallScore,
          matched_keywords: matchedSkills,
          missing_keywords: missingSkills,
        });
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the AI backend. Please try again in a moment.");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading ATS Analyzer...
      </main>
    );
  }

  const gradeInfo = result ? getLetterGrade(result.overallScore) : null;

  // ─── UI ────────────────────────────────────────────────────────────────────

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">

        <button onClick={() => router.push("/dashboard")} className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
          ← Dashboard
        </button>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">ATS Analyzer</p>
          <h1 className="mt-2 text-3xl font-bold">Resume Job Match</h1>
          <p className="mt-2 max-w-3xl text-slate-400">
            Get a letter grade, keyword gap report and specific fixes — inspired by Jobscan and Rezi.
          </p>
        </div>

        {loadingJob && (
          <div className="mt-6 rounded-xl border border-indigo-800 bg-indigo-950/30 p-4 text-indigo-300">
            Loading saved job details...
          </div>
        )}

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

            {/* ── LEFT INPUT ── */}
            <section className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium">Resume</label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                </select>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium">Job Title</label>
                <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Machine Learning Engineer"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500" />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium">Company</label>
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500" />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium">Job Description</label>
                <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} rows={16}
                  placeholder="Paste the full job description here..."
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500" />
              </div>

              <button
                onClick={analyzeResume}
                disabled={analyzing || loadingJob}
                className="mt-6 w-full rounded-xl bg-indigo-600 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {analyzing ? analysisStatus : "Analyze Resume"}
              </button>

              {analyzing && (
                <div className="mt-4 rounded-xl border border-indigo-800/50 bg-indigo-950/20 p-4">
                  <p className="text-sm text-indigo-300">Keep this page open while the analysis runs.</p>
                  <p className="mt-1 text-xs text-slate-500">First request may take longer while the free backend wakes up.</p>
                </div>
              )}

              {result && (
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={() => router.push(`/cover-letter?resumeId=${selectedResumeId}&jobTitle=${encodeURIComponent(jobTitle)}&company=${encodeURIComponent(companyName)}`)}
                    className="w-full rounded-xl border border-violet-700 bg-violet-950/30 py-3 font-semibold text-violet-300 transition hover:bg-violet-900/40"
                  >
                    ✉ Generate Cover Letter
                  </button>
                  <button
                    onClick={() => router.push(`/tailor-resume?resumeId=${selectedResumeId}`)}
                    className="w-full rounded-xl border border-teal-700 bg-teal-950/30 py-3 font-semibold text-teal-300 transition hover:bg-teal-900/40"
                  >
                    ✨ AI Tailor This Resume
                  </button>
                </div>
              )}
            </section>

            {/* ── RIGHT RESULTS ── */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              {!result ? (
                <div className="flex min-h-[650px] items-center justify-center text-center">
                  <div>
                    <div className="text-6xl">🧠</div>
                    <h2 className="mt-5 text-xl font-semibold">AI ATS Analysis</h2>
                    <p className="mt-2 max-w-md text-slate-400">
                      Paste a job description and run the analysis to get your resume score, letter grade, keyword gaps and specific fixes.
                    </p>
                  </div>
                </div>
              ) : (
                <div>

                  {/* ── SCORE HEADER ── */}
                  <div className={`rounded-2xl border p-6 ${gradeInfo?.bg}`}>
                    <div className="flex flex-wrap items-center gap-6">

                      {/* Letter grade */}
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                        <span className={`text-6xl font-black ${gradeInfo?.color}`}>
                          {result.letterGrade}
                        </span>
                      </div>

                      <div className="flex-1">
                        <p className={`text-lg font-bold ${gradeInfo?.color}`}>{result.gradeLabel}</p>
                        <div className="mt-2 flex items-end gap-2">
                          <span className="text-5xl font-black text-white">{result.overallScore}</span>
                          <span className="mb-1 text-xl text-slate-400">/100</span>
                        </div>
                        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-current transition-all duration-700"
                            style={{ width: `${result.overallScore}%` }}
                          />
                        </div>
                      </div>

                      <div className="ml-auto text-right">
                        <p className="text-sm text-slate-400">Semantic AI</p>
                        <p className="text-2xl font-bold text-white">{result.breakdown.semantic}%</p>
                        <p className="text-xs text-slate-500">{result.semanticLevel}</p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      This is ResumeAI's estimated compatibility score, not an employer's ATS score.
                    </p>
                  </div>

                  {/* ── RESULT TABS ── */}
                  <div className="mt-6 flex gap-2 border-b border-slate-800 pb-0">
                    {(["score", "keywords", "fixes"] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveResultTab(tab)}
                        className={`px-4 py-2.5 text-sm font-semibold capitalize transition border-b-2 -mb-px ${
                          activeResultTab === tab
                            ? "border-indigo-500 text-indigo-400"
                            : "border-transparent text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        {tab === "score" && "📊 Score Breakdown"}
                        {tab === "keywords" && `🔑 Keywords (${result.detectedJobSkills.length})`}
                        {tab === "fixes" && `🔧 Fix List (${result.fixes.length})`}
                      </button>
                    ))}
                  </div>

                  {/* ── TAB: SCORE BREAKDOWN ── */}
                  {activeResultTab === "score" && (
                    <div className="mt-6 space-y-5">
                      <ScoreRow name="Skills Match" score={result.breakdown.skills} weight="30%" />
                      <ScoreRow name="Keyword Match" score={result.breakdown.keywords} weight="10%" />
                      <ScoreRow name="Semantic AI Match" score={result.breakdown.semantic} weight="25%" />
                      <ScoreRow name="Experience Match" score={result.breakdown.experience} weight="15%" />
                      <ScoreRow name="Education Match" score={result.breakdown.education} weight="10%" />
                      <ScoreRow name="Resume Completeness" score={result.breakdown.completeness} weight="10%" />

                      {result.recommendations.length > 0 && (
                        <div className="mt-6">
                          <h3 className="mb-3 font-semibold text-slate-200">Recommendations</h3>
                          <div className="space-y-2">
                            {result.recommendations.map((rec, i) => (
                              <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                                <p className="text-sm leading-6 text-slate-300">💡 {rec}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── TAB: KEYWORDS SIDE-BY-SIDE ── */}
                  {activeResultTab === "keywords" && (
                    <div className="mt-6">
                      <div className="mb-4 grid grid-cols-3 gap-3 text-center">
                        <div className="rounded-xl bg-slate-950 p-3">
                          <p className="text-2xl font-bold text-green-400">{result.matchedSkills.length}</p>
                          <p className="text-xs text-slate-500">Matched</p>
                        </div>
                        <div className="rounded-xl bg-slate-950 p-3">
                          <p className="text-2xl font-bold text-orange-400">{result.missingSkills.length}</p>
                          <p className="text-xs text-slate-500">Missing</p>
                        </div>
                        <div className="rounded-xl bg-slate-950 p-3">
                          <p className="text-2xl font-bold text-blue-400">{result.detectedJobSkills.length}</p>
                          <p className="text-xs text-slate-500">Total Job Skills</p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          All Job Skills — Keyword Gap View
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {result.keywordMatches.map((kw) => (
                            <span
                              key={kw.keyword}
                              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                                kw.matched
                                  ? "border border-green-700 bg-green-950/40 text-green-300"
                                  : kw.importance === "high"
                                  ? "border border-red-700 bg-red-950/40 text-red-300"
                                  : "border border-orange-800 bg-orange-950/40 text-orange-300"
                              }`}
                            >
                              {kw.matched ? "✓" : kw.importance === "high" ? "✗" : "⚠"} {kw.keyword}
                              {kw.importance === "high" && !kw.matched && (
                                <span className="ml-1 text-xs opacity-70">required</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 text-xs">
                        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-green-700" /> On your resume</span>
                        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-red-700" /> Required — missing</span>
                        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-orange-700" /> Nice to have — missing</span>
                      </div>
                    </div>
                  )}

                  {/* ── TAB: FIX LIST ── */}
                  {activeResultTab === "fixes" && (
                    <div className="mt-6 space-y-3">
                      <p className="text-sm text-slate-400">
                        Fix these issues to improve your score. High impact items first.
                      </p>
                      {result.fixes.map((fix, i) => (
                        <div
                          key={i}
                          className={`rounded-xl border p-4 ${
                            fix.impact === "high"
                              ? "border-red-800 bg-red-950/20"
                              : fix.impact === "medium"
                              ? "border-yellow-800 bg-yellow-950/20"
                              : "border-slate-800 bg-slate-950"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold uppercase tracking-wide ${
                                  fix.impact === "high" ? "text-red-400" :
                                  fix.impact === "medium" ? "text-yellow-400" : "text-slate-500"
                                }`}>
                                  {fix.impact === "high" ? "🔴" : fix.impact === "medium" ? "🟡" : "⚪"} {fix.area}
                                </span>
                              </div>
                              <p className="mt-1 text-sm font-medium text-white">{fix.issue}</p>
                              <p className="mt-1 text-sm leading-6 text-slate-400">→ {fix.fix}</p>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div className="mt-4 flex flex-col gap-2">
                        <button
                          onClick={() => router.push(`/tailor-resume?resumeId=${selectedResumeId}`)}
                          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold hover:bg-indigo-500"
                        >
                          ✨ Fix with AI Resume Tailor
                        </button>
                        <button
                          onClick={() => router.push(`/cover-letter?resumeId=${selectedResumeId}&jobTitle=${encodeURIComponent(jobTitle)}&company=${encodeURIComponent(companyName)}`)}
                          className="w-full rounded-xl border border-violet-700 py-3 font-semibold text-violet-300 hover:bg-violet-950/30"
                        >
                          ✉ Generate Cover Letter
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

function ScoreRow({ name, score, weight }: { name: string; score: number; weight: string }) {
  const color = score >= 75 ? "bg-green-500" : score >= 50 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div>
      <div className="flex items-center justify-between gap-5">
        <div>
          <p className="font-medium">{name}</p>
          <p className="text-xs text-slate-500">Weight {weight}</p>
        </div>
        <p className="font-semibold">{score}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
      </div>
    </div>
  );
}
