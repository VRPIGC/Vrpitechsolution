"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Save, Sparkles, AlertCircle, Plus, Trash2, Database } from "lucide-react";
import {
  type BlogPost,
  type ArticleSection,
  type CreateBlogInput,
  BLOG_CATEGORIES,
} from "@/lib/blogService";

interface BlogEditorModalProps {
  isOpen: boolean;
  editingPost?: BlogPost | null;
  onClose: () => void;
  onSave: (data: CreateBlogInput, existingId?: string) => Promise<void>;
}

const IMAGE_PRESETS = [
  { label: "AI & Robotics", url: "/images/it-showcase/ai-robotics.jpg" },
  { label: "Cloud Mesh", url: "/images/it-showcase/cloud-infrastructure.jpg" },
  { label: "Cyber Defense", url: "/images/it-showcase/cyber-defense.jpg" },
  { label: "Data Intel", url: "/images/it-showcase/data-intelligence.jpg" },
  { label: "Software Arch", url: "/images/it-showcase/software-architecture.jpg" },
];

export default function BlogEditorModal({
  isOpen,
  editingPost,
  onClose,
  onSave,
}: BlogEditorModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(BLOG_CATEGORIES[0]);
  const [summary, setSummary] = useState("");
  const [readTime, setReadTime] = useState("6 min read");
  const [publishDate, setPublishDate] = useState(() =>
    new Date()
      .toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
      .toUpperCase()
  );
  const [metricsHighlight, setMetricsHighlight] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);
  const [featured, setFeatured] = useState(false);
  const [lead, setLead] = useState("");
  const [takeawaysInput, setTakeawaysInput] = useState("");
  const [architectureNote, setArchitectureNote] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [sections, setSections] = useState<ArticleSection[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (editingPost) {
      setTitle(editingPost.title);
      setCategory(editingPost.category);
      setSummary(editingPost.summary);
      setReadTime(editingPost.readTime);
      setPublishDate(editingPost.publishDate);
      setMetricsHighlight(editingPost.metricsHighlight || "");
      setTagsInput(editingPost.tags.join(", "));
      setImage(editingPost.image);
      setFeatured(Boolean(editingPost.featured));
      setLead(editingPost.content?.lead || "");
      setTakeawaysInput((editingPost.content?.keyTakeaways || []).join("\n"));
      setArchitectureNote(editingPost.content?.architectureNote || "");
      setConclusion(editingPost.content?.conclusion || "");
      setSections(editingPost.sections || []);
    } else {
      setTitle("");
      setCategory(BLOG_CATEGORIES[0]);
      setSummary("");
      setReadTime("5 min read");
      setPublishDate(
        new Date()
          .toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
          .toUpperCase()
      );
      setMetricsHighlight("");
      setTagsInput("Architecture, Cloud, Engineering");
      setImage(IMAGE_PRESETS[0].url);
      setFeatured(false);
      setLead("");
      setTakeawaysInput("");
      setArchitectureNote("");
      setConclusion("");
      setSections([
        {
          subheading: "1. Architectural Overview",
          paragraphs: [""],
        },
      ]);
    }
  }, [isOpen, editingPost]);

  const handleAddSection = () => {
    setSections((prev) => [
      ...prev,
      {
        subheading: `${prev.length + 1}. Technical Deep Dive`,
        paragraphs: [""],
      },
    ]);
  };

  const handleRemoveSection = (index: number) => {
    setSections((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSectionChange = (
    index: number,
    field: "subheading" | "paragraphs",
    value: string
  ) => {
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== index) return sec;
        if (field === "subheading") {
          return { ...sec, subheading: value };
        }
        return {
          ...sec,
          paragraphs: value
            .split("\n\n")
            .map((p) => p.trim())
            .filter(Boolean),
        };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !summary.trim() || !lead.trim()) {
      setError("Title, Summary, and Executive Lead are required.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const keyTakeaways = takeawaysInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const cleanedSections = sections
      .map((s) => ({
        ...s,
        subheading: s.subheading.trim(),
        paragraphs: s.paragraphs.map((p) => p.trim()).filter(Boolean),
      }))
      .filter((s) => s.subheading && s.paragraphs.length > 0);

    const payload: CreateBlogInput = {
      title: title.trim(),
      category,
      summary: summary.trim(),
      readTime: readTime.trim() || "5 min read",
      publishDate: publishDate.trim() || "DEC 2026",
      metricsHighlight: metricsHighlight.trim() || undefined,
      tags: tags.length > 0 ? tags : ["Engineering"],
      image: image.trim() || IMAGE_PRESETS[0].url,
      featured,
      content: {
        lead: lead.trim(),
        keyTakeaways:
          keyTakeaways.length > 0
            ? keyTakeaways
            : [summary.trim()],
        architectureNote:
          architectureNote.trim() ||
          "Engineered for high availability and deterministic production telemetry.",
        conclusion:
          conclusion.trim() ||
          "Deployed across enterprise production workloads with full observability.",
      },
      sections: cleanedSections,
    };

    try {
      setIsSaving(true);
      await onSave(payload, editingPost?.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to save publication to Neon PostgreSQL.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-2xl my-auto max-h-[90vh] overflow-y-auto text-slate-900"
            role="dialog"
            aria-modal="true"
            aria-label={editingPost ? "Edit Publication" : "New Publication"}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-slate-200">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-semibold mb-2">
                  <Database className="w-3 h-3" />
                  <span>NEON POSTGRESQL SYNC</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black font-['Space_Grotesk'] text-slate-950">
                  {editingPost ? "Edit Engineering Publication" : "Publish New Engineering Brief"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                  Publication Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Autonomous Multi-Agent Inference at the Edge"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              {/* Category, Read Time, Publish Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  >
                    {BLOG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={readTime}
                    onChange={(e) => setReadTime(e.target.value)}
                    placeholder="6 min read"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Publish Date
                  </label>
                  <input
                    type="text"
                    value={publishDate}
                    onChange={(e) => setPublishDate(e.target.value)}
                    placeholder="DEC 10, 2026"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Summary */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                  Summary / Excerpt *
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Brief architectural abstract shown on directory cards..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              {/* Cover Image + Presets */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                  Cover Image URL
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/images/it-showcase/ai-robotics.jpg"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono focus:border-[#FA6400] focus:bg-white focus:outline-none mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImage(preset.url)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer transition-colors ${
                        image === preset.url
                          ? "bg-slate-950 text-white border-slate-950"
                          : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Metrics Highlight & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Metrics Highlight Badge
                  </label>
                  <input
                    type="text"
                    value={metricsHighlight}
                    onChange={(e) => setMetricsHighlight(e.target.value)}
                    placeholder="e.g., 99.99% Uptime • < 5ms P99"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Rust, Kubernetes, Zero-Trust"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Featured Toggle */}
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#FA6400]"
                />
                <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FA6400]" />
                  Pin as Featured Publication on Blog Directory
                </span>
              </label>

              {/* Executive Lead */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                  Executive Lead Paragraph *
                </label>
                <textarea
                  rows={3}
                  value={lead}
                  onChange={(e) => setLead(e.target.value)}
                  placeholder="Opening executive technical narrative..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              {/* Key Takeaways */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                  Key Engineering Takeaways (one per line)
                </label>
                <textarea
                  rows={3}
                  value={takeawaysInput}
                  onChange={(e) => setTakeawaysInput(e.target.value)}
                  placeholder="Zero-copy serialization reduces memory overhead by 40%.&#10;Sub-5ms deterministic edge failover."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Architecture Note & Conclusion */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Architecture Note
                  </label>
                  <textarea
                    rows={2}
                    value={architectureNote}
                    onChange={(e) => setArchitectureNote(e.target.value)}
                    placeholder="System architecture specification note..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-600 mb-1 font-semibold">
                    Executive Conclusion
                  </label>
                  <textarea
                    rows={2}
                    value={conclusion}
                    onChange={(e) => setConclusion(e.target.value)}
                    placeholder="Closing operational outcome..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Detailed Sections */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono uppercase text-slate-600 font-semibold">
                    Detailed Article Sections
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Section</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {sections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={sec.subheading}
                          onChange={(e) =>
                            handleSectionChange(idx, "subheading", e.target.value)
                          }
                          placeholder="Section heading"
                          className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-semibold focus:border-[#FA6400] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSection(idx)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer"
                          title="Remove section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={sec.paragraphs.join("\n\n")}
                        onChange={(e) =>
                          handleSectionChange(idx, "paragraphs", e.target.value)
                        }
                        placeholder="Section paragraphs (separate paragraphs with a blank line)..."
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#FA6400] to-[#E60038] hover:brightness-110 shadow-md cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Saving to Neon DB...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingPost ? "Update Publication" : "Publish to Database"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

