import type { Metadata } from "next";

import { absoluteUrl, siteConfig } from "@/lib/seo/site";
import type { BlogPostMeta, BlogPostSummary } from "@/lib/blog/types";

export function getBlogPostUrl(slug: string): string {
  return absoluteUrl(`/blog/${slug}`);
}

export function getBlogIndexOgImagePath(): string {
  return "/api/og/blog";
}

export function getBlogPostOgImagePath(slug: string): string {
  return `/api/og/blog/${slug}`;
}

export function getBlogCategoryUrl(categorySlug: string): string {
  return absoluteUrl(`/blog/category/${categorySlug}`);
}

export function buildBlogPostMetadata(post: BlogPostMeta): Metadata {
  const url = getBlogPostUrl(post.slug);
  const ogImage = post.ogImage
    ? absoluteUrl(post.ogImage)
    : absoluteUrl(getBlogPostOgImagePath(post.slug));

  return {
    title: { absolute: `${post.title} | Cladly Blog` },
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
      siteName: siteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [ogImage],
      site: siteConfig.twitterHandle,
    },
  };
}

export function buildBlogIndexMetadata(): Metadata {
  const title = "Cladly Blog | Link in Bio Tips & Guides";
  const description =
    "Expert guides on link-in-bio tools, Instagram bio links, audience growth, and conversion tips for anyone building their presence online.";
  const ogImage = absoluteUrl(getBlogIndexOgImagePath());

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absoluteUrl("/blog") },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/blog"),
      type: "website",
      siteName: siteConfig.name,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildBlogPostingJsonLd(post: BlogPostMeta) {
  const url = getBlogPostUrl(post.slug);
  const image = post.ogImage
    ? absoluteUrl(post.ogImage)
    : absoluteUrl(getBlogPostOgImagePath(post.slug));

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: post.author,
    },
    description: post.description,
    url,
    image,
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/apple-touch-icon.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };
}

export function buildBlogBreadcrumbJsonLd(post: BlogPostSummary) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: absoluteUrl("/blog"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: getBlogPostUrl(post.slug),
      },
    ],
  };
}

export function buildBlogIndexJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Cladly Blog",
      description:
        "Link in bio tips, tool comparisons, and audience growth guides.",
      url: absoluteUrl("/blog"),
    },
  ];
}

export function buildBlogCategoryMetadata(
  categoryName: string,
  categorySlug: string,
): Metadata {
  const title = `${categoryName} | Cladly Blog`;
  const description = `Browse ${categoryName.toLowerCase()} articles on link-in-bio tools, social growth, and getting discovered online from the Cladly Blog.`;
  const ogImage = absoluteUrl(getBlogIndexOgImagePath());

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: getBlogCategoryUrl(categorySlug) },
    openGraph: {
      title,
      description,
      url: getBlogCategoryUrl(categorySlug),
      type: "website",
      siteName: siteConfig.name,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
