"use client";

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Sparkles,
  ArrowRight,
  Clock,
  Calendar,
  ExternalLink,
  Tag,
  CheckCircle2,
  Terminal,
} from "lucide-react";
import { useReducedMotion } from "@/providers/ReducedMotionProvider";
import {
  type BlogPost,
  DEFAULT_BLOG_POSTS,
  fetchAllBlogs,
} from "@/lib/blogService";

export type { BlogPost };
export const BLOG_POSTS = DEFAULT_BLOG_POSTS;

const CATEGORIES = [
  "All Publications",
  "AI & Agentic Systems",
  "Distributed Cloud",
  "Zero-Trust Security",
  "Fintech & High-Throughput",
] as const;

export default function BlogSection() {
  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [selectedCategory, setSelectedCategory] = useState<string>("All Publications");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    fetchAllBlogs()
      .then((data) => {
        if (data.length > 0) setPosts(data);
      })
      .catch(() => {
        // Fallback to default posts if offline
      });
  }, []);

  const filteredPosts =
    selectedCategory === "All Publications"
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  const featuredPost = filteredPosts.find((p) => p.featured) || filteredPosts[0];
  const gridPosts = filteredPosts.filter((p) => p.id !== featuredPost?.id);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim().includes("@")) {
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
    }
  };

  return (
    <section
      id="blog"
      className="relative w-full bg-[#080B10] text-white py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden font-sans border-t border-white/[0.08]"
      aria-label="VRPI Blog and Technical Engineering Publications"
    >
      {/* Background Ambient Atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[300px] bg-[#E60038]/[0.06] rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[300px] bg-[#FA6400]/[0.05] rounded-full blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-2 h-10 rounded-full bg-gradient-to-b from-[#FA6400] to-[#E60038]" />
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FA6400] block">
                  TECHNICAL INSIGHTS &amp; ENGINEERING PAPERS
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-['Space_Grotesk'] tracking-tight text-white">
                  Engineering Blog
                </h2>
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl pl-5 mt-2 leading-relaxed">
              Architectural deep-dives, production post-mortems, and research notes authored directly by our principal engineers and AI researchers.
            </p>
          </div>

          {/* Interactive Category Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? "bg-white text-black font-semibold border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                      : "bg-white/[0.04] text-slate-400 border-white/10 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* FEATURED FLAGSHIP ARTICLE (Bento Top)                        */}
        {/* ============================================================ */}
        {featuredPost && (
          <motion.a
            href={`#/blog/${featuredPost.id}`}
            target="_blank"
            rel="noopener noreferrer"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 25 }}
            whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="group relative block rounded-3xl overflow-hidden border border-white/[0.12] bg-[#0c1017] hover:border-white/30 transition-all duration-500 shadow-2xl mb-8 cursor-pointer no-underline text-inherit"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] lg:min-h-[420px]">
              {/* Left Column: Visual Media with atmospheric glow */}
              <div className="lg:col-span-5 relative overflow-hidden min-h-[240px] lg:min-h-full">
                <img
                  src={featuredPost.image}
                  alt={`Architecture visualization for ${featuredPost.title}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 brightness-[0.85] group-hover:brightness-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-[#FA6400] text-black shadow-lg">
                    FEATURED PUBLICATION
                  </span>
                </div>
                {featuredPost.metricsHighlight && (
                  <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-black/70 backdrop-blur-md border border-white/15 text-xs font-mono text-emerald-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{featuredPost.metricsHighlight}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Editorial Overview & Author Credential */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400 mb-3">
                    <span className="text-[#FA6400] font-semibold">{featuredPost.category}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredPost.readTime}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {featuredPost.publishDate}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-white group-hover:text-amber-200 transition-colors leading-tight mb-3">
                    {featuredPost.title}
                  </h3>

                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 font-normal">
                    {featuredPost.summary}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {featuredPost.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-white/[0.05] border border-white/10 text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Publication Meta & Read CTA */}
                <div className="flex items-center justify-between pt-5 border-t border-white/10">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-white font-medium">VRPI Engineering Publication</span>
                  </div>

                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.08] group-hover:bg-white text-white group-hover:text-black text-xs font-mono font-semibold tracking-wider transition-all duration-300">
                    <span>OPEN IN NEW PAGE</span>
                    <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </div>
            </div>
          </motion.a>
        )}

        {/* ============================================================ */}
        {/* SECONDARY ARTICLE GRID (3-Column Layout)                     */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {gridPosts.map((post, idx) => (
            <motion.a
              key={post.id}
              href={`#/blog/${post.id}`}
              target="_blank"
              rel="noopener noreferrer"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 30 }}
              whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col justify-between rounded-3xl overflow-hidden border border-white/[0.08] bg-[#0c1017]/80 hover:bg-[#10141f] hover:border-white/25 transition-all duration-300 shadow-lg cursor-pointer block no-underline text-inherit"
            >
              {/* Card Image */}
              <div className="relative aspect-[16/9] overflow-hidden">
                <img
                  src={post.image}
                  alt={`Technical publication graphic for ${post.title}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 brightness-90 group-hover:brightness-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c1017] via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider bg-black/70 backdrop-blur-md border border-white/10 text-white font-medium">
                  {post.category}
                </span>
                {post.metricsHighlight && (
                  <span className="absolute bottom-2 right-3 text-[10px] font-mono text-emerald-400 bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-500/30">
                    {post.metricsHighlight.split("•")[0]}
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-2">
                    <Clock className="w-3 h-3" />
                    <span>{post.readTime}</span>
                    <span>•</span>
                    <span>{post.publishDate}</span>
                  </div>

                  <h4 className="text-lg font-bold font-['Space_Grotesk'] text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug mb-2.5">
                    {post.title}
                  </h4>

                  <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 leading-relaxed mb-4">
                    {post.summary}
                  </p>
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-400">
                    VRPI Systems Research
                  </span>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] group-hover:bg-white text-white group-hover:text-black transition-all text-xs font-mono">
                    <span>Open</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </motion.a>
          ))}
        </div>

        {/* ============================================================ */}
        {/* ENGINEERING DISPATCH NEWSLETTER STRIP                        */}
        {/* ============================================================ */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-r from-[#170a14] via-[#0d1017] to-[#1a0e08] p-6 sm:p-8 lg:p-10 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6"
        >
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-mono text-[#FA6400] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>VRPI ARCHITECTURE DISPATCH</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-['Space_Grotesk'] text-white tracking-tight">
              Get peer-reviewed systems architecture briefs every fortnight.
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2">
              No sales pitches. Straightforward production benchmarks, distributed systems analyses, and sovereign AI architectures.
            </p>
          </div>

          <div className="w-full lg:w-auto min-w-[320px]">
            {newsletterSubscribed ? (
              <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Confirmed. Welcome to the VRPI Architecture Dispatch.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="engineer@enterprise.com"
                  required
                  className="px-4 py-3 rounded-xl bg-black/60 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FA6400] flex-1 min-w-0"
                />
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#FA6400] to-[#E60038] text-white font-mono text-xs font-bold uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-md cursor-pointer whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
