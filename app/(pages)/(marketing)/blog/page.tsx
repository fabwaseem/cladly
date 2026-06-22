import { CinematicBlogIndex } from "@/components/landing/cinematic/cinematic-blog-index";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBlogIndexJsonLd } from "@/lib/blog/metadata";
import {
  getAllPosts,
  getFeaturedPosts,
  getPaginatedPosts,
  POSTS_PER_PAGE,
} from "@/lib/blog/posts";

export const revalidate = 3600;

type BlogPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const page = Number(params.page ?? "1");
  const { posts, totalPages, currentPage } = await getPaginatedPosts(
    Number.isNaN(page) ? 1 : page,
    POSTS_PER_PAGE,
  );
  const allPosts = await getAllPosts();
  const featuredPosts = await getFeaturedPosts();
  const jsonLd = buildBlogIndexJsonLd();

  return (
    <>
      {jsonLd.map((schema) => (
        <JsonLd key={schema["@type"] as string} data={schema} />
      ))}
      <CinematicBlogIndex
        posts={posts}
        allPosts={allPosts}
        featuredPosts={featuredPosts}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}
