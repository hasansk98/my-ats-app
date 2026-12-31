"use client";

import { useState } from "react";
import {
  getResumeTemplateConfig,
  RESUME_TEMPLATES,
  type ResumeTemplateId,
  type ResumeTemplateCategory,
} from "@/lib/resume-templates";

type ResumeTemplatePickerProps = {
  value: ResumeTemplateId;
  onChange: (template: ResumeTemplateId) => void;
};

type FilterTab = "all" | ResumeTemplateCategory;

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all",            label: "All" },
  { id: "fresher",        label: "🎓 Fresher" },
  { id: "experienced",    label: "💼 Experienced" },
  { id: "modern",         label: "⚡ Modern" },
  { id: "classic_style",  label: "📜 Classic" },
  { id: "creative_style", label: "🎨 Creative" },
  { id: "ats_safe",       label: "🤖 ATS-Safe" },
];

const ATS_BADGE: Record<string, { label: string; className: string }> = {
  high:   { label: "ATS ✓",  className: "bg-green-100 text-green-700" },
  medium: { label: "ATS ~",  className: "bg-yellow-100 text-yellow-700" },
  low:    { label: "ATS ✗",  className: "bg-red-100 text-red-700" },
};

const LAYOUT_BADGE: Record<string, string> = {
  "single":     "1-col",
  "two-column": "2-col",
};

export function ResumeTemplatePicker({
  value,
  onChange,
}: ResumeTemplatePickerProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const filtered = RESUME_TEMPLATES.filter((t) =>
    activeTab === "all" ? true : t.category.includes(activeTab as ResumeTemplateCategory)
  );

  const selectedConfig = getResumeTemplateConfig(value);

  return (
    <div>
      {/* Header */}
      <div className="mb-4">
        <p className="font-medium text-white">Choose your resume template</p>
        <p className="mt-1 text-sm text-slate-400">
          {RESUME_TEMPLATES.length} templates across different styles, layouts and career stages.
          Your content stays the same — only the design changes.
        </p>
      </div>

      {/* Selected template info bar */}
      {selectedConfig && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-indigo-800/50 bg-indigo-950/30 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wide">Selected:</span>
            <span className="font-semibold text-white">{selectedConfig.name}</span>
          </div>
          <span className="text-xs text-slate-400">{selectedConfig.style} style</span>
          <span className="rounded px-2 py-0.5 text-xs font-medium bg-slate-800 text-slate-300">
            {LAYOUT_BADGE[selectedConfig.layout]}
          </span>
          <span className={`rounded px-2 py-0.5 text-xs font-medium ${ATS_BADGE[selectedConfig.atsScore].className}`}>
            {ATS_BADGE[selectedConfig.atsScore].label}
          </span>
          <span className="ml-auto text-xs text-slate-500 italic">{selectedConfig.bestFor}</span>
        </div>
      )}

      {/* Category tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const count = tab.id === "all"
            ? RESUME_TEMPLATES.length
            : RESUME_TEMPLATES.filter((t) => t.category.includes(tab.id as ResumeTemplateCategory)).length;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              }`}
            >
              {tab.label}
              <span className={`ml-1.5 ${activeTab === tab.id ? "text-indigo-200" : "text-slate-600"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Template grid */}
      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500">No templates in this category.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((template) => {
            const styles = getResumeTemplateConfig(template.id);
            const selected = value === template.id;
            const atsBadge = ATS_BADGE[template.atsScore];

            return (
              <button
                key={template.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(template.id)}
                className={`group flex flex-col rounded-xl border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  selected
                    ? "border-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400"
                    : "border-slate-700 bg-slate-950/60 hover:border-slate-500 hover:bg-slate-900"
                }`}
              >
                {/* Mini preview */}
                <div className="mx-auto w-full overflow-hidden rounded-sm border border-slate-200 bg-white shadow-sm"
                  style={{ aspectRatio: "3/4" }}>

                  {template.layout === "two-column" ? (
                    // Two-column mini preview
                    <div className="flex h-full">
                      <div className={`w-[32%] h-full p-1.5 ${styles.sidebarBgClass ?? "bg-slate-100"}`}>
                        <div className="h-1.5 w-full rounded bg-current opacity-20 mb-1" />
                        <div className="space-y-1 mt-2">
                          {[80, 65, 90, 55, 70].map((w, i) => (
                            <div key={i} className="h-0.5 rounded bg-current opacity-20" style={{ width: `${w}%` }} />
                          ))}
                        </div>
                      </div>
                      <div className="flex-1 p-2">
                        <div className={`pb-1.5 mb-2 ${styles.headerClass} border-b`}>
                          <div className={`truncate text-[8px] font-bold ${styles.nameClass}`}>
                            Your Name
                          </div>
                          <div className="mt-0.5 text-[4px] text-slate-400">email · phone</div>
                        </div>
                        {["EXPERIENCE", "PROJECTS"].map((s, si) => (
                          <div key={s} className="mb-1.5">
                            <div className={`mb-0.5 border-b pb-0.5 text-[4px] font-bold ${styles.sectionTitleClass}`}>{s}</div>
                            <div className="space-y-0.5">
                              {[100, 85, 70].map((w, i) => (
                                <div key={i} className="h-0.5 rounded bg-slate-200" style={{ width: `${w}%` }} />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    // Single-column mini preview
                    <div className="p-3 h-full">
                      <div className={`border-b pb-2 ${styles.headerClass}`}>
                        <div className={`truncate text-[9px] font-bold ${styles.nameClass}`}>
                          Your Name
                        </div>
                        <div className="mt-0.5 text-[4px] text-slate-400">email · phone · location</div>
                        <div className="mt-0.5 text-[4px] text-slate-400">linkedin · github</div>
                      </div>
                      <div className="mt-2 space-y-2">
                        {["SUMMARY", "EXPERIENCE", "EDUCATION", "SKILLS"].map((s, si) => (
                          <div key={s}>
                            <div className={`mb-0.5 border-b pb-0.5 text-[5px] font-bold tracking-wide ${styles.sectionTitleClass}`}>
                              {s}
                            </div>
                            <div className="space-y-0.5">
                              <div className="h-0.5 w-full rounded bg-slate-200" />
                              <div className="h-0.5 w-[88%] rounded bg-slate-200" />
                              {si === 1 && <div className="h-0.5 w-[70%] rounded bg-slate-200" />}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Template info */}
                <div className="mt-2.5 flex-1">
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-semibold text-white text-sm leading-tight">{template.name}</span>
                    {selected && (
                      <span className="shrink-0 text-xs font-medium text-indigo-300">✓</span>
                    )}
                  </div>

                  {/* Badges */}
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    <span className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-800 text-slate-300">
                      {LAYOUT_BADGE[template.layout]}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${atsBadge.className}`}>
                      {atsBadge.label}
                    </span>
                    <span className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-800 text-slate-400">
                      {template.style}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] leading-4 text-slate-400 line-clamp-2">
                    {template.description}
                  </p>

                  <p className="mt-1 text-[10px] leading-4 text-slate-500 italic line-clamp-1">
                    Best for: {template.bestFor}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ATS legend */}
      <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">ATS Score Guide:</span>
        <span className="rounded px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700">ATS ✓ High — ATS systems read it perfectly</span>
        <span className="rounded px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-700">ATS ~ Medium — most systems handle it fine</span>
        <span className="rounded px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700">ATS ✗ Low — visual design may confuse some parsers</span>
      </div>
    </div>
  );
}
