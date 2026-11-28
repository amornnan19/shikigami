import type * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./field";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(fieldClass, "h-9 w-full min-w-0 px-3 py-1 text-sm", className)}
      {...props}
    />
  );
}

export { Input };
