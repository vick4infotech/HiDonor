import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RequestDemoForm } from "@/components/features/request-demo-form";

export default function RequestDemoPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Request a demo</CardTitle>
          <CardDescription>
            Tell us your sector and fundraising context. This MVP saves the form locally and shows a success
            toast.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RequestDemoForm />
        </CardContent>
      </Card>
    </div>
  );
}
