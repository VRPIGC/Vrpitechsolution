"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Database,
  Search,
  Sparkles,
  AlertCircle,
  Loader2,
  ShieldCheck,
  ArrowLeft,
  Calendar,
  Clock,
  RefreshCw,
  Globe,
  FileText,
} from "lucide-react";
import { usePageMetadata } from "@/lib/head";
import { loginEditor, useEditorAuth } from "@/lib/editorAuth";
import {
  type BlogPost,
  BLOG_CATEGORIES,
  fetchAllBlogs,
  deleteBlog,
} from "@/lib/blogService";
import BlogEditorPage from "@/components/BlogEditorPage";
import SiteSeoManager from "@/components/SiteSeoManager";
import { navigateTo } from "@/lib/router";

interface EditorPageProps {
  editorMode?: "new" | "edit" | null;
  editPostId?: string | null;
  onNavigateHome?: () => void;
  onNavigateBlog?: () => void;
}

export default function EditorPage({
  editorMode = null,
  editPostId = null,
  onNavigateHome,
  onNavigateBlog,
}: EditorPageProps) {
  usePageMetadata({
    title: "Editorial Portal — VR PI TECH SOLUTIONS LLP",
    description:
      "Authorized editorial portal for managing VRPI engineering publications in Neon PostgreSQL.",
  });

  const { isEditor, session, logout } = useEditorAuth();

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard state
  const [studioTab, setStudioTab] = useState<"publications" | "seo">("publications");
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [deletingPost, setDeletingPost] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadBlogs = useCallback(async () => {
    if (!isEditor) return;
    try {
      setIsLoading(true);
      setDbError(null);
      const data = await fetchAllBlogs();
      setPosts(data);
    } catch (err: any) {
      setDbError(err?.message || "Failed to load publications from Neon PostgreSQL.");
    } finally {
      setIsLoading(false);
    }
  }, [isEditor]);

  useEffect(() => {
    if (isEditor && !editorMode) {
      loadBlogs();
    }
  }, [isEditor, editorMode, loadBlogs]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    await new Promise((resolve) => setTimeout(resolve, 350));
    const result = loginEditor(username, password);
    setIsLoggingIn(false);

    if (!result.success) {
      setLoginError(result.error || "Authentication failed.");
    } else {
      setPassword("");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPost) return;
    try {
      setIsDeleting(true);
      await deleteBlog(deletingPost.id);
      setDeletingPost(null);
      await loadBlogs();
    } catch (err: any) {
      setDbError(err?.message || "Failed to delete publication.");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredPosts = posts.filter((post) => {
    const matchesCat =
      selectedCategory === "All" || post.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  // ============================================================================
  // UNAUTHENTICATED: EDITOR LOGIN PORTAL
  // ============================================================================
  if (!isEditor) {
    return (
      <div className="w-full min-h-screen bg-[#07090D] text-slate-100 flex flex-col items-center justify-center px-4 sm:px-6 pt-32 pb-20 relative overflow-hidden font-sans">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-[#FA6400]/[0.08] rounded-full blur-[160px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-[#E60038]/[0.08] rounded-full blur-[150px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative z-10 w-full max-w-md bg-white/[0.04] backdrop-blur-2xl border border-white/15 rounded-3xl p-6 sm:p-9 shadow-[0_25px_60px_rgba(0,0,0,0.75)]"
        >
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FA6400]/15 border border-[#FA6400]/30 text-[#FFA040] text-[11px] font-mono font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>EDITORIAL ACCESS</span>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-xs font-mono text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black font-['Space_Grotesk'] text-white tracking-tight mb-2">
            Editor Sign In
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
            Authenticate to publish, edit, or delete engineering publications in Neon PostgreSQL.
          </p>

          {loginError && (
            <div
              className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="editor-email"
                className="block text-xs font-mono uppercase text-slate-300 mb-1.5 font-semibold"
              >
                Editor Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="editor-email"
                  type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="editor@vrpigroup.co.in"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FA6400] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="editor-password"
                className="block text-xs font-mono uppercase text-slate-300 mb-1.5 font-semibold"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="editor-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FA6400] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#FA6400] via-[#FF5500] to-[#E60038] hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_25px_rgba(250,100,0,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In to Editor</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATED: FULL-PAGE BLOG EDITOR (/editor/new or /editor/edit/:id)
  // ============================================================================
  if (editorMode === "new" || (editorMode === "edit" && editPostId)) {
    return (
      <BlogEditorPage
        editPostId={editorMode === "edit" ? editPostId : null}
        onCancel={() => {
          navigateTo("/editor");
        }}
        onSaved={() => {
          navigateTo("/editor");
          loadBlogs();
        }}
      />
    );
  }

  // ============================================================================
  // AUTHENTICATED: EDITORIAL STUDIO DASHBOARD
  // ============================================================================
  return (
    <div className="w-full bg-white text-slate-900 min-h-screen pt-28 sm:pt-32 pb-20 font-sans relative">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Studio Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-semibold">
                <Database className="w-3 h-3" />
                <span>Neon PostgreSQL Connected</span>
              </span>
              <span className="text-xs font-mono text-slate-500">
                Signed in as <strong className="text-slate-800">{session?.username}</strong>
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-['Space_Grotesk'] text-slate-950 tracking-tight">
              VRPI Editorial Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadBlogs}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-60"
              title="Reload blogs from Neon PostgreSQL"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>Load Blogs</span>
            </button>

            <button
              type="button"
              onClick={onNavigateBlog}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-semibold transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Public Blog</span>
            </button>

            <button
              type="button"
              onClick={() => {
                navigateTo("/editor/new");
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#FA6400] to-[#E60038] text-white text-xs font-mono font-bold uppercase tracking-wider shadow-md hover:brightness-110 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Publication</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-mono font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Studio Mode Switcher: Publications vs Site-Wide SEO */}
        <div className="flex items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setStudioTab("publications")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer border ${
              studioTab === "publications"
                ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                : "bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Publications ({posts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setStudioTab("seo")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer border ${
              studioTab === "seo"
                ? "bg-gradient-to-r from-[#FA6400] to-[#E60038] text-white border-transparent shadow-sm"
                : "bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>SEO &amp; Meta Tags</span>
          </button>
        </div>

        {studioTab === "seo" ? (
          <SiteSeoManager />
        ) : (
          <>
        {/* DB Error Alert */}
        {dbError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{dbError}</span>
            </div>
            <button
              type="button"
              onClick={loadBlogs}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {["All", ...BLOG_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono whitespace-nowrap cursor-pointer border transition-colors ${
                  selectedCategory === cat
                    ? "bg-slate-950 text-white border-slate-950 font-bold"
                    : "bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search publications..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#FA6400]"
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2.5 text-xs font-mono text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#FA6400]" />
            <span>Loading publications from Neon PostgreSQL...</span>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-dashed border-slate-300 bg-slate-50">
            <p className="text-sm font-mono text-slate-600 mb-4">
              No publications found.
            </p>
            <button
              type="button"
              onClick={() => {
                navigateTo("/editor/new");
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-mono cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Publication</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-20 h-16 sm:w-24 sm:h-20 rounded-xl object-cover shrink-0 bg-slate-900"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 mb-1">
                      <span className="text-[#E65100] font-bold">{post.category}</span>
                      {post.featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          <Sparkles className="w-3 h-3" />
                          FEATURED
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {post.publishDate}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold font-['Space_Grotesk'] text-slate-950 truncate">
                      {post.title}
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                      {post.summary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <a
                    href={`/blog/${post.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono transition-colors no-underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      navigateTo(`/editor/edit/${post.id}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-mono transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingPost(post)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-mono transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingPost && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
          >
            <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 mb-2">
              Delete Publication?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
              This will permanently remove <strong>{deletingPost.title}</strong> from your Neon PostgreSQL database.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingPost(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-mono bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-mono font-bold uppercase bg-rose-600 hover:bg-rose-700 text-white cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Permanently</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

