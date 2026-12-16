"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Save,
  Sparkles,
  AlertCircle,
  Plus,
  Trash2,
  Database,
  Eye,
  PenLine,
  Clock,
  Calendar,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  FileText,
  Bookmark,
  X,
  Loader2,
  Upload,
  Link2,
  ExternalLink,
  Globe,
} from "lucide-react";
import { compressImageFileToDataUrl } from "@/lib/imageUpload";
import {
  type BlogPost,
  type ArticleSection,
  type BacklinkItem,
  type CreateBlogInput,
  BLOG_CATEGORIES,
  fetchBlogById,
  createBlog,
  updateBlog,
} from "@/lib/blogService";
import { usePageMetadata } from "@/lib/head";

interface BlogEditorPageProps {
  editPostId?: string | null;
  onCancel: () => void;
  onSaved: (savedPost: BlogPost) => void;
}

const IMAGE_PRESETS = [
  { label: "AI & Robotics", url: "/images/it-showcase/ai-robotics.jpg" },
  { label: "Cloud Mesh", url: "/images/it-showcase/cloud-infrastructure.jpg" },
  { label: "Cyber Defense", url: "/images/it-showcase/cyber-defense.jpg" },
  { label: "Data Intel", url: "/images/it-showcase/data-intelligence.jpg" },
  { label: "Software Arch", url: "/images/it-showcase/software-architecture.jpg" },
];

type EditorTab = "basics" | "narrative" | "sections" | "seo";

