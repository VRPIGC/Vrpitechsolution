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
} from "lucide-react";
import {
  type PageSeoConfig,
  DEFAULT_PAGE_SEO,
  fetchAllPageSeo,
  upsertPageSeo,
} from "@/lib/seoService";

export default function SiteSeoManager() {
  const [pages, setPages] = useState<PageSeoConfig[]>(DEFAULT_PAGE_SEO);
  const [selectedKey, setSelectedKey] = useState<string>("home");
  const [form, setForm] = useState<PageSeoConfig>(DEFAULT_PAGE_SEO[0]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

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
        ogImage: form.ogImage.trim() || "https://vrpisc.com/og-image.png",
      });

      setPages((prev) =>
        prev.map((p) => (p.pageKey === updated.pageKey ? updated : p))
      );
      setForm(updated);
      setSavedNotice(`Saved SEO meta tags for ${updated.pageLabel}.`);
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
      {/* LEFT: PAGE LIST (4 Cols) */}
      <div className="lg:col-span-4 bg-slate-50/80 border border-slate-200 rounded-3xl p-4 space-y-2">
        <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-200/80">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
            Website Pages ({pages.length})
          </span>
          <button
            type="button"
            onClick={loadSeo}
            className="text-xs font-mono text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
            title="Reload SEO settings"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Sync</span>
          </button>
        </div>

        <div className="space-y-1.5">
          {pages.map((page) => {
            const active = page.pageKey === selectedKey;
            return (
              <button
                key={page.pageKey}
                type="button"
                onClick={() => handleSelectPage(page)}
                className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? "bg-slate-950 text-white border-slate-950 shadow-md"
                    : "bg-white text-slate-800 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-bold font-['Space_Grotesk']">
                    {page.pageLabel}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      active
                        ? "bg-white/15 text-amber-300"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {page.routePath}
                  </span>
                </div>
                <p
                  className={`text-[11px] truncate ${
                    active ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {page.metaTitle}
                </p>
              </button>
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
            https://vrpitechsolutions.com{form.routePath === "/" ? "" : form.routePath}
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

        {/* Meta Keywords & OG Image */}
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
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-[#FA6400]" />
              <span>Open Graph Image URL</span>
            </label>
            <input
              type="text"
              value={form.ogImage}
              onChange={(e) => setForm({ ...form, ogImage: e.target.value })}
              placeholder="https://vrpisc.com/og-image.png"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:border-[#FA6400] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
