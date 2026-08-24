"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block mb-2 text-xs font-medium uppercase tracking-wider text-[#A1A1A6]">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E8E93]">{icon}</div>}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "input-industrial w-full rounded-sm px-4 py-3 text-sm",
              icon ? "pl-10" : "",
              error && "border-[#D32F2F]",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-xs text-[#D32F2F]">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
