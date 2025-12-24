import { Badge } from "@/components/ui/badge";
import { SECTORS } from "@/lib/constants";

export function SectorChips() {
  return (
    <div className="flex flex-wrap gap-2">
      {SECTORS.map((s) => (
        <Badge key={s} variant="muted">
          {s}
        </Badge>
      ))}
    </div>
  );
}
