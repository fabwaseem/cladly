import { BlogPostDetailView } from "@/components/admin/blog/blog-post-detail-view";

type AdminBlogEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminBlogEditPage({
  params,
}: AdminBlogEditPageProps) {
  const { id } = await params;
  return <BlogPostDetailView postId={id} />;
}
