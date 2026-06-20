import { Feed } from "feed";

import { getAllPosts } from "@/lib/blog/posts";
import { getBlogPostUrl } from "@/lib/blog/metadata";
import { siteConfig } from "@/lib/seo/site";

export async function buildBlogRssFeed(): Promise<string> {
  const posts = (await getAllPosts()).slice(0, 20);

  const feed = new Feed({
    title: "Cladly Blog",
    description:
      "Link in bio tips, tool comparisons, and audience growth guides for everyone building online.",
    id: `${siteConfig.url}/blog`,
    link: `${siteConfig.url}/blog`,
    language: "en",
    favicon: `${siteConfig.url}/favicon-32x32.png`,
    copyright: `Copyright ${new Date().getFullYear()} Cladly`,
    feedLinks: {
      rss: `${siteConfig.url}/blog/rss.xml`,
    },
  });

  for (const post of posts) {
    feed.addItem({
      title: post.title,
      id: getBlogPostUrl(post.slug),
      link: getBlogPostUrl(post.slug),
      description: post.description,
      author: [{ name: post.author }],
      date: new Date(post.publishedAt),
      category: [{ name: post.category }],
    });
  }

  return feed.rss2();
}
