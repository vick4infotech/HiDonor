import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Terms</CardTitle>
          <CardDescription>Use responsibly.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            Hidonor is a drafting and readiness tool. You are responsible for verifying donor requirements and
            ensuring submissions are accurate and compliant.
          </p>
          <p>
            This MVP does not perform uncontrolled web scraping or attempt to identify private individual donors.
            It is designed for public institutional donor information and your own NGO documents.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
