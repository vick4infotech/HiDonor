"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { SECTORS } from "@/lib/constants";
import { useLocalStorageState } from "@/lib/storage/use-local-storage";

const LeadSchema = z.object({
  name: z.string().min(2, "Name is required"),
  org: z.string().min(2, "Organization is required"),
  email: z.string().email("Valid email required"),
  country: z.string().min(2, "Country is required"),
  sectors: z.array(z.string()).min(1, "Select at least one sector"),
  message: z.string().min(8, "Add a short message"),
});

type Lead = z.infer<typeof LeadSchema>;

export function RequestDemoForm() {
  const [leads, setLeads] = useLocalStorageState<Lead[]>("hidonor:leads", []);
  const form = useForm<Lead>({
    resolver: zodResolver(LeadSchema),
    defaultValues: {
      name: "",
      org: "",
      email: "",
      country: "",
      sectors: [],
      message: "",
    },
  });

  const sectors = form.watch("sectors");

  function toggleSector(s: string) {
    const current = new Set(form.getValues("sectors"));
    if (current.has(s)) current.delete(s);
    else current.add(s);
    form.setValue("sectors", Array.from(current), { shouldValidate: true });
  }

  async function onSubmit(values: Lead) {
    const next = [...leads, values];
    setLeads(next);
    toast.success("Request received", {
      description: "Saved locally for this MVP. We'll follow up from the details you provided.",
    });
    form.reset();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name" error={form.formState.errors.name?.message}>
          <Input {...form.register("name")} placeholder="Jane Doe" />
        </Field>
        <Field label="Organization" error={form.formState.errors.org?.message}>
          <Input {...form.register("org")} placeholder="Example NGO" />
        </Field>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <Input {...form.register("email")} placeholder="name@org.org" />
        </Field>
        <Field label="Country" error={form.formState.errors.country?.message}>
          <Input {...form.register("country")} placeholder="Nigeria" />
        </Field>
      </div>

      <Field label="Sectors" error={form.formState.errors.sectors?.message}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline">
              {sectors.length ? `${sectors.length} selected` : "Select sectors"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {SECTORS.map((s) => (
              <DropdownMenuCheckboxItem
                key={s}
                checked={sectors.includes(s)}
                onCheckedChange={() => toggleSector(s)}
              >
                {s}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                form.setValue("sectors", SECTORS.slice(0, 3), { shouldValidate: true });
              }}
            >
              Quick pick (3)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Field>

      <Field label="Message" error={form.formState.errors.message?.message}>
        <Textarea
          {...form.register("message")}
          placeholder="What do you want to fundraise for? Any donor priorities or regions?"
        />
      </Field>

      <div className="flex items-center gap-3">
        <Button type="submit">Submit request</Button>
        <div className="text-sm text-muted-foreground">
          Stored locally for this MVP (no backend).
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        {error ? <span className="text-xs text-destructive">{error}</span> : null}
      </div>
      {children}
    </div>
  );
}
