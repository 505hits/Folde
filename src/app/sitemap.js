import { blogPosts } from "@/lib/blog";
import { blogPostsFr } from "@/lib/blog-fr";
import { blogPostsEs } from "@/lib/blog-es";
import { PAGE_SLUGS, absolute, blogPath, designPath, pagePath } from "@/lib/routes.mjs";
import { articleAlternates, designAlternates, pageAlternates } from "@/lib/seo";
import { DESIGNS } from "@/lib/design-catalog.mjs";
import { TOPIC_KEYS, TOPIC_UPDATED } from "@/lib/topic-content";
import { legalComplete } from "@/lib/legal";

// Bump a page's date when its content changes; Google ignores lastmod values that never match reality.
const LAST_MODIFIED = { home: "2026-11-26", collections: "2026-12-30", packages: "2026-11-26", landing: TOPIC_UPDATED, ...Object.fromEntries(TOPIC_KEYS.map((key) => [key, TOPIC_UPDATED])) };
const DEFAULT_MODIFIED = "2026-10-21";

// Only canonical, indexable 200 URLs, each with its hreflang alternates.
export default function sitemap() {
  const pages = [];
  for (const key of Object.keys(PAGE_SLUGS)) {
    if (["legal", "privacy", "terms"].includes(key) && !legalComplete()) continue;
    for (const locale of ["en", "fr", "es"]) {
      if (PAGE_SLUGS[key][locale] === undefined) continue;
      pages.push({
        url: absolute(pagePath(locale, key)),
        lastModified: new Date(LAST_MODIFIED[key] || DEFAULT_MODIFIED),
        changeFrequency: key === "home" || key === "blog" ? "weekly" : "monthly",
        priority: key === "home" ? 1 : key === "landing" || TOPIC_KEYS.includes(key) ? 0.9 : 0.7,
        alternates: { languages: pageAlternates(locale, key).languages },
      });
    }
  }
  const posts = [["en", blogPosts], ["fr", blogPostsFr], ["es", blogPostsEs]].flatMap(([locale, list]) =>
    list.filter((post) => post.indexable !== false).map((post) => {
      const alt = articleAlternates(locale, post);
      return {
        url: absolute(blogPath(locale, post.slug)),
        lastModified: new Date(post.dateModified || post.datePublished || "2026-09-28"),
        changeFrequency: "monthly",
        priority: post.original ? 0.8 : 0.6,
        ...(alt.languages ? { alternates: { languages: alt.languages } } : {}),
      };
    })
  );
  const designs = DESIGNS.flatMap(({ id }) => ["en", "fr", "es"].map((locale) => ({
    url: absolute(designPath(locale, id)),
    lastModified: new Date(LAST_MODIFIED.collections),
    changeFrequency: "monthly",
    priority: 0.5,
    alternates: { languages: designAlternates(locale, id).languages },
  })));
  return [...pages, ...designs, ...posts];
}
