import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({
  href = "/",
  className,
  label = "Hidonor",
}: {
  href?: string;
  className?: string;
  label?: string;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2", className)}>
      <Image
        src="/brand/logo.png"
        alt="Hidonor logo"
        width={28}
        height={28}
        className="rounded-lg"
        priority
      />
      <span className="text-sm font-semibold tracking-tight">{label}</span>
    </Link>
  );
}
