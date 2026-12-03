import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-giro text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-giro-accent/35 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-giro-accent/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-giro-accent font-semibold text-white hover:bg-giro-accent-hover",
        destructive: "bg-giro-accent font-semibold text-white hover:bg-giro-accent-hover",
        outline: "border border-giro-separator bg-white text-giro-fg hover:bg-giro-surface-2",
        secondary: "bg-giro-default text-giro-fg hover:bg-giro-default-hover",
        ghost: "text-giro-fg hover:bg-giro-default",
        link: "font-semibold text-giro-accent-soft-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4",
        xs: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-3.5 text-[13px]",
        lg: "h-11 px-5 text-[15px]",
        xl: "h-13 px-6 text-base [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-9",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
        "icon-xl": "size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
