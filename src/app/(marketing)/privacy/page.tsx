import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Privacy</CardTitle>
          <CardDescription>Simple, local-first MVP.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            This MVP stores your work locally in your browser (localStorage). There is no user account and no
            database.
          </p>
          <p>
            If you provide an AI API key, Hidonor will send the donor call text and the text content of any
            uploaded .txt/.md documents to the configured AI provider to generate outputs. PDFs are not parsed
            in this MVP.
          </p>
          <p>
            Only use public institutional donor information. Do not upload sensitive personal data.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
