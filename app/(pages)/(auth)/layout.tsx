export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center px-6 py-16">
      <div className="pointer-events-none absolute inset-0 clad-hero-glow" aria-hidden />
      <div className="relative flex w-full justify-center">{children}</div>
    </div>
  );
}
