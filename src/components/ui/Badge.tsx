import { cn } from "@/lib/utils";

type BadgeVariant = "sale" | "new" | "hot" | "featured" | "default";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  sale: "bg-[#D32F2F] text-white",
  new: "bg-[#4CAF50] text-white",
  hot: "bg-[#FF6B1A] text-white",
  featured: "bg-[#C7C7CC] text-[#0A0A0A]",
  default: "bg-[#2C2C2E] text-[#A1A1A6] border border-[#3A3A3C]",
};

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", variants[variant], className)}>
      {children}
    </span>
  );
}
