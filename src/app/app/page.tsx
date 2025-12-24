import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AppHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start a new fundraising workflow, manage your doc library, or review saved checklists.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>New workflow</CardTitle>
            <CardDescription>Sector + donor call + docs → outputs.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/app/new">Start</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Doc library</CardTitle>
            <CardDescription>Upload policies, profiles, budgets, M&E frameworks.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/app/library">Manage docs</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checklists</CardTitle>
            <CardDescription>Review readiness scores and fix plans.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/app/checklists">View checklists</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
