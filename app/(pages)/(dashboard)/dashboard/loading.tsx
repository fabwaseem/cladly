export default function DashboardLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-clad-accent/25 border-t-clad-accent"
        aria-hidden
      />
    </div>
  );
}
