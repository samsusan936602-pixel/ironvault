"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "xl";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary: "bg-[#FF6B1A] text-white hover:bg-[#E55A0F] glow-cta",
  secondary: "bg-[#2C2C2E] text-[#E5E5E7] hover:bg-[#3A3A3C] border border-[#3A3A3C]",
  outline: "border border-[#8E8E93] text-[#E5E5E7] hover:border-[#FF6B1A] hover:text-[#FF6B1A]",
  ghost: "text-[#A1A1A6] hover:text-[#E5E5E7] hover:bg-[#1A1A1D]",
  danger: "bg-[#D32F2F] text-white hover:bg-[#B71C1C]",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
  xl: "px-10 py-5 text-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", href, fullWidth, className, children, ...props }, ref) => {
    const classes = cn(
      "btn-industrial inline-flex items-center justify-center gap-2 rounded-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed",
      variants[variant],
      sizes[size],
      fullWidth && "w-full",
      className
    );

    if (href) {
      return (
        <Link href={href} className={classes}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
