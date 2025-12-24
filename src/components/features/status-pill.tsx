import { Badge } from "@/components/ui/badge";
import type { ChecklistStatus } from "@/lib/schemas";

export function StatusPill({ status }: { status: ChecklistStatus }) {
  if (status === "Met") return <Badge className="bg-emerald-500 text-white">Met</Badge>;
  if (status === "Partial") return <Badge className="bg-amber-500 text-white">Partial</Badge>;
  return <Badge className="bg-rose-500 text-white">Missing</Badge>;
}
