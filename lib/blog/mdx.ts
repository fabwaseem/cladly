import { compileMDX } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { getMdxComponents } from "@/components/blog/mdx-components";
import { rehypeInternalLinks } from "@/lib/blog/rehype-internal-links";
import { extractTocFromMarkdown } from "@/lib/blog/toc";
import type { BlogPost, CompiledBlogPost } from "@/lib/blog/types";

export async function compileBlogPost(post: BlogPost): Promise<CompiledBlogPost> {
  const toc = extractTocFromMarkdown(post.content);

  const { content } = await compileMDX({
    source: post.content,
    components: getMdxComponents(),
    options: {
      parseFrontmatter: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug, rehypeInternalLinks],
      },
    },
  });

  const { content: _content, ...meta } = post;

  return {
    ...meta,
    content,
    toc,
  };
}
