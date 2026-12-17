import React, { useState, useEffect } from "react";
import Navbar, { type AppPage } from "@/components/Navbar";
import Hero from "@/components/Hero";
import TechBentoGrid from "@/components/TechBentoGrid";
import Services from "@/components/Services";
import ServicesPage from "@/components/ServicesPage";
import BlogPage from "@/components/BlogPage";
import BlogPostPage from "@/components/BlogPostPage";
import { BLOG_POSTS } from "@/components/BlogSection";
import AboutSection from "@/components/AboutSection";
import AboutPage from "@/components/AboutPage";
import ContactPage from "@/components/ContactPage";
import ThankYouPage from "@/components/ThankYouPage";
import PrivacyPolicyPage from "@/components/PrivacyPolicyPage";
import TermsPage from "@/components/TermsPage";
import EditorPage from "@/components/EditorPage";
import NotFoundPage from "@/components/NotFoundPage";
import CookieBanner from "@/components/CookieBanner";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import PageTransitionBar from "@/components/PageTransitionBar";
import Footer from "@/components/Footer";
import { ReducedMotionProvider } from "@/providers/ReducedMotionProvider";
import { LenisProvider } from "@/providers/LenisProvider";
import { usePageMetadata } from "@/lib/head";
import { trackPageView, initAnalytics } from "@/lib/analytics";
import { navigateTo } from "@/lib/router";
import { fetchAllPageSeo } from "@/lib/seoService";

function getActiveRoutePath(pathname: string, hash: string): string {
  // Support legacy #/... URLs by stripping the leading #
  if (hash && hash.startsWith("#/")) {
    return hash.slice(1);
  }
  return pathname || "/";
}

function getBlogIdFromPath(routePath: string): string | null {
  const parts = routePath.replace(/^\/+/, "").split("/").filter(Boolean);
  if (parts[0] && parts[0].toLowerCase() === "blog" && parts[1]) {
    return parts[1].split("?")[0].trim();
  }
  return null;
}

function getEditorSubRoute(
  routePath: string
): { mode: "new" | "edit" | null; postId: string | null } {
  const parts = routePath.replace(/^\/+/, "").split("/").filter(Boolean);
  if (parts[0]?.toLowerCase() !== "editor") {
    return { mode: null, postId: null };
  }
  if (parts[1]?.toLowerCase() === "new") {
    return { mode: "new", postId: null };
  }
  if (parts[1]?.toLowerCase() === "edit" && parts[2]) {
    return { mode: "edit", postId: parts[2].split("?")[0].trim() };
  }
  return { mode: null, postId: null };
}

