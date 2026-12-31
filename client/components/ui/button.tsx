import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/utils/cn";

const buttonPress =
  "hover:-translate-y-px active:translate-y-[3px] motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium tracking-[-0.01em] cursor-pointer transition-[transform,box-shadow,background-color,border-color,color,filter] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-focus focus-visible:ring-2 focus-visible:ring-focus aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: [
          "border border-solid bg-primary text-primary-foreground",
          "border-t-white/25 border-x-black/35 border-b-black/70",
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),inset_0_-1px_0_0_rgba(0,0,0,0.35),0_3px_0_0_#111111,0_8px_16px_-8px_rgba(0,0,0,0.45)]",
          "hover:brightness-110 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),inset_0_-1px_0_0_rgba(0,0,0,0.35),0_4px_0_0_#111111,0_10px_18px_-8px_rgba(0,0,0,0.5)]",
          "active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1),inset_0_2px_5px_rgba(0,0,0,0.3),0_0_0_0_#111111]",
          "dark:border-t-white/70 dark:border-x-white/25 dark:border-b-black/25",
          "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95),inset_0_-1px_0_0_rgba(0,0,0,0.1),0_3px_0_0_#6f6f6f,0_10px_20px_-8px_rgba(0,0,0,0.75)]",
          "dark:hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,1),inset_0_-1px_0_0_rgba(0,0,0,0.1),0_4px_0_0_#6f6f6f,0_12px_22px_-8px_rgba(0,0,0,0.8)]",
          "dark:active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.55),inset_0_2px_5px_rgba(0,0,0,0.12),0_0_0_0_#6f6f6f]",
          buttonPress,
        ],
        accent: [
          "border border-solid bg-accent-500 text-white",
          "border-t-white/35 border-x-accent-700/50 border-b-accent-800",
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),inset_0_-1px_0_0_rgba(0,0,0,0.22),0_3px_0_0_#012a99,0_8px_16px_-8px_rgba(1,65,255,0.45)]",
          "hover:bg-accent-600 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.38),inset_0_-1px_0_0_rgba(0,0,0,0.22),0_4px_0_0_#012a99,0_10px_18px_-8px_rgba(1,65,255,0.5)]",
          "active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),inset_0_2px_5px_rgba(0,0,0,0.28),0_0_0_0_#012a99]",
          "dark:border-t-white/40 dark:border-x-white/15 dark:border-b-black/45",
          "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),inset_0_-1px_0_0_rgba(0,0,0,0.35),0_3px_0_0_#011a66,0_10px_20px_-8px_rgba(0,0,0,0.7)]",
          "dark:hover:bg-accent-400 dark:hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.34),inset_0_-1px_0_0_rgba(0,0,0,0.35),0_4px_0_0_#011a66,0_12px_22px_-8px_rgba(0,0,0,0.75)]",
          "dark:active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),inset_0_2px_5px_rgba(0,0,0,0.4),0_0_0_0_#011a66]",
          buttonPress,
        ],
        destructive: [
          "border border-solid bg-destructive text-white",
          "border-t-white/35 border-x-black/25 border-b-black/50",
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3),inset_0_-1px_0_0_rgba(0,0,0,0.28),0_3px_0_0_#7f1d1d,0_8px_16px_-8px_rgba(127,29,29,0.55)]",
          "hover:brightness-110 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.36),inset_0_-1px_0_0_rgba(0,0,0,0.28),0_4px_0_0_#7f1d1d,0_10px_18px_-8px_rgba(127,29,29,0.6)]",
          "active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),inset_0_2px_5px_rgba(0,0,0,0.28),0_0_0_0_#7f1d1d]",
          "focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/80",
          "dark:border-t-white/30 dark:border-x-white/12 dark:border-b-black/55",
          "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),inset_0_-1px_0_0_rgba(0,0,0,0.4),0_3px_0_0_#450a0a,0_10px_20px_-8px_rgba(0,0,0,0.7)]",
          buttonPress,
        ],
        outline: [
          "border border-solid border-t-0 bg-white text-gray-800",
          "border-x-black/16 border-b-black/30",
          "shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.08),0_3px_0_0_#bdbdbd,0_8px_16px_-10px_rgba(0,0,0,0.22)]",
          "hover:bg-gray-50 hover:text-gray-900 hover:shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.08),0_4px_0_0_#b0b0b0,0_10px_18px_-10px_rgba(0,0,0,0.24)]",
          "active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.08),0_0_0_0_#bdbdbd]",
          "dark:bg-primary-900 dark:text-primary-100",
          "dark:border-t-0 dark:border-x-white/16 dark:border-b-black/80",
          "dark:shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.55),0_3px_0_0_#5c5c5c,0_10px_20px_-8px_rgba(0,0,0,0.75)]",
          "dark:hover:bg-primary-800 dark:hover:text-primary-50 dark:hover:shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.55),0_4px_0_0_#5c5c5c,0_12px_22px_-8px_rgba(0,0,0,0.8)]",
          "dark:active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.45),0_0_0_0_#5c5c5c]",
          buttonPress,
        ],
        secondary: [
          "border border-solid border-t-0 bg-secondary text-secondary-foreground",
          "border-x-black/14 border-b-black/24",
          "shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.06),0_3px_0_0_#c4c4c4,0_8px_16px_-10px_rgba(0,0,0,0.18)]",
          "hover:bg-secondary/80 hover:shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.06),0_4px_0_0_#b8b8b8,0_10px_18px_-10px_rgba(0,0,0,0.2)]",
          "active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.08),0_0_0_0_#c4c4c4]",
          "dark:border-t-0 dark:border-x-white/14 dark:border-b-black/70",
          "dark:shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.45),0_3px_0_0_#4a4a4a,0_10px_20px_-8px_rgba(0,0,0,0.7)]",
          "dark:hover:shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.45),0_4px_0_0_#4a4a4a,0_12px_22px_-8px_rgba(0,0,0,0.75)]",
          "dark:active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.4),0_0_0_0_#4a4a4a]",
          buttonPress,
        ],
        ghost:
          "border border-transparent hover:border-black/8 hover:bg-accent hover:text-accent-foreground dark:hover:border-white/10 dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        xl: "h-11 min-h-11 px-5 has-[>svg]:px-4",
        icon: "size-9",
        iconLg: "size-11",
      },
      rounded: {
        sm: "rounded-md",
        default: "rounded-xl",
        lg: "rounded-2xl",
        xl: "rounded-2xl",
        pill: "rounded-full",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size,
  rounded,
  asChild = false,
  ref,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      ref={ref}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, rounded, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
