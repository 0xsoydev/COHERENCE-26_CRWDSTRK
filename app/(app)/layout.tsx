import { Sidebar } from "@/components/layout/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] relative">
      {/* ── Subtle light background tint ── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {/* Top-left teal wash */}
        <div className="absolute -top-48 -left-48 h-[700px] w-[700px] rounded-full bg-teal-400/[0.08] blur-[160px]" />
        {/* Right slate-blue wash */}
        <div className="absolute top-1/3 -right-64 h-[600px] w-[600px] rounded-full bg-blue-400/[0.06] blur-[140px]" />
        {/* Bottom center cyan wash */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-cyan-400/[0.05] blur-[120px]" />
      </div>

      <Sidebar />
      {/* pt-14 on mobile accounts for the fixed mobile top bar height */}
      <main className="flex-1 pt-14 md:pt-0 md:pl-64">
        <div className="min-h-[100dvh]">{children}</div>
      </main>
    </div>
  );
}
