"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Globe,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Image as ImageIcon,
  Plus,
  Trash2,
  Tag,
} from "lucide-react";
import {
  type PageSeoConfig,
  type CustomMetaTag,
  DEFAULT_PAGE_SEO,
  fetchAllPageSeo,
  upsertPageSeo,
  deletePageSeo,
} from "@/lib/seoService";

const BUILTIN_KEYS = new Set(DEFAULT_PAGE_SEO.map((p) => p.pageKey));

export default function SiteSeoManager() {
  const [pages, setPages] = useState<PageSeoConfig[]>(DEFAULT_PAGE_SEO);
  const [selectedKey, setSelectedKey] = useState<string>("home");
  const [form, setForm] = useState<PageSeoConfig>(DEFAULT_PAGE_SEO[0]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // New Custom Route Modal state
  const [isAddingRoute, setIsAddingRoute] = useState(false);
  const [newRouteLabel, setNewRouteLabel] = useState("");
  const [newRoutePath, setNewRoutePath] = useState("");

  const loadSeo = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchAllPageSeo();
      if (data.length > 0) {
        setPages(data);
        const current = data.find((p) => p.pageKey === selectedKey) || data[0];
        setSelectedKey(current.pageKey);
        setForm(current);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load SEO settings from Neon PostgreSQL.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedKey]);

  useEffect(() => {
    loadSeo();
  }, []);

  const handleSelectPage = (page: PageSeoConfig) => {
    setSelectedKey(page.pageKey);
    setForm(page);
    setSavedNotice(null);
    setError(null);
  };

  const handleCreateCustomPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRouteLabel.trim() || !newRoutePath.trim()) return;

    const cleanPath = newRoutePath.trim().startsWith("/")
      ? newRoutePath.trim()
      : `/${newRoutePath.trim()}`;
    const key = cleanPath
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `custom-${Date.now()}`;

    const newConfig: PageSeoConfig = {
      pageKey: key,
      pageLabel: newRouteLabel.trim(),
      routePath: cleanPath,
      metaTitle: `${newRouteLabel.trim()} | VRPI TECH SOLUTIONS`,
      metaDescription:
        "Enterprise digital engineering, AI systems, and scalable cloud architecture by VRPI Tech Solutions.",
      metaKeywords: "VRPI Tech Solutions, Digital Engineering",
      ogImage: "https://vrpitechsolutions.com/og-image.png",
      robots: "index, follow",
      canonicalUrl: `https://vrpitechsolutions.com${cleanPath}`,
      customTags: [],
    };

    try {
      setIsSaving(true);
      const saved = await upsertPageSeo(newConfig);
      setPages((prev) => [...prev.filter((p) => p.pageKey !== saved.pageKey), saved]);
      setSelectedKey(saved.pageKey);
      setForm(saved);
      setIsAddingRoute(false);
      setNewRouteLabel("");
      setNewRoutePath("");
      setSavedNotice(`Added SEO control for ${saved.routePath}.`);
    } catch (err: any) {
      setError(err?.message || "Failed to add custom page route.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCustomPage = async (pageKey: string) => {
    try {
      setIsSaving(true);
      await deletePageSeo(pageKey);
      const remaining = pages.filter((p) => p.pageKey !== pageKey);
      setPages(remaining);
      const fallback = remaining[0] || DEFAULT_PAGE_SEO[0];
      setSelectedKey(fallback.pageKey);
      setForm(fallback);
      setSavedNotice("Removed custom route SEO configuration.");
    } catch (err: any) {
      setError(err?.message || "Failed to delete custom route.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCustomTag = () => {
    setForm((prev) => ({
      ...prev,
      customTags: [...(prev.customTags || []), { name: "", content: "" }],
    }));
  };

  const handleUpdateCustomTag = (
    idx: number,
    field: keyof CustomMetaTag,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      customTags: (prev.customTags || []).map((t, i) =>
        i === idx ? { ...t, [field]: value } : t
      ),
    }));
  };

  const handleRemoveCustomTag = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      customTags: (prev.customTags || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (!form.metaTitle.trim() || !form.metaDescription.trim()) {
      setError("Meta Title and Meta Description cannot be empty.");
      return;
    }

    try {
      setIsSaving(true);
      const updated = await upsertPageSeo({
        ...form,
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        metaKeywords: form.metaKeywords.trim(),
        ogImage: form.ogImage.trim() || "https://vrpitechsolutions.com/og-image.png",
        robots: form.robots || "index, follow",
        canonicalUrl: form.canonicalUrl?.trim() || "",
        customTags: (form.customTags || []).filter(
          (t) => t.name.trim() && t.content.trim()
        ),
      });

      setPages((prev) =>
        prev.map((p) => (p.pageKey === updated.pageKey ? updated : p))
      );
      setForm(updated);
      setSavedNotice(`Saved SEO & Meta Tags for ${updated.pageLabel}.`);
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err: any) {
      setError(err?.message || "Failed to save SEO settings.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center gap-2.5 text-xs font-mono text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#FA6400]" />
        <span>Loading site SEO &amp; meta tags from Neon PostgreSQL...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: ALL PAGES LIST (4 Cols) */}
      <div className="lg:col-span-4 bg-slate-50/80 border border-slate-200 rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-200/80">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
            All Pages ({pages.length})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAddingRoute(!isAddingRoute)}
              className="text-xs font-mono text-[#E65100] hover:text-[#FA6400] inline-flex items-center gap-1 font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Page</span>
            </button>
            <button
              type="button"
              onClick={loadSeo}
              className="text-xs font-mono text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              title="Reload SEO settings"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Add Custom Route Form */}
        {isAddingRoute && (
          <form
            onSubmit={handleCreateCustomPage}
            className="p-3 rounded-2xl bg-white border border-orange-200 space-y-2"
          >
            <input
              type="text"
              value={newRouteLabel}
              onChange={(e) => setNewRouteLabel(e.target.value)}
              placeholder="Page Name (e.g., Careers)"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-[#FA6400]"
              required
            />
            <input
              type="text"
              value={newRoutePath}
              onChange={(e) => setNewRoutePath(e.target.value)}
              placeholder="Route Path (e.g., /careers)"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono focus:outline-none focus:border-[#FA6400]"
              required
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setIsAddingRoute(false)}
                className="px-2.5 py-1 rounded-lg text-[11px] bg-slate-100 text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-slate-950 text-white cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5 max-h-[65vh] overflow-y-auto pr-0.5">
          {pages.map((page) => {
            const active = page.pageKey === selectedKey;
            const isCustom = !BUILTIN_KEYS.has(page.pageKey);
            return (
              <div
                key={page.pageKey}
                onClick={() => handleSelectPage(page)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && handleSelectPage(page)}
                className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? "bg-slate-950 text-white border-slate-950 shadow-md"
                    : "bg-white text-slate-800 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-bold font-['Space_Grotesk'] truncate">
                    {page.pageLabel}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        active
                          ? "bg-white/15 text-amber-300"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {page.routePath}
                    </span>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCustomPage(page.pageKey);
                        }}
                        className="p-1 rounded-md text-rose-400 hover:text-rose-600 cursor-pointer"
                        title="Delete custom route"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <p
                  className={`text-[11px] truncate ${
                    active ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {page.metaTitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT: SEO EDITOR & LIVE GOOGLE PREVIEW (8 Cols) */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#FA6400]" />
              <h2 className="text-lg sm:text-xl font-black font-['Space_Grotesk'] text-slate-950">
                {form.pageLabel} — SEO &amp; Meta Tags
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Route: <code className="font-mono text-[#E65100]">{form.routePath}</code>
            </p>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#FA6400] via-[#FF5500] to-[#E60038] hover:brightness-110 shadow-md transition-all cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save SEO Settings</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {savedNotice && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Live Google Search Snippet Preview */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
            <Search className="w-3.5 h-3.5 text-[#FA6400]" />
            <span>Live Google Search (SERP) Preview</span>
          </div>
          <div className="text-xs text-emerald-700 font-mono truncate">
            {form.canonicalUrl?.trim() ||
              `https://vrpitechsolutions.com${form.routePath === "/" ? "" : form.routePath}`}
          </div>
          <div className="text-base sm:text-lg font-semibold text-blue-700 leading-snug line-clamp-1">
            {form.metaTitle || "Page Meta Title"}
          </div>
          <div className="text-xs text-slate-600 leading-relaxed line-clamp-2">
            {form.metaDescription || "Page meta description preview..."}
          </div>
        </div>

        {/* Meta Title */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Meta Title *
            </label>
            <span
              className={`text-[11px] font-mono ${
                form.metaTitle.length > 65 ? "text-amber-600" : "text-emerald-600"
              }`}
            >
              {form.metaTitle.length} / 60 chars
            </span>
          </div>
          <input
            type="text"
            value={form.metaTitle}
            onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
            placeholder="Enter SEO page title..."
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:border-[#FA6400] focus:bg-white focus:outline-none"
            required
          />
        </div>

        {/* Meta Description */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Meta Description *
            </label>
            <span
              className={`text-[11px] font-mono ${
                form.metaDescription.length > 165
                  ? "text-amber-600"
                  : "text-emerald-600"
              }`}
            >
              {form.metaDescription.length} / 160 chars
            </span>
          </div>
          <textarea
            rows={3}
            value={form.metaDescription}
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            placeholder="Enter concise SEO meta description..."
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none leading-relaxed"
            required
          />
        </div>

        {/* Meta Keywords & Robots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Meta Keywords (Comma Separated)
            </label>
            <input
              type="text"
              value={form.metaKeywords}
              onChange={(e) => setForm({ ...form, metaKeywords: e.target.value })}
              placeholder="Digital Engineering, AI, Cloud..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Robots Indexing Tag
            </label>
            <select
              value={form.robots || "index, follow"}
              onChange={(e) => setForm({ ...form, robots: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
            >
              <option value="index, follow">index, follow (Public Search)</option>
              <option value="noindex, follow">noindex, follow (Hide Page, Follow Links)</option>
              <option value="noindex, nofollow">noindex, nofollow (Private / Hidden)</option>
            </select>
          </div>
        </div>

        {/* Canonical URL & Open Graph Image */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Canonical URL
            </label>
            <input
              type="text"
              value={form.canonicalUrl || ""}
              onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
              placeholder={`https://vrpitechsolutions.com${form.routePath}`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-[#FA6400]" />
              <span>Open Graph Image URL</span>
            </label>
            <input
              type="text"
              value={form.ogImage}
              onChange={(e) => setForm({ ...form, ogImage: e.target.value })}
              placeholder="https://vrpitechsolutions.com/og-image.png"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Custom Meta Tags */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#FA6400]" />
              <span>Custom Meta Tags (Optional)</span>
            </span>
            <button
              type="button"
              onClick={handleAddCustomTag}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Meta Tag</span>
            </button>
          </div>

          {(form.customTags || []).length > 0 && (
            <div className="space-y-2">
              {(form.customTags || []).map((tag, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={tag.name}
                    onChange={(e) =>
                      handleUpdateCustomTag(idx, "name", e.target.value)
                    }
                    placeholder="name (e.g., author or og:type)"
                    className="col-span-5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={tag.content}
                    onChange={(e) =>
                      handleUpdateCustomTag(idx, "content", e.target.value)
                    }
                    placeholder="content value..."
                    className="col-span-6 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:border-[#FA6400] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomTag(idx)}
                    className="col-span-1 p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer flex justify-center"
                    title="Remove meta tag"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