function resolvePageFromPath(routePath: string): AppPage {
  const clean = routePath.replace(/^\/+/, "").toLowerCase();
  if (clean === "" || clean === "hero" || clean === "projects" || clean === "ecosystem" || clean === "why-vrpi") {
    return "home";
  }
  if (clean.startsWith("service")) return "services";
  if (clean.startsWith("blog")) return "blog";
  if (clean.startsWith("about")) return "about";
  if (clean.startsWith("contact")) return "contact";
  if (clean.startsWith("thank-you")) return "thank-you";
  if (clean.startsWith("privacy")) return "privacy";
  if (clean.startsWith("terms")) return "terms";
  if (clean.startsWith("editor")) return "editor";
  if (clean.startsWith("404")) return "404";
  return "404";
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    if (typeof window !== "undefined") {
      const path = getActiveRoutePath(window.location.pathname, window.location.hash);
      return resolvePageFromPath(path);
    }
    return "home";
  });

  const [blogPostId, setBlogPostId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const path = getActiveRoutePath(window.location.pathname, window.location.hash);
      return getBlogIdFromPath(path);
    }
    return null;
  });

  const [editorRoute, setEditorRoute] = useState<{
    mode: "new" | "edit" | null;
    postId: string | null;
  }>(() => {
    if (typeof window !== "undefined") {
      const path = getActiveRoutePath(window.location.pathname, window.location.hash);
      return getEditorSubRoute(path);
    }
    return { mode: null, postId: null };
  });

  const [isNavigating, setIsNavigating] = useState(false);

  // Set default homepage metadata
  usePageMetadata({
    title: "VRPI TECH SOLUTIONS — Engineering the Digital Future",
    description:
      "We turn complexity into working software. Full-stack digital engineering partner building intelligent digital products, scalable software platforms, and cloud infrastructure.",
    canonical: "https://vrpitechsolutions.com/",
  });

  // Normalize legacy #/... URLs on initial load & initialize analytics
  useEffect(() => {
    if (window.location.hash && window.location.hash.startsWith("#/")) {
      const cleanPath = window.location.hash.slice(1);
      window.history.replaceState({}, "", cleanPath);
    }
    initAnalytics(false);
    trackPageView(window.location.pathname || "/");
    fetchAllPageSeo().catch(() => {});
  }, []);

  // Keep state in sync with History API (popstate), hashchange, and internal <a> clicks
  useEffect(() => {
    const syncRoute = () => {
      setIsNavigating(true);
      const path = getActiveRoutePath(window.location.pathname, window.location.hash);
      const resolved = resolvePageFromPath(path);
      const detectedBlogId = getBlogIdFromPath(path);

      setCurrentPage(resolved);
      setBlogPostId(detectedBlogId);
      setEditorRoute(getEditorSubRoute(path));
      trackPageView(path || "/");

      setTimeout(() => setIsNavigating(false), 280);
    };

    const handleInternalLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.origin !== window.location.origin) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      if (href.startsWith("/")) {
        e.preventDefault();
        navigateTo(href);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    document.addEventListener("click", handleInternalLinkClick);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
      document.removeEventListener("click", handleInternalLinkClick);
    };
  }, []);

  const handleNavigate = (page: AppPage, targetId?: string) => {
    setIsNavigating(true);
    setBlogPostId(null);
    setCurrentPage(page);

    if (page === "services") {
      navigateTo("/services");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "blog") {
      navigateTo("/blog");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "about") {
      navigateTo("/about");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "contact") {
      navigateTo("/contact");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "thank-you") {
      navigateTo("/thank-you");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "privacy") {
      navigateTo("/privacy");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "terms") {
      navigateTo("/terms");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (page === "editor") {
      navigateTo("/editor");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      if (targetId && targetId !== "hero") {
        navigateTo(`/${targetId}`);
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }, 60);
      } else {
        navigateTo("/");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    setTimeout(() => setIsNavigating(false), 280);
  };

  const activeBlogPost = blogPostId
    ? BLOG_POSTS.find((p) => p.id.toLowerCase() === blogPostId.toLowerCase()) || null
    : null;

  return (
    <ReducedMotionProvider>
      <LenisProvider>
        {/* Route Loading Transition Bar */}
        <PageTransitionBar isLoading={isNavigating} />

        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>

        {/* Global Navigation with active pill state */}
        <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

        <main id="main-content" className="flex-1 flex flex-col w-full min-h-screen">
          {currentPage === "services" ? (
            <ServicesPage onNavigateHome={() => handleNavigate("home", "hero")} />
          ) : currentPage === "blog" ? (
            blogPostId ? (
              <BlogPostPage
                post={activeBlogPost}
                postId={blogPostId}
                onNavigateBack={() => handleNavigate("blog")}
                onNavigateHome={() => handleNavigate("home", "hero")}
              />
            ) : (
              <BlogPage onNavigateHome={() => handleNavigate("home", "hero")} />
            )
          ) : currentPage === "about" ? (
            <AboutPage onNavigateHome={() => handleNavigate("home", "hero")} />
          ) : currentPage === "contact" ? (
            <ContactPage onNavigateHome={() => handleNavigate("home", "hero")} />
          ) : currentPage === "thank-you" ? (
            <ThankYouPage
              onNavigateHome={() => handleNavigate("home", "hero")}
              onNavigateBlog={() => handleNavigate("blog")}
            />
          ) : currentPage === "privacy" ? (
            <PrivacyPolicyPage onNavigateHome={() => handleNavigate("home", "hero")} />
          ) : currentPage === "terms" ? (
            <TermsPage onNavigateHome={() => handleNavigate("home", "hero")} />
          ) : currentPage === "editor" ? (
            <EditorPage
              editorMode={editorRoute.mode}
              editPostId={editorRoute.postId}
              onNavigateHome={() => handleNavigate("home", "hero")}
              onNavigateBlog={() => handleNavigate("blog")}
            />
          ) : currentPage === "404" ? (
            <NotFoundPage
              onNavigateHome={() => handleNavigate("home", "hero")}
              onNavigatePage={(p) => handleNavigate(p as AppPage)}
            />
          ) : (
            <>
              <Hero />
              <TechBentoGrid />
              <Services onViewFullPage={() => handleNavigate("services")} />
              <AboutSection onViewFullPage={() => handleNavigate("about")} />
            </>
          )}
        </main>

        {/* Sticky Mobile CTA Bar (Mobile only) */}
        <StickyMobileCTA
          currentPage={currentPage}
          onNavigateContact={() => handleNavigate("contact")}
        />

        {/* Compliant Cookie Banner */}
        <CookieBanner onNavigatePrivacy={() => handleNavigate("privacy")} />

        <Footer />
      </LenisProvider>
    </ReducedMotionProvider>
  );
}
