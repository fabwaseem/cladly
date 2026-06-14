import { PageDetailView } from "@/components/admin/pages/page-detail-view";

type AdminPageDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminPageDetailPage({
  params,
}: AdminPageDetailPageProps) {
  const { id } = await params;
  return <PageDetailView pageId={id} />;
}
