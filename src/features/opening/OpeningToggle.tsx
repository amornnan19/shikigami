import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { getOpeningEnabled, OPENING_ENABLED_KEY, setOpeningEnabled } from "./api";

export function OpeningToggle() {
  const client = useQueryClient();
  const enabled = useQuery({ queryKey: OPENING_ENABLED_KEY, queryFn: getOpeningEnabled });
  const change = useMutation({
    mutationFn: setOpeningEnabled,
    onSuccess: (_, value) => client.setQueryData(OPENING_ENABLED_KEY, value),
  });
  const on = enabled.data === true;
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <button
        type="button"
        role="switch"
        id="opening-toggle"
        aria-checked={on}
        disabled={!enabled.isSuccess || change.isPending}
        onClick={() => change.mutate(!on)}
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full outline-none transition-colors duration-(--m-dur-stroke) ease-paper focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
          on ? "bg-primary" : "bg-muted shadow-[0_0_0_1px_var(--line-strong)]",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-4 rounded-full transition-transform duration-(--m-dur-stroke) ease-paper",
            on ? "translate-x-4 bg-primary-foreground" : "bg-muted-foreground",
          )}
        />
      </button>
      <label htmlFor="opening-toggle">Play the opening animation</label>
    </div>
  );
}
