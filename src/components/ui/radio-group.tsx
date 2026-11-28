import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import type * as React from "react";
import { cn } from "@/lib/utils";

const RadioGroup = RadioGroupPrimitive.Root;

function RadioItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full border border-field-edge bg-paper-raised outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:border-foreground",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-foreground" />
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioItem };
