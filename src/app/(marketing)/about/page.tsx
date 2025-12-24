import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Card>
        <CardHeader>
          <CardTitle>About Hidonor</CardTitle>
          <CardDescription>
            An NGO fundraising assistant built by Hicroft Technology.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-sm leading-relaxed">
          <p>
            Hidonor turns donor requirements into a structured proposal draft, compliance checklist, and a
            gap-fix plan — without over-engineering.
          </p>
          <div className="space-y-4">
            <p>Hicroft Technology is a mission driven African technology company building practical digital systems for organizations that need reliability, clarity, and measurable impact. We help NGOs, public sector teams, and growing enterprises move from manual processes to secure, scalable workflows through end to end delivery, from discovery and systems analysis to implementation, training, and long term support.</p>
            <p>Our work focuses on what matters most: tools people can actually adopt, data leaders can trust, and platforms that stay stable in real world conditions. Whether it is digital visibility, internal systems, reporting readiness, or operational automation, Hicroft delivers calm, modern solutions built to global standards and grounded in local realities.</p>
            <p>At our core, we exist to make digital transformation usable, sustainable, and outcome driven.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
