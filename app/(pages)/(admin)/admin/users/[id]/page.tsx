import { UserDetailView } from "@/components/admin/users/user-detail-view";

type AdminUserPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminUserPage({ params }: AdminUserPageProps) {
  const { id } = await params;
  return <UserDetailView userId={id} />;
}
