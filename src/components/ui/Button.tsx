"use client";

import * as React from "react";
import Link, { useLinkStatus } from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-sm text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-95 cursor-pointer " +
    // While the spinner shows, it takes the place of the button's own icons
    "[&:has(>[data-spinner])]:gap-2 [&:has(>[data-spinner])>svg:not([data-spinner])]:hidden",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:opacity-90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-primary/10 bg-background hover:bg-primary/5 hover:text-primary",
        secondary: "bg-primary/10 text-primary hover:bg-primary/20",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/** Quick work (a copy, a prefetched page) finishes before this, so nothing flashes. */
const SPINNER_DELAY = 150;

/** True once `active` has lasted longer than SPINNER_DELAY. */
function useOutlasts(active: boolean) {
  const [isLong, setIsLong] = React.useState(false);
  React.useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setIsLong(true), SPINNER_DELAY);
    return () => {
      clearTimeout(timer);
      setIsLong(false);
    };
  }, [active]);
  return active && isLong;
}

interface ButtonContentProps {
  loading: boolean;
  loadingText?: React.ReactNode;
  children?: React.ReactNode;
}

/** Its own component because useLinkStatus only works inside the Link. */
function ButtonContent({ loading, loadingText, children }: ButtonContentProps) {
  const isOpeningPage = useOutlasts(useLinkStatus().pending);

  if (!loading && !isOpeningPage) return <>{children}</>;
  return (
    <>
      <Spinner />
      {loading && loadingText ? loadingText : children}
    </>
  );
}

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Opens this page, with the spinner until it is there. */
  href?: string;
  /**
   * Not needed when `onClick` returns a promise: the button then shows the
   * spinner by itself until it settles. Use this for work started elsewhere
   * (a form submit, a confirmation) or that goes on after the click.
   */
  loading?: boolean;
  /** Replaces the label while loading: "Menyimpan..." */
  loadingText?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      href,
      loading = false,
      loadingText,
      children,
      disabled,
      onClick,
      ...props
    },
    ref,
  ) => {
    const isRunningRef = React.useRef(false);
    const [isRunning, setIsRunning] = React.useState(false);
    const isBusy = useOutlasts(isRunning) || loading;
    const classes = cn(buttonVariants({ variant, size, className }));

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      // Still working on the previous tap
      if (isRunningRef.current) {
        e.preventDefault();
        return;
      }
      // Typed as void, but async handlers do return their promise
      const result = onClick?.(e) as unknown;
      if (!(result instanceof Promise)) return;

      isRunningRef.current = true;
      setIsRunning(true);
      const finish = () => {
        isRunningRef.current = false;
        setIsRunning(false);
      };
      result.then(finish, (err) => {
        finish();
        throw err;
      });
    };

    if (href !== undefined) {
      return (
        <Link
          {...(props as Omit<React.ComponentProps<typeof Link>, "href">)}
          href={href}
          ref={ref as unknown as React.Ref<HTMLAnchorElement>}
          onClick={onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
          className={classes}
        >
          <ButtonContent loading={loading} loadingText={loadingText}>
            {children}
          </ButtonContent>
        </Link>
      );
    }

    if (asChild) {
      return (
        <Slot className={classes} ref={ref} onClick={onClick} {...props}>
          {React.isValidElement<{ children?: React.ReactNode }>(children)
            ? React.cloneElement(
                children,
                undefined,
                <ButtonContent loading={loading} loadingText={loadingText}>
                  {children.props.children}
                </ButtonContent>,
              )
            : children}
        </Slot>
      );
    }

    return (
      <button
        className={classes}
        ref={ref}
        disabled={disabled || isBusy}
        aria-busy={isBusy || undefined}
        onClick={handleClick}
        {...props}
      >
        <ButtonContent loading={isBusy} loadingText={loadingText}>
          {children}
        </ButtonContent>
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
