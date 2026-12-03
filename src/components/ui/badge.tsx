import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 text-xs font-semibold whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3 focus-visible:ring-[3px] focus-visible:ring-giro-accent/35",
  {
    variants: {
      variant: {
        default: "bg-giro-accent text-white [a&]:hover:bg-giro-accent-hover",
        secondary: "bg-giro-neutral text-giro-neutral-foreground [a&]:hover:bg-giro-default-hover",
        destructive: "bg-giro-accent-soft text-giro-accent-soft-foreground",
        outline: "border-giro-separator bg-white text-giro-fg [a&]:hover:bg-giro-surface-2",
        ghost: "[a&]:hover:bg-giro-default",
        link: "text-giro-accent-soft-foreground underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
