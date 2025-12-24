"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { ChecklistItem, ChecklistStatus } from "@/lib/schemas";
import type { EvidenceHit } from "@/lib/scoring";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/features/status-pill";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const statuses: ChecklistStatus[] = ["Met", "Partial", "Missing"];

function iconFor(status: ChecklistStatus) {
  if (status === "Met") return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  if (status === "Partial") return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  return <XCircle className="h-4 w-4 text-rose-500" />;
}

export function ChecklistTable({
  checklist,
  evidenceById,
  statusById,
  doneById,
  onChangeStatus,
  onToggleDone,
}: {
  checklist: ChecklistItem[];
  evidenceById: Record<string, EvidenceHit | undefined>;
  statusById: Record<string, ChecklistStatus>;
  doneById: Record<string, boolean>;
  onChangeStatus: (id: string, next: ChecklistStatus) => void;
  onToggleDone: (id: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border">
      <div className="grid grid-cols-12 gap-0 border-b bg-muted px-4 py-2 text-xs font-medium text-muted-foreground">
        <div className="col-span-5">Requirement</div>
        <div className="col-span-4">Evidence</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-1 text-right">Done</div>
      </div>

      {checklist.map((item) => {
        const status = statusById[item.id] ?? "Missing";
        const evidence = evidenceById[item.id]?.snippet ?? "Not found";
        return (
          <div
            key={item.id}
            className={cn(
              "grid grid-cols-12 gap-0 px-4 py-3 text-sm",
              "border-b last:border-b-0"
            )}
          >
            <div className="col-span-5 space-y-1">
              <div className="flex items-center gap-2">
                {iconFor(status)}
                <div className="font-medium">{item.description}</div>
              </div>
              <div className="text-xs text-muted-foreground">
                Required: {item.evidence_needed}
              </div>
            </div>

            <div className="col-span-4 pr-4 text-xs text-muted-foreground">
              {evidence.length > 220 ? evidence.slice(0, 220) + "…" : evidence}
            </div>

            <div className="col-span-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" className="h-9 w-full justify-between">
                    <StatusPill status={status} />
                    <span className="text-xs text-muted-foreground">{item.weight}%</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {statuses.map((s) => (
                    <DropdownMenuItem key={s} onSelect={() => onChangeStatus(item.id, s)}>
                      {s}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => onChangeStatus(item.id, "Missing")}>
                    Reset
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="col-span-1 flex justify-end">
              <input
                type="checkbox"
                className="mt-2 h-4 w-4 accent-primary"
                checked={Boolean(doneById[item.id])}
                onChange={() => onToggleDone(item.id)}
                aria-label="Mark done"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
