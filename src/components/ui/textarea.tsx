import type * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./field";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(fieldClass, "w-full resize-y px-3 py-2 text-sm", className)}
      {...props}
    />
  );
}

export { Textarea };