export default function BlogEditorPage({
  editPostId,
  onCancel,
  onSaved,
}: BlogEditorPageProps) {
  const isEditing = Boolean(editPostId);

  usePageMetadata({
    title: isEditing
      ? "Edit Publication — Editorial Studio"
      : "New Publication — Editorial Studio",
    description:
      "Full-page normal-view editorial workspace connected to Neon PostgreSQL.",
  });

  const [isLoadingPost, setIsLoadingPost] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);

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
  const [tags, setTags] = useState<string[]>(["Architecture", "Cloud", "Engineering"]);
  const [tagDraft, setTagDraft] = useState("");
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);
  const [featured, setFeatured] = useState(false);
  const [lead, setLead] = useState("");
  const [takeaways, setTakeaways] = useState<string[]>([""]);
  const [architectureNote, setArchitectureNote] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [sections, setSections] = useState<ArticleSection[]>([
    { subheading: "1. Architectural Overview", paragraphs: [""] },
  ]);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");

  const [activeTab, setActiveTab] = useState<EditorTab>("basics");
  const [previewMode, setPreviewMode] = useState<"card" | "article">("card");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [editPostId]);

  useEffect(() => {
    let active = true;
    if (!editPostId) {
      setIsLoadingPost(false);
      setLoadError(null);
      return;
    }

    const load = async () => {
      try {
        setIsLoadingPost(true);
        setLoadError(null);
        const post = await fetchBlogById(editPostId);
        if (!active) return;

        if (!post) {
          setLoadError(`Publication "${editPostId}" was not found in Neon PostgreSQL.`);
          return;
        }

        setTitle(post.title);
        setCategory(post.category);
        setSummary(post.summary);
        setReadTime(post.readTime);
        setPublishDate(post.publishDate);
        setMetricsHighlight(post.metricsHighlight || "");
        setTags(post.tags.length > 0 ? post.tags : ["Engineering"]);
        setImage(post.image);
        setFeatured(Boolean(post.featured));
        setLead(post.content?.lead || "");
        setTakeaways(
          post.content?.keyTakeaways?.length ? post.content.keyTakeaways : [""]
        );
        setArchitectureNote(post.content?.architectureNote || "");
        setConclusion(post.content?.conclusion || "");
        setSections(
          post.sections && post.sections.length > 0
            ? post.sections
            : [{ subheading: "1. Architectural Overview", paragraphs: [""] }]
        );
        setMetaTitle(post.content?.seo?.metaTitle || "");
        setMetaDescription(post.content?.seo?.metaDescription || "");
        setMetaKeywords(post.content?.seo?.metaKeywords || "");
        setCanonicalUrl(post.content?.seo?.canonicalUrl || "");
      } catch (err: any) {
        if (!active) return;
        setLoadError(err?.message || "Failed to load publication from database.");
      } finally {
        if (active) setIsLoadingPost(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [editPostId]);

  const handleAddTag = () => {
    const clean = tagDraft.trim().replace(/^#/, "");
    if (clean && !tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setTagDraft("");
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleTakeawayChange = (idx: number, val: string) => {
    setTakeaways((prev) => prev.map((item, i) => (i === idx ? val : item)));
  };

  const handleAddTakeaway = () => {
    setTakeaways((prev) => [...prev, ""]);
  };

  const handleRemoveTakeaway = (idx: number) => {
    setTakeaways((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : [""]
    );
  };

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
    field: "subheading" | "paragraphs" | "image" | "imageCaption" | "imageSize" | "imageFit",
    value: string
  ) => {
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== index) return sec;
        if (field === "subheading") {
          return { ...sec, subheading: value };
        }
        if (field === "image") {
          return { ...sec, image: value || undefined };
        }
        if (field === "imageCaption") {
          return { ...sec, imageCaption: value || undefined };
        }
        if (field === "imageSize") {
          return {
            ...sec,
            imageSize: (value || "full") as ArticleSection["imageSize"],
          };
        }
        if (field === "imageFit") {
          return {
            ...sec,
            imageFit: (value || "contain") as ArticleSection["imageFit"],
          };
        }
        return {
          ...sec,
          paragraphs: value.split("\n\n").map((p) => p.trim()),
        };
      })
    );
  };

  const handleCoverImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError(null);
      const dataUrl = await compressImageFileToDataUrl(file);
      setImage(dataUrl);
    } catch (err: any) {
      setError(err?.message || "Failed to process uploaded cover image.");
    } finally {
      e.target.value = "";
    }
  };

  const handleSectionImageUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError(null);
      const dataUrl = await compressImageFileToDataUrl(file);
      handleSectionChange(index, "image", dataUrl);
    } catch (err: any) {
      setError(err?.message || "Failed to process uploaded section image.");
    } finally {
      e.target.value = "";
    }
  };

  const handleAddSectionLink = (sectionIndex: number) => {
    setSections((prev) =>
      prev.map((sec, idx) =>
        idx === sectionIndex
          ? {
              ...sec,
              links: [
                ...(sec.links || []),
                { label: "", url: "", rel: "dofollow" },
              ],
            }
          : sec
      )
    );
  };

  const handleUpdateSectionLink = (
    sectionIndex: number,
    linkIndex: number,
    field: keyof BacklinkItem,
    value: string
  ) => {
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sectionIndex) return sec;
        const updatedLinks = (sec.links || []).map((lnk, lIdx) =>
          lIdx === linkIndex ? { ...lnk, [field]: value } : lnk
        );
        return { ...sec, links: updatedLinks };
      })
    );
  };

  const handleRemoveSectionLink = (sectionIndex: number, linkIndex: number) => {
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sectionIndex) return sec;
        return {
          ...sec,
          links: (sec.links || []).filter((_, lIdx) => lIdx !== linkIndex),
        };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !summary.trim() || !lead.trim()) {
      setError("Please fill in Publication Title, Summary, and Executive Lead.");
      if (!title.trim() || !summary.trim()) setActiveTab("basics");
      else setActiveTab("narrative");
      return;
    }

    const cleanedTakeaways = takeaways.map((t) => t.trim()).filter(Boolean);
    const cleanedSections = sections
      .map((s) => ({
        ...s,
        subheading: s.subheading.trim(),
        paragraphs: s.paragraphs.map((p) => p.trim()).filter(Boolean),
        links: (s.links || [])
          .map((l) => ({
            label: l.label.trim(),
            url: l.url.trim(),
            rel: l.rel || "dofollow",
          }))
          .filter((l) => l.label && l.url),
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
          cleanedTakeaways.length > 0 ? cleanedTakeaways : [summary.trim()],
        architectureNote:
          architectureNote.trim() ||
          "Engineered for high availability and deterministic production telemetry.",
        conclusion:
          conclusion.trim() ||
          "Deployed across enterprise production workloads with full observability.",
        seo:
          metaTitle.trim() ||
          metaDescription.trim() ||
          metaKeywords.trim() ||
          canonicalUrl.trim()
            ? {
                metaTitle: metaTitle.trim() || undefined,
                metaDescription: metaDescription.trim() || undefined,
                metaKeywords: metaKeywords.trim() || undefined,
                canonicalUrl: canonicalUrl.trim() || undefined,
              }
            : undefined,
      },
      sections: cleanedSections,
    };

    try {
      setIsSaving(true);
      const saved = editPostId
        ? await updateBlog(editPostId, payload)
        : await createBlog(payload);
      onSaved(saved);
    } catch (err: any) {
      setError(err?.message || "Failed to save publication to Neon PostgreSQL.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingPost) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center pt-28 pb-20 text-slate-600 font-mono text-xs gap-2.5">
        <Loader2 className="w-4 h-4 animate-spin text-[#FA6400]" />
        <span>Loading publication into Editorial Studio...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col items-center justify-center pt-28 pb-20 px-4 text-center">
        <AlertCircle className="w-10 h-10 text-rose-500 mb-3" />
        <h1 className="text-xl font-bold font-['Space_Grotesk'] text-slate-950 mb-2">
          Unable to Open Publication
        </h1>
        <p className="text-sm text-slate-600 mb-6 max-w-md">{loadError}</p>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-mono cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Editorial Studio</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 pt-28 sm:pt-32 pb-20 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit}>
          {/* Top Page Header Bar */}
          <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Studio</span>
              </button>

              <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-black font-['Space_Grotesk'] text-slate-950 tracking-tight">
                    {isEditing ? "Edit Publication" : "New Publication"}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-semibold">
                    <Database className="w-3 h-3" />
                    <span>Neon PostgreSQL</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Full-page normal view editor with live reader preview
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              {/* Mobile Write / Preview Toggle */}
              <div className="flex lg:hidden items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setMobileView("edit")}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    mobileView === "edit"
                      ? "bg-slate-950 text-white font-semibold"
                      : "text-slate-600"
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView("preview")}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    mobileView === "preview"
                      ? "bg-slate-950 text-white font-semibold"
                      : "text-slate-600"
                  }`}
                >
                  Preview
                </button>
              </div>

              <button
                type="button"
                onClick={onCancel}
                className="hidden sm:inline-flex px-4 py-2 rounded-full text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#FA6400] via-[#FF5500] to-[#E60038] hover:brightness-110 shadow-[0_6px_20px_rgba(250,100,0,0.28)] transition-all cursor-pointer disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>{isEditing ? "Save Changes" : "Publish Now"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Main 2-Column Editorial Page Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: NORMAL EDITOR (7 Cols) */}
            <div
              className={`lg:col-span-7 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden ${
                mobileView === "preview" ? "hidden lg:block" : "block"
              }`}
            >
              {/* Section Tabs */}
              <div className="px-5 sm:px-7 py-3.5 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar bg-slate-50/70">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("basics");
                    setPreviewMode("card");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === "basics"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>1. Headline &amp; Cover</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("narrative");
                    setPreviewMode("article");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === "narrative"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>2. Executive Story</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("sections");
                    setPreviewMode("article");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === "sections"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>3. Deep-Dive Sections ({sections.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("seo");
                    setPreviewMode("article");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === "seo"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>4. SEO &amp; Meta</span>
                </button>
              </div>

              <div className="p-5 sm:p-7 space-y-5">
                {error && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {activeTab === "basics" && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Publication Title *
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter a clear, compelling engineering title..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-base font-semibold font-['Space_Grotesk'] text-slate-950 placeholder:text-slate-400 focus:border-[#FA6400] focus:bg-white focus:ring-2 focus:ring-[#FA6400]/15 focus:outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Engineering Category
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {BLOG_CATEGORIES.map((cat) => {
                          const active = category === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCategory(cat)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                                active
                                  ? "bg-gradient-to-r from-[#FA6400] to-[#E60038] text-white border-transparent shadow-sm font-semibold"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Summary / Card Excerpt *
                      </label>
                      <textarea
                        rows={3}
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="A concise 2-line abstract shown on the blog directory card..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#FA6400] focus:bg-white focus:ring-2 focus:ring-[#FA6400]/15 focus:outline-none transition-all leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Cover Artwork
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-2.5">
                        {IMAGE_PRESETS.map((preset) => {
                          const selected = image === preset.url;
                          return (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() => setImage(preset.url)}
                              className={`group relative rounded-xl overflow-hidden aspect-[16/10] border-2 transition-all cursor-pointer ${
                                selected
                                  ? "border-[#FA6400] ring-2 ring-[#FA6400]/30 scale-[1.02]"
                                  : "border-slate-200 opacity-75 hover:opacity-100"
                              }`}
                              title={preset.label}
                            >
                              <img
                                src={preset.url}
                                alt={preset.label}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-0.5 text-[9px] font-medium text-white truncate">
                                {preset.label}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={async (e) => {
                          e.preventDefault();
                          const file = e.dataTransfer.files?.[0];
                          if (!file) return;
                          try {
                            setError(null);
                            const dataUrl = await compressImageFileToDataUrl(file);
                            setImage(dataUrl);
                          } catch (err: any) {
                            setError(err?.message || "Failed to process dropped image.");
                          }
                        }}
                        className="flex flex-col sm:flex-row gap-2 p-2.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 hover:border-[#FA6400] transition-colors"
                      >
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer shrink-0 transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload from Device</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCoverImageUpload}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          value={image.startsWith("data:") ? "" : image}
                          onChange={(e) => setImage(e.target.value)}
                          placeholder={
                            image.startsWith("data:")
                              ? "Custom uploaded image active (or paste URL to replace)"
                              : "Or paste image URL / drag & drop image here..."
                          }
                          className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 focus:border-[#FA6400] focus:outline-none"
                        />
                        {image.startsWith("data:") && (
                          <button
                            type="button"
                            onClick={() => setImage(IMAGE_PRESETS[0].url)}
                            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium cursor-pointer shrink-0"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Read Time
                        </label>
                        <input
                          type="text"
                          value={readTime}
                          onChange={(e) => setReadTime(e.target.value)}
                          placeholder="6 min read"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Publish Date
                        </label>
                        <input
                          type="text"
                          value={publishDate}
                          onChange={(e) => setPublishDate(e.target.value)}
                          placeholder="DEC 10, 2026"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Metrics Highlight
                        </label>
                        <input
                          type="text"
                          value={metricsHighlight}
                          onChange={(e) => setMetricsHighlight(e.target.value)}
                          placeholder="99.99% Uptime • < 5ms"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Topic Tags
                      </label>
                      <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-1.5">
                        {tags.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800 shadow-xs"
                          >
                            <span className="text-[#FA6400]">#</span>
                            {t}
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(t)}
                              className="text-slate-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                              aria-label={`Remove tag ${t}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          value={tagDraft}
                          onChange={(e) => setTagDraft(e.target.value)}
                          onKeyDown={handleTagKeyDown}
                          onBlur={handleAddTag}
                          placeholder="Add tag & press Enter..."
                          className="flex-1 min-w-[140px] px-2 py-1 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFeatured(!featured)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        featured
                          ? "bg-amber-50 border-amber-300 shadow-xs"
                          : "bg-slate-50 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-left">
                        <Sparkles
                          className={`w-4 h-4 ${
                            featured ? "text-[#FA6400]" : "text-slate-400"
                          }`}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-900 block">
                            Pin as Featured Publication
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Displays as the hero spotlight banner on the blog directory
                          </span>
                        </div>
                      </div>
                      <div
                        className={`w-10 h-6 rounded-full p-0.5 transition-colors ${
                          featured ? "bg-[#FA6400]" : "bg-slate-300"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                            featured ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </div>
                    </button>
                  </div>
                )}

                {activeTab === "narrative" && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Executive Lead Paragraph *
                      </label>
                      <textarea
                        rows={4}
                        value={lead}
                        onChange={(e) => setLead(e.target.value)}
                        placeholder="Write the opening architectural overview for readers..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#FA6400] focus:bg-white focus:ring-2 focus:ring-[#FA6400]/15 focus:outline-none leading-relaxed"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Key Engineering Takeaways
                        </label>
                        <button
                          type="button"
                          onClick={handleAddTakeaway}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Point</span>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {takeaways.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#FA6400] shrink-0" />
                            <input
                              type="text"
                              value={item}
                              onChange={(e) =>
                                handleTakeawayChange(idx, e.target.value)
                              }
                              placeholder={`Takeaway #${idx + 1}...`}
                              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:border-[#FA6400] focus:bg-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveTakeaway(idx)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Remove point"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Architecture Note Callout
                      </label>
                      <textarea
                        rows={3}
                        value={architectureNote}
                        onChange={(e) => setArchitectureNote(e.target.value)}
                        placeholder="Highlighted engineering note or system design insight..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#FA6400] focus:bg-white focus:outline-none leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Executive Conclusion
                      </label>
                      <textarea
                        rows={3}
                        value={conclusion}
                        onChange={(e) => setConclusion(e.target.value)}
                        placeholder="Final production outcome or closing takeaway..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#FA6400] focus:bg-white focus:outline-none leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                {activeTab === "sections" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        Write normal paragraphs separated by a blank line. No formatting code needed.
                      </p>
                      <button
                        type="button"
                        onClick={handleAddSection}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Section</span>
                      </button>
                    </div>

                    {sections.length === 0 ? (
                      <div className="py-10 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">
                        <p className="text-xs text-slate-500 mb-3">
                          No deep-dive sections added yet.
                        </p>
                        <button
                          type="button"
                          onClick={handleAddSection}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-medium cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add First Section</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {sections.map((sec, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-700 flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <input
                                type="text"
                                value={sec.subheading}
                                onChange={(e) =>
                                  handleSectionChange(idx, "subheading", e.target.value)
                                }
                                placeholder="Section heading..."
                                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-900 focus:border-[#FA6400] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveSection(idx)}
                                className="p-2 rounded-xl text-rose-600 hover:bg-rose-100 cursor-pointer"
                                title="Remove section"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <textarea
                              rows={4}
                              value={sec.paragraphs.join("\n\n")}
                              onChange={(e) =>
                                handleSectionChange(idx, "paragraphs", e.target.value)
                              }
                              placeholder="Write section paragraphs in plain text..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 focus:border-[#FA6400] focus:outline-none leading-relaxed"
                            />

                            {/* Optional Section Image */}
                            <div className="pt-2 border-t border-slate-200/80 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                                  <ImageIcon className="w-3.5 h-3.5 text-[#FA6400]" />
                                  <span>Section Image (Optional)</span>
                                </span>
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium cursor-pointer transition-colors">
                                    <Upload className="w-3 h-3" />
                                    <span>{sec.image ? "Replace Image" : "Upload Image"}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleSectionImageUpload(idx, e)}
                                      className="hidden"
                                    />
                                  </label>
                                  {sec.image && (
                                    <button
                                      type="button"
                                      onClick={() => handleSectionChange(idx, "image", "")}
                                      className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-medium cursor-pointer"
                                    >
                                      Remove
                                    </button>
                                  )}
                                </div>
                              </div>

                              {sec.image ? (
                                <div className="space-y-2.5">
                                  {/* Live Image Size & Fit Controls */}
                                  <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white border border-slate-200">
                                    <div className="flex items-center gap-1">
                                      <span className="text-[10px] font-mono uppercase text-slate-500 mr-1">
                                        Size:
                                      </span>
                                      {(
                                        [
                                          { id: "small", label: "S" },
                                          { id: "medium", label: "M" },
                                          { id: "large", label: "L" },
                                          { id: "full", label: "Full" },
                                        ] as const
                                      ).map((opt) => {
                                        const currentSize = sec.imageSize || "full";
                                        const active = currentSize === opt.id;
                                        return (
                                          <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() =>
                                              handleSectionChange(idx, "imageSize", opt.id)
                                            }
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                                              active
                                                ? "bg-slate-950 text-white shadow-xs"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                            }`}
                                          >
                                            {opt.label}
                                          </button>
                                        );
                                      })}
                                    </div>

                                    <div className="flex items-center gap-1">
                                      <span className="text-[10px] font-mono uppercase text-slate-500 mr-1">
                                        Fit:
                                      </span>
                                      {(
                                        [
                                          { id: "contain", label: "Full Banner" },
                                          { id: "cover", label: "Crop" },
                                        ] as const
                                      ).map((fitOpt) => {
                                        const currentFit = sec.imageFit || "contain";
                                        const active = currentFit === fitOpt.id;
                                        return (
                                          <button
                                            key={fitOpt.id}
                                            type="button"
                                            onClick={() =>
                                              handleSectionChange(idx, "imageFit", fitOpt.id)
                                            }
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                                              active
                                                ? "bg-[#FA6400] text-white shadow-xs"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                            }`}
                                          >
                                            {fitOpt.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div
                                    className={`rounded-xl overflow-hidden border border-slate-200 bg-white mx-auto transition-all duration-200 ${
                                      sec.imageSize === "small"
                                        ? "w-[45%]"
                                        : sec.imageSize === "medium"
                                        ? "w-[65%]"
                                        : sec.imageSize === "large"
                                        ? "w-[85%]"
                                        : "w-full"
                                    }`}
                                  >
                                    <img
                                      src={sec.image}
                                      alt={sec.imageCaption || sec.subheading}
                                      className={`w-full transition-all duration-200 ${
                                        (sec.imageFit || "contain") === "contain"
                                          ? "h-auto object-contain"
                                          : "max-h-48 object-cover"
                                      }`}
                                    />
                                    <input
                                      type="text"
                                      value={sec.imageCaption || ""}
                                      onChange={(e) =>
                                        handleSectionChange(idx, "imageCaption", e.target.value)
                                      }
                                      placeholder="Optional image caption..."
                                      className="w-full px-3 py-2 text-xs text-slate-700 border-t border-slate-200 focus:outline-none"
                                    />
                                  </div>
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  value=""
                                  onChange={(e) =>
                                    handleSectionChange(idx, "image", e.target.value)
                                  }
                                  placeholder="Or paste an image URL for this section..."
                                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 focus:border-[#FA6400] focus:outline-none"
                                />
                              )}
                            </div>

                            {/* Optional Backlinks / Reference Links */}
                            <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                                  <Link2 className="w-3.5 h-3.5 text-[#FA6400]" />
                                  <span>Backlinks &amp; Reference Links (Optional)</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAddSectionLink(idx)}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium cursor-pointer transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add Backlink</span>
                                </button>
                              </div>

                              {(sec.links || []).length > 0 && (
                                <div className="space-y-2">
                                  {(sec.links || []).map((lnk, lIdx) => (
                                    <div
                                      key={lIdx}
                                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-white border border-slate-200 items-center"
                                    >
                                      <input
                                        type="text"
                                        value={lnk.label}
                                        onChange={(e) =>
                                          handleUpdateSectionLink(idx, lIdx, "label", e.target.value)
                                        }
                                        placeholder="Anchor text (e.g., VRPI Cloud Services)"
                                        className="sm:col-span-4 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
                                      />
                                      <input
                                        type="text"
                                        value={lnk.url}
                                        onChange={(e) =>
                                          handleUpdateSectionLink(idx, lIdx, "url", e.target.value)
                                        }
                                        placeholder="https://example.com or /services"
                                        className="sm:col-span-5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
                                      />
                                      <select
                                        value={lnk.rel || "dofollow"}
                                        onChange={(e) =>
                                          handleUpdateSectionLink(idx, lIdx, "rel", e.target.value)
                                        }
                                        className="sm:col-span-2 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-700 focus:border-[#FA6400] focus:outline-none"
                                        title="SEO Link Attribute"
                                      >
                                        <option value="dofollow">Dofollow</option>
                                        <option value="nofollow">Nofollow</option>
                                        <option value="sponsored">Sponsored</option>
                                      </select>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveSectionLink(idx, lIdx)}
                                        className="sm:col-span-1 p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer flex items-center justify-center"
                                        title="Remove backlink"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "seo" && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold block">
                        Google Search (SERP) Live Preview
                      </span>
                      <div className="text-xs text-emerald-700 font-mono truncate">
                        {canonicalUrl.trim() ||
                          `https://vrpitechsolutions.com/blog/${editPostId || "your-article-slug"}`}
                      </div>
                      <div className="text-base sm:text-lg font-semibold text-blue-700 leading-snug line-clamp-1">
                        {metaTitle.trim() || title.trim() || "Publication Meta Title"}
                      </div>
                      <div className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {metaDescription.trim() ||
                          summary.trim() ||
                          "Meta description will appear here in Google search results."}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Meta Title (SEO Title Tag)
                        </label>
                        <span
                          className={`text-[11px] font-mono ${
                            (metaTitle || title).length > 65
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {(metaTitle || title).length} / 60 chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                        placeholder={title || "Custom SEO title (defaults to Publication Title)"}
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:border-[#FA6400] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Meta Description
                        </label>
                        <span
                          className={`text-[11px] font-mono ${
                            (metaDescription || summary).length > 165
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {(metaDescription || summary).length} / 160 chars
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={metaDescription}
                        onChange={(e) => setMetaDescription(e.target.value)}
                        placeholder={summary || "Custom SEO description (defaults to Summary)"}
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none leading-relaxed"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Meta Keywords (Comma Separated)
                        </label>
                        <input
                          type="text"
                          value={metaKeywords}
                          onChange={(e) => setMetaKeywords(e.target.value)}
                          placeholder={tags.join(", ") || "AI, Cloud, Architecture"}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Canonical URL (Optional)
                        </label>
                        <input
                          type="text"
                          value={canonicalUrl}
                          onChange={(e) => setCanonicalUrl(e.target.value)}
                          placeholder="https://vrpitechsolutions.com/blog/..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Tab Navigation & Save Bar */}
                <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Bookmark className="w-3.5 h-3.5 text-[#FA6400]" />
                    <span>
                      Saves directly to <strong className="text-slate-700">Neon PostgreSQL</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 ml-auto">
                    <button
                      type="button"
                      onClick={onCancel}
                      className="px-4 py-2 rounded-full text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#FA6400] via-[#FF5500] to-[#E60038] hover:brightness-110 shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSaving ? "Saving..." : isEditing ? "Save Changes" : "Publish Now"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: STICKY LIVE READER PREVIEW (5 Cols) */}
            <div
              className={`lg:col-span-5 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto pr-1 space-y-4 ${
                mobileView === "preview" ? "block" : "hidden lg:block"
              }`}
            >
              <div className="flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Eye className="w-4 h-4 text-[#FA6400]" />
                  <span>Live Reader Preview</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Normal View
                </span>

                <div className="flex items-center p-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-mono shadow-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("card")}
                    className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                      previewMode === "card"
                        ? "bg-slate-950 text-white font-semibold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("article")}
                    className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                      previewMode === "article"
                        ? "bg-slate-950 text-white font-semibold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Article
                  </button>
                </div>
              </div>

              {/* Card Preview */}
              {/* Card Preview (shown in Card mode) */}
              {previewMode === "card" && (
              <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-lg">
                <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                  <img
                    src={image || IMAGE_PRESETS[0].url}
                    alt={title || "Cover preview"}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-slate-950/85 text-white border border-white/15">
                    {category}
                  </span>
                  {featured && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-[#FA6400] text-white shadow">
                      Featured
                    </span>
                  )}
                  {metricsHighlight && (
                    <div className="absolute bottom-3 left-3 right-3 px-3 py-1.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 text-[11px] font-mono text-emerald-400 truncate">
                      {metricsHighlight}
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {readTime || "5 min read"}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {publishDate || "DEC 2026"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 leading-snug mb-2">
                    {title.trim() || "Your Publication Title Appears Here"}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {summary.trim() ||
                      "Write a brief summary on the left to preview how readers will see your publication card."}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {tags.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              )}

              {/* Lead & Takeaways Preview */}
              {/* Lead, Takeaways & Sections Preview (shown at top in Article mode) */}
              {previewMode === "article" && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#E65100] font-bold block mb-1">
                    Executive Lead
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {lead.trim() ||
                      "Your opening narrative paragraph will preview cleanly here as you type."}
                  </p>
                </div>

                {takeaways.some((t) => t.trim()) && (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-2">
                      Key Takeaways
                    </span>
                    <ul className="space-y-1.5">
                      {takeaways
                        .filter((t) => t.trim())
                        .map((t, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-slate-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{t}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {/* Deep-Dive Sections Live Preview */}
                {sections.some(
                  (s) =>
                    s.subheading.trim() ||
                    s.paragraphs.some((p) => p.trim()) ||
                    s.image ||
                    (s.links && s.links.length > 0)
                ) && (
                  <div className="pt-3 border-t border-slate-100 space-y-4">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block">
                      Article Sections Preview
                    </span>

                    {sections.map((sec, sIdx) => (
                      <div key={sIdx} className="space-y-2.5">
                        {sec.subheading.trim() && (
                          <h4 className="text-sm font-bold font-['Space_Grotesk'] text-slate-950">
                            {sec.subheading}
                          </h4>
                        )}

                        {sec.paragraphs
                          .filter((p) => p.trim())
                          .map((pText, pIdx) => (
                            <p
                              key={pIdx}
                              className="text-xs text-slate-600 leading-relaxed"
                            >
                              {pText}
                            </p>
                          ))}

                        {sec.image && (
                          <figure
                            className={`rounded-xl overflow-hidden border border-slate-200 bg-slate-50 mx-auto transition-all duration-200 ${
                              sec.imageSize === "small"
                                ? "w-[45%]"
                                : sec.imageSize === "medium"
                                ? "w-[65%]"
                                : sec.imageSize === "large"
                                ? "w-[85%]"
                                : "w-full"
                            }`}
                          >
                            <img
                              src={sec.image}
                              alt={sec.imageCaption || sec.subheading}
                              className={`w-full transition-all duration-200 ${
                                (sec.imageFit || "contain") === "contain"
                                  ? "h-auto object-contain"
                                  : "max-h-36 object-cover"
                              }`}
                            />
                            {sec.imageCaption && (
                              <figcaption className="px-2.5 py-1.5 text-[10px] font-mono text-slate-500 border-t border-slate-200 bg-white">
                                {sec.imageCaption}
                              </figcaption>
                            )}
                          </figure>
                        )}

                        {sec.links &&
                          sec.links.some((l) => l.label.trim() && l.url.trim()) && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {sec.links
                                .filter((l) => l.label.trim() && l.url.trim())
                                .map((lnk, lIdx) => (
                                  <span
                                    key={lIdx}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#E65100] text-[10px] font-medium"
                                  >
                                    <span>{lnk.label}</span>
                                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                  </span>
                                ))}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

