import { notFound } from "next/navigation";
import Home from "@/app/page";
import Collections from "@/app/collections/page";
import DesignPage from "@/components/DesignPage";
import { designById } from "@/lib/design-catalog.mjs";
import Packages from "@/app/packages/page";
import Approach from "@/app/approach/page";
import Story from "@/app/story/page";
import BlogIndex from "@/app/blog/page";
import BlogArticle from "@/app/blog/[slug]/page";
import Checkout from "@/app/checkout/page";
import Dashboard from "@/app/dashboard/page";
import Success from "@/app/success/page";
import TopicPage from "@/components/TopicPage";
import { TOPIC_KEYS, topicContent } from "@/lib/topic-content";
import LandingPage from "@/components/LandingPage";
import LegalPage from "@/components/LegalPage";
import { legalComplete } from "@/lib/legal";
import AffiliateLanding from "@/components/affiliates/AffiliateLanding";
import AffiliateDashboard from "@/components/affiliates/AffiliateDashboard";
import { PAGE_SLUGS, absolute, blogPath, pagePath } from "@/lib/routes.mjs";
import { OG_IMAGE, articleAlternates, designMetadata, pageAlternates } from "@/lib/seo";

const PRIVATE = ["checkout", "dashboard", "success", "affiliate-dashboard"];
const OG_LOCALE = { fr: "fr_FR", es: "es_ES", en: "en_US" };

export function resolveRoute(locale, segments = [], getPost) {
  if (!segments.length) return { type: "page", key: "home" };
  if (segments.length === 1) {
    const [slug] = segments;
    if (PRIVATE.includes(slug)) return { type: "private", key: slug };
    const key = Object.keys(PAGE_SLUGS).find((k) => k !== "home" && PAGE_SLUGS[k][locale] === slug);
    if (key) return { type: "page", key };
  }
  if (segments.length === 2 && segments[0] === PAGE_SLUGS.collections[locale] && designById(segments[1])) return { type: "design", id: segments[1] };
  if (segments.length === 2 && segments[0] === "blog" && getPost(segments[1])) return { type: "article", slug: segments[1] };
  return null;
}

export function localizedMetadata(locale, segments, getPost, pageMetadata) {
  const route = resolveRoute(locale, segments, getPost);
  if (!route) return { robots: { index: false } };
  const alternateLocale = Object.values(OG_LOCALE).filter((l) => l !== OG_LOCALE[locale]);
  if (route.type === "private") {
    const page = pageMetadata[route.key];
    return { ...page, robots: { index: false, follow: false } };
  }
  if (route.type === "design") return designMetadata(locale, designById(route.id));
  if (route.type === "article") {
    const post = getPost(route.slug);
    const url = absolute(blogPath(locale, post.slug));
    return {
      title: `${post.metaTitle || post.title} | FOLDÈ`,
      description: post.description,
      alternates: articleAlternates(locale, post),
      robots: post.indexable === false ? { index: false, follow: true } : undefined,
      openGraph: { title: post.title, description: post.description, type: "article", locale: OG_LOCALE[locale], alternateLocale, url, images: [post.heroImage] },
      twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [post.heroImage] },
    };
  }
  const topic = TOPIC_KEYS.includes(route.key) && topicContent[locale][route.key];
  const page = topic ? { title: topic.metaTitle, description: topic.description } : pageMetadata[route.key];
  const url = absolute(pagePath(locale, route.key));
  const hidden = ["legal", "privacy", "terms"].includes(route.key) && !legalComplete();
  return {
    ...(hidden ? { robots: { index: false, follow: true } } : {}),
    title: { absolute: page.title },
    description: page.description,
    alternates: pageAlternates(locale, route.key),
    openGraph: { title: page.title, description: page.description, type: "website", siteName: "FOLDÈ Wedding", locale: OG_LOCALE[locale], alternateLocale, url, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [OG_IMAGE.url] },
  };
}

export function renderLocalized(locale, segments, getPost) {
  const route = resolveRoute(locale, segments, getPost);
  if (!route) notFound();
  if (route.type === "article") return <BlogArticle locale={locale} params={Promise.resolve({ slug: route.slug })} />;
  if (route.type === "design") return <DesignPage id={route.id} locale={locale} />;
  if (TOPIC_KEYS.includes(route.key)) return <TopicPage topic={route.key} locale={locale} />;
  switch (route.key) {
    case "home": return <Home locale={locale} />;
    case "collections": return <Collections locale={locale} />;
    case "packages": return <Packages locale={locale} />;
    case "approach": return <Approach locale={locale} />;
    case "story": return <Story locale={locale} />;
    case "blog": return <BlogIndex locale={locale} />;
    case "landing": return <LandingPage locale={locale} />;
    case "checkout": return <Checkout locale={locale} />;
    case "dashboard": return <Dashboard locale={locale} />;
    case "success": return <Success locale={locale} />;
    case "affiliates": return <AffiliateLanding locale={locale} />;
    case "affiliate-dashboard": return <AffiliateDashboard locale={locale} />;
    case "legal": case "privacy": case "terms": return <LegalPage kind={route.key} locale={locale} />;
    default: notFound();
  }
}
