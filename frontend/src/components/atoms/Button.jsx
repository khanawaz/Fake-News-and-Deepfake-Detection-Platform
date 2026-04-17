import { cloneElement, isValidElement } from "react";
import Link from "next/link";
import { cva } from "class-variance-authority";

import { cn } from "@/utils/cn";

const buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60", {
  variants: {
    variant: {
      primary: "bg-[var(--primary)] text-[var(--primary-ink)] shadow-[0_16px_40px_rgba(198,93,46,0.28)]",
      secondary: "glass text-[var(--secondary)]",
      ghost: "text-[var(--foreground)]",
      danger: "bg-[var(--danger)] text-white",
    },
    size: { md: "h-11", lg: "h-12 px-6" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export function Button({ asChild, className, variant, size, href, children, ...props }) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (href) {
    return <Link href={href} className={classes} {...props}>{children}</Link>;
  }

  if (asChild && isValidElement(children)) {
    return cloneElement(children, { className: cn(classes, children.props.className) });
  }

  return <button className={classes} {...props}>{children}</button>;
}
