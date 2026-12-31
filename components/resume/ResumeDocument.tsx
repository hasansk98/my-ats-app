import type { ReactNode } from "react";
import { getResumeTemplateConfig } from "@/lib/resume-templates";

type Education = {
  degree?: string;
  college?: string;
  startYear?: string;
  endYear?: string;
  cgpa?: string;
};

type Project = {
  name?: string;
  description?: string;
  technologies?: string;
};

type Experience = {
  company?: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
};

type Certification = {
  name?: string;
  issuer?: string;
  year?: string;
};

export type ResumeDocumentData = {
  template?: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  summary: string | null;
  skills: string[] | null;
  education: Education[] | null;
  projects: Project[] | null;
  experience: Experience[] | null;
  certifications: Certification[] | null;
};

export default function ResumeDocument({
  resume,
}: {
  resume: ResumeDocumentData;
}) {
  const styles = getResumeTemplateConfig(resume.template);

  if (styles.layout === "two-column") {
    return <TwoColumnResume resume={resume} />;
  }

  return <SingleColumnResume resume={resume} />;
}

// ─── SINGLE COLUMN ───────────────────────────────────────────────────────────

function SingleColumnResume({ resume }: { resume: ResumeDocumentData }) {
  const styles = getResumeTemplateConfig(resume.template);

  const education = (resume.education ?? []).filter(
    (i) => i.degree || i.college || i.cgpa
  );
  const experience = (resume.experience ?? []).filter(
    (i) => i.company || i.role || i.description
  );
  const projects = (resume.projects ?? []).filter(
    (i) => i.name || i.description || i.technologies
  );
  const certifications = (resume.certifications ?? []).filter(
    (i) => i.name || i.issuer || i.year
  );
  const contact = [resume.email, resume.phone, resume.location].filter(Boolean);
  const links = [resume.linkedin, resume.github].filter(Boolean);

  return (
    <article
      data-resume-template={styles.id}
      className={`mx-auto min-h-[1120px] max-w-[850px] bg-white px-10 py-12 text-slate-900 shadow-2xl sm:px-12 ${styles.pageClass}`}
    >
      <header className={styles.headerClass}>
        <h1 className={`break-words text-4xl font-bold ${styles.nameClass}`}>
          {resume.full_name || "Your Name"}
        </h1>

        {contact.length > 0 && (
          <div className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm ${styles.contactClass}`}>
            {contact.map((item, i) => (
              <span key={`c${i}`}>{item}</span>
            ))}
          </div>
        )}

        {links.length > 0 && (
          <div className={`mt-2 flex flex-wrap gap-4 text-sm ${styles.linksClass}`}>
            {links.map((item, i) => (
              <span key={`l${i}`} className="break-all">{item}</span>
            ))}
          </div>
        )}
      </header>

      {resume.summary && (
        <Section title="Professional Summary" styles={styles}>
          <p className="whitespace-pre-line leading-7">{resume.summary}</p>
        </Section>
      )}

      {resume.skills && resume.skills.length > 0 && (
        <Section title="Skills" styles={styles}>
          <p className="leading-7">{resume.skills.join(" • ")}</p>
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education" styles={styles}>
          <div className="space-y-4">
            {education.map((item, i) => {
              const dates = [item.startYear, item.endYear].filter(Boolean).join(" – ");
              return (
                <div key={i}>
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <div>
                      {item.degree && <p className="font-semibold">{item.degree}</p>}
                      {item.college && <p>{item.college}</p>}
                    </div>
                    {dates && <p className="text-sm text-slate-500">{dates}</p>}
                  </div>
                  {item.cgpa && <p className="mt-1 text-sm text-slate-500">CGPA: {item.cgpa}</p>}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Experience" styles={styles}>
          <div className="space-y-5">
            {experience.map((item, i) => {
              const dates = [item.startDate, item.endDate].filter(Boolean).join(" – ");
              return (
                <div key={i}>
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <div>
                      {item.role && <p className="font-semibold">{item.role}</p>}
                      {item.company && <p>{item.company}</p>}
                    </div>
                    {dates && <p className="text-sm text-slate-500">{dates}</p>}
                  </div>
                  {item.description && (
                    <p className="mt-2 whitespace-pre-line leading-6">{item.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects" styles={styles}>
          <div className="space-y-5">
            {projects.map((item, i) => (
              <div key={i}>
                {item.name && <p className="font-semibold">{item.name}</p>}
                {item.technologies && (
                  <p className="text-sm font-medium text-slate-500">{item.technologies}</p>
                )}
                {item.description && (
                  <p className="mt-1 whitespace-pre-line leading-6">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {certifications.length > 0 && (
        <Section title="Certifications" styles={styles}>
          <div className="space-y-2">
            {certifications.map((item, i) => (
              <div key={i} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                <p>
                  {item.name && <span className="font-semibold">{item.name}</span>}
                  {item.issuer ? ` — ${item.issuer}` : ""}
                </p>
                {item.year && <p className="text-sm text-slate-500">{item.year}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}
    </article>
  );
}

// ─── TWO COLUMN ──────────────────────────────────────────────────────────────

function TwoColumnResume({ resume }: { resume: ResumeDocumentData }) {
  const styles = getResumeTemplateConfig(resume.template);

  const education = (resume.education ?? []).filter(
    (i) => i.degree || i.college || i.cgpa
  );
  const experience = (resume.experience ?? []).filter(
    (i) => i.company || i.role || i.description
  );
  const projects = (resume.projects ?? []).filter(
    (i) => i.name || i.description || i.technologies
  );
  const certifications = (resume.certifications ?? []).filter(
    (i) => i.name || i.issuer || i.year
  );
  const contact = [resume.email, resume.phone, resume.location].filter(Boolean);
  const links = [resume.linkedin, resume.github].filter(Boolean);

  const sidebarBg = styles.sidebarBgClass ?? "bg-slate-100";
  const sidebarText = styles.sidebarTextClass ?? "text-slate-700";
  const sidebarHeading = styles.sidebarHeadingClass ?? "text-slate-700 font-bold uppercase text-xs tracking-widest border-b pb-1 mb-2";

  return (
    <article
      data-resume-template={styles.id}
      className={`mx-auto min-h-[1120px] max-w-[850px] bg-white text-slate-900 shadow-2xl overflow-hidden ${styles.pageClass}`}
    >
      {/* Full-width header */}
      <header className={`${styles.headerClass}`}>
        <h1 className={`break-words text-3xl font-bold ${styles.nameClass}`}>
          {resume.full_name || "Your Name"}
        </h1>
        {contact.length > 0 && (
          <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs ${styles.contactClass}`}>
            {contact.map((item, i) => <span key={i}>{item}</span>)}
          </div>
        )}
        {links.length > 0 && (
          <div className={`mt-1 flex flex-wrap gap-4 text-xs ${styles.linksClass}`}>
            {links.map((item, i) => <span key={i} className="break-all">{item}</span>)}
          </div>
        )}
      </header>

      {/* Two-column body */}
      <div className="flex min-h-[900px]">

        {/* LEFT SIDEBAR — 32% */}
        <aside className={`w-[32%] shrink-0 px-5 py-6 ${sidebarBg} ${sidebarText}`}>

          {resume.skills && resume.skills.length > 0 && (
            <SidebarSection heading="Skills" headingClass={sidebarHeading}>
              <div className="flex flex-wrap gap-1.5">
                {resume.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="rounded bg-white/60 px-2 py-0.5 text-xs font-medium shadow-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </SidebarSection>
          )}

          {education.length > 0 && (
            <SidebarSection heading="Education" headingClass={sidebarHeading}>
              <div className="space-y-3">
                {education.map((item, i) => (
                  <div key={i} className="text-xs leading-5">
                    {item.degree && <p className="font-semibold">{item.degree}</p>}
                    {item.college && <p className="opacity-80">{item.college}</p>}
                    {(item.startYear || item.endYear) && (
                      <p className="opacity-60">
                        {[item.startYear, item.endYear].filter(Boolean).join(" – ")}
                      </p>
                    )}
                    {item.cgpa && <p className="opacity-60">CGPA: {item.cgpa}</p>}
                  </div>
                ))}
              </div>
            </SidebarSection>
          )}

          {certifications.length > 0 && (
            <SidebarSection heading="Certifications" headingClass={sidebarHeading}>
              <div className="space-y-2">
                {certifications.map((item, i) => (
                  <div key={i} className="text-xs leading-5">
                    {item.name && <p className="font-semibold">{item.name}</p>}
                    {item.issuer && <p className="opacity-70">{item.issuer}</p>}
                    {item.year && <p className="opacity-60">{item.year}</p>}
                  </div>
                ))}
              </div>
            </SidebarSection>
          )}

        </aside>

        {/* RIGHT MAIN — 68% */}
        <main className="flex-1 px-7 py-6">

          {resume.summary && (
            <MainSection title="Summary" styles={styles}>
              <p className="whitespace-pre-line text-sm leading-6">{resume.summary}</p>
            </MainSection>
          )}

          {experience.length > 0 && (
            <MainSection title="Experience" styles={styles}>
              <div className="space-y-5">
                {experience.map((item, i) => {
                  const dates = [item.startDate, item.endDate].filter(Boolean).join(" – ");
                  return (
                    <div key={i}>
                      <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                        <div>
                          {item.role && <p className="font-semibold text-sm">{item.role}</p>}
                          {item.company && <p className="text-sm opacity-70">{item.company}</p>}
                        </div>
                        {dates && <p className="text-xs text-slate-400">{dates}</p>}
                      </div>
                      {item.description && (
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-6 opacity-80">
                          {item.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </MainSection>
          )}

          {projects.length > 0 && (
            <MainSection title="Projects" styles={styles}>
              <div className="space-y-4">
                {projects.map((item, i) => (
                  <div key={i}>
                    {item.name && <p className="font-semibold text-sm">{item.name}</p>}
                    {item.technologies && (
                      <p className="text-xs opacity-60">{item.technologies}</p>
                    )}
                    {item.description && (
                      <p className="mt-1 whitespace-pre-line text-sm leading-6 opacity-80">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </MainSection>
          )}

        </main>
      </div>
    </article>
  );
}

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────

function Section({
  title,
  children,
  styles,
}: {
  title: string;
  children: ReactNode;
  styles: ReturnType<typeof getResumeTemplateConfig>;
}) {
  return (
    <section className="mt-7">
      <h2 className={`mb-3 border-b pb-1 text-lg font-bold uppercase tracking-wide ${styles.sectionTitleClass}`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function MainSection({
  title,
  children,
  styles,
}: {
  title: string;
  children: ReactNode;
  styles: ReturnType<typeof getResumeTemplateConfig>;
}) {
  return (
    <section className="mt-5 first:mt-0">
      <h2 className={`mb-2 pb-1 text-sm font-bold uppercase tracking-wide ${styles.sectionTitleClass}`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function SidebarSection({
  heading,
  children,
  headingClass,
}: {
  heading: string;
  children: ReactNode;
  headingClass: string;
}) {
  return (
    <section className="mb-5">
      <h2 className={headingClass}>{heading}</h2>
      {children}
    </section>
  );
}
