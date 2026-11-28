const choiceClass =
  "relative size-4 shrink-0 appearance-none border border-field-edge bg-paper-raised outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

export const checkboxClass = `${choiceClass} rounded-[3px] checked:border-primary checked:bg-primary after:absolute after:top-px after:left-[4.5px] after:hidden after:h-[9px] after:w-[5px] after:rotate-45 after:border-r-2 after:border-b-2 after:border-primary-foreground checked:after:block`;

export const radioClass = `${choiceClass} rounded-full checked:border-foreground checked:bg-[radial-gradient(circle_4px_at_center,var(--ink)_97%,transparent_100%)]`;
