import { AppNav } from "@/components/layout/app-nav";
import { Footer } from "@/components/layout/footer";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <AppNav />
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      <Footer />
    </div>
  );
}
