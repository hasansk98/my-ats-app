"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ResumeTemplatePicker } from "@/components/resume/ResumeTemplatePicker";
import { type ResumeTemplateId } from "@/lib/resume-templates";

type Education = {
  degree: string;
  college: string;
  startYear: string;
  endYear: string;
  cgpa: string;
};

type Project = {
  name: string;
  description: string;
  technologies: string;
};

type Experience = {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
};

type Certification = {
  name: string;
  issuer: string;
  year: string;
};

export default function NewResumePage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [title, setTitle] = useState("");
  const [template, setTemplate] = useState<ResumeTemplateId>("modern");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");

  const [summary, setSummary] = useState("");
  const [skillsText, setSkillsText] = useState("");

  const [education, setEducation] = useState<Education[]>([
    { degree: "", college: "", startYear: "", endYear: "", cgpa: "" },
  ]);

  const [projects, setProjects] = useState<Project[]>([
    { name: "", description: "", technologies: "" },
  ]);

  const [experience, setExperience] = useState<Experience[]>([
    { company: "", role: "", startDate: "", endDate: "", description: "" },
  ]);

  const [certifications, setCertifications] = useState<Certification[]>([
    { name: "", issuer: "", year: "" },
  ]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addEducation = () =>
    setEducation((c) => [...c, { degree: "", college: "", startYear: "", endYear: "", cgpa: "" }]);

  const removeEducation = (index: number) =>
    setEducation((c) => c.filter((_, i) => i !== index));

  const addProject = () =>
    setProjects((c) => [...c, { name: "", description: "", technologies: "" }]);

  const removeProject = (index: number) =>
    setProjects((c) => c.filter((_, i) => i !== index));

  const addExperience = () =>
    setExperience((c) => [...c, { company: "", role: "", startDate: "", endDate: "", description: "" }]);

  const removeExperience = (index: number) =>
    setExperience((c) => c.filter((_, i) => i !== index));

  const addCertification = () =>
    setCertifications((c) => [...c, { name: "", issuer: "", year: "" }]);

  const removeCertification = (index: number) =>
    setCertifications((c) => c.filter((_, i) => i !== index));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a resume title.");
      return;
    }

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/login");
        return;
      }

      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const { data, error } = await supabase
        .from("resumes")
        .insert({
          user_id: user.id,
          title: title.trim(),
          template,
          full_name: fullName.trim(),
          email: email.trim() || null,
          phone: phone.trim() || null,
          location: location.trim() || null,
          linkedin: linkedin.trim() || null,
          github: github.trim() || null,
          summary: summary.trim() || null,
          skills: skills.length > 0 ? skills : null,
          education: education.filter(
            (i) => i.degree || i.college || i.startYear || i.endYear || i.cgpa
          ),
          projects: projects.filter(
            (i) => i.name || i.description || i.technologies
          ),
          experience: experience.filter(
            (i) => i.company || i.role || i.startDate || i.endDate || i.description
          ),
          certifications: certifications.filter(
            (i) => i.name || i.issuer || i.year
          ),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      router.push(`/resumes/${data.id}`);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Unable to create resume."
      );
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <button
          onClick={() => router.push("/resumes")}
          className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          ← My Resumes
        </button>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Resume Builder
          </p>
          <h1 className="mt-2 text-3xl font-bold">Create New Resume</h1>
          <p className="mt-2 text-slate-400">
            Fill in your details and choose a template.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="mt-8 space-y-8">

          {/* TITLE */}
          <Section title="Resume Title">
            <Input
              label="Resume title"
              value={title}
              onChange={setTitle}
              placeholder="e.g. AI/ML Engineer Resume"
            />
          </Section>

          {/* TEMPLATE */}
          <Section title="Resume Template">
            <ResumeTemplatePicker value={template} onChange={setTemplate} />
          </Section>

          {/* PERSONAL INFO */}
          <Section title="Personal Information">
            <div className="grid gap-5 md:grid-cols-2">
              <Input label="Full name" value={fullName} onChange={setFullName} placeholder="Shaik Hasan" />
              <Input label="Email" value={email} onChange={setEmail} placeholder="you@example.com" />
              <Input label="Phone" value={phone} onChange={setPhone} placeholder="+91 99999 99999" />
              <Input label="Location" value={location} onChange={setLocation} placeholder="Hyderabad, India" />
              <Input label="LinkedIn" value={linkedin} onChange={setLinkedin} placeholder="linkedin.com/in/yourname" />
              <Input label="GitHub" value={github} onChange={setGithub} placeholder="github.com/yourname" />
            </div>
          </Section>

          {/* SUMMARY */}
          <Section title="Professional Summary">
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={5}
              placeholder="Write a short professional summary..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-indigo-500"
            />
          </Section>

          {/* SKILLS */}
          <Section title="Skills">
            <Input
              label="Skills"
              value={skillsText}
              onChange={setSkillsText}
              placeholder="Python, Machine Learning, React, SQL"
            />
            <p className="mt-2 text-sm text-slate-500">Separate skills with commas.</p>
          </Section>

          {/* EDUCATION */}
          <Section title="Education">
            {education.map((item, index) => (
              <ItemCard
                key={index}
                title={`Education ${index + 1}`}
                onRemove={education.length > 1 ? () => removeEducation(index) : undefined}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <Input label="Degree" value={item.degree} onChange={(v) => { const u = [...education]; u[index] = { ...u[index], degree: v }; setEducation(u); }} placeholder="B.Tech Computer Science" />
                  <Input label="College / University" value={item.college} onChange={(v) => { const u = [...education]; u[index] = { ...u[index], college: v }; setEducation(u); }} placeholder="JNTU Hyderabad" />
                  <Input label="Start Year" value={item.startYear} onChange={(v) => { const u = [...education]; u[index] = { ...u[index], startYear: v }; setEducation(u); }} placeholder="2020" />
                  <Input label="End Year" value={item.endYear} onChange={(v) => { const u = [...education]; u[index] = { ...u[index], endYear: v }; setEducation(u); }} placeholder="2024" />
                  <Input label="CGPA" value={item.cgpa} onChange={(v) => { const u = [...education]; u[index] = { ...u[index], cgpa: v }; setEducation(u); }} placeholder="8.5" />
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={addEducation}>+ Add Education</AddButton>
          </Section>

          {/* EXPERIENCE */}
          <Section title="Experience">
            {experience.map((item, index) => (
              <ItemCard
                key={index}
                title={`Experience ${index + 1}`}
                onRemove={experience.length > 1 ? () => removeExperience(index) : undefined}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <Input label="Company" value={item.company} onChange={(v) => { const u = [...experience]; u[index] = { ...u[index], company: v }; setExperience(u); }} placeholder="Google" />
                  <Input label="Role" value={item.role} onChange={(v) => { const u = [...experience]; u[index] = { ...u[index], role: v }; setExperience(u); }} placeholder="ML Engineer" />
                  <Input label="Start Date" value={item.startDate} onChange={(v) => { const u = [...experience]; u[index] = { ...u[index], startDate: v }; setExperience(u); }} placeholder="Jan 2023" />
                  <Input label="End Date" value={item.endDate} onChange={(v) => { const u = [...experience]; u[index] = { ...u[index], endDate: v }; setExperience(u); }} placeholder="Present" />
                </div>
                <div className="mt-4">
                  <label className="mb-2 block text-sm font-medium">Description</label>
                  <textarea
                    value={item.description}
                    onChange={(e) => { const u = [...experience]; u[index] = { ...u[index], description: e.target.value }; setExperience(u); }}
                    rows={4}
                    placeholder="Describe your responsibilities and achievements..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={addExperience}>+ Add Experience</AddButton>
          </Section>

          {/* PROJECTS */}
          <Section title="Projects">
            {projects.map((item, index) => (
              <ItemCard
                key={index}
                title={`Project ${index + 1}`}
                onRemove={projects.length > 1 ? () => removeProject(index) : undefined}
              >
                <div className="space-y-4">
                  <Input label="Project name" value={item.name} onChange={(v) => { const u = [...projects]; u[index] = { ...u[index], name: v }; setProjects(u); }} placeholder="Resume ATS Analyzer" />
                  <Input label="Technologies" value={item.technologies} onChange={(v) => { const u = [...projects]; u[index] = { ...u[index], technologies: v }; setProjects(u); }} placeholder="Python, FastAPI, React" />
                  <div>
                    <label className="mb-2 block text-sm font-medium">Description</label>
                    <textarea
                      value={item.description}
                      onChange={(e) => { const u = [...projects]; u[index] = { ...u[index], description: e.target.value }; setProjects(u); }}
                      rows={4}
                      placeholder="Describe what you built and what impact it had..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={addProject}>+ Add Project</AddButton>
          </Section>

          {/* CERTIFICATIONS */}
          <Section title="Certifications">
            {certifications.map((item, index) => (
              <ItemCard
                key={index}
                title={`Certification ${index + 1}`}
                onRemove={certifications.length > 1 ? () => removeCertification(index) : undefined}
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <Input label="Certification" value={item.name} onChange={(v) => { const u = [...certifications]; u[index] = { ...u[index], name: v }; setCertifications(u); }} placeholder="AWS Solutions Architect" />
                  <Input label="Issuer" value={item.issuer} onChange={(v) => { const u = [...certifications]; u[index] = { ...u[index], issuer: v }; setCertifications(u); }} placeholder="Amazon" />
                  <Input label="Year" value={item.year} onChange={(v) => { const u = [...certifications]; u[index] = { ...u[index], year: v }; setCertifications(u); }} placeholder="2024" />
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={addCertification}>+ Add Certification</AddButton>
          </Section>

          {/* ACTIONS */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push("/resumes")}
              className="flex-1 rounded-xl border border-slate-700 py-4 font-semibold hover:bg-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-indigo-600 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Creating resume..." : "Create Resume"}
            </button>
          </div>

        </form>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-5 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function ItemCard({
  title,
  children,
  onRemove,
}: {
  title: string;
  children: React.ReactNode;
  onRemove?: () => void;
}) {
  return (
    <div className="mb-5 rounded-xl border border-slate-800 bg-slate-950/40 p-5">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-semibold text-slate-200">{title}</h3>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-sm text-red-400 hover:text-red-300"
          >
            Remove
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-indigo-500"
      />
    </div>
  );
}

function AddButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20"
    >
      {children}
    </button>
  );
}
