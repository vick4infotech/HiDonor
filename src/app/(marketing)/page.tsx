import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SectorChips } from "@/components/marketing/sector-chips";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <section className="grid gap-10 md:grid-cols-2 md:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full border bg-muted px-3 py-1 text-sm text-muted-foreground">
            Public institutional donor info only • No scraping
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            Turn donor requirements into a proposal + compliance checklist + fix plan.
          </h1>
          <p className="text-pretty text-base text-muted-foreground">
            Hidonor helps NGOs worldwide translate donor calls into structured requirements, a clean
            proposal draft, and a live checklist that scores readiness instantly.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/demo">Try Demo</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/request-demo">Request Demo</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/app">Open App</Link>
            </Button>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium">Sectors</div>
            <SectorChips />
          </div>
        </div>

        <div className="relative">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Fast, structured outputs</CardTitle>
              <CardDescription>
                Requirements JSON → proposal sections → checklist scoring.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/brand/logo.png"
                  alt="Hidonor logo"
                  width={56}
                  height={56}
                  className="rounded-2xl"
                />
                <div>
                  <div className="text-sm font-semibold">Hidonor</div>
                  <div className="text-sm text-muted-foreground">
                    MVP demo runs in mock mode when no AI key is set.
                  </div>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <Card>
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm">1. Extract</CardTitle>
                    <CardDescription className="text-xs">
                      Eligibility, geography, deadlines, checklist items.
                    </CardDescription>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm">2. Draft</CardTitle>
                    <CardDescription className="text-xs">
                      Proposal sections with evidence snippets.
                    </CardDescription>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm">3. Improve</CardTitle>
                    <CardDescription className="text-xs">
                      Live checklist + score + fix plan.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
              <div className="rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
                Privacy note: upload only your NGO documents and donor call text. No account, no database,
                local-only storage for this MVP.
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
