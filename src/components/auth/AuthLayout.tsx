import React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn, getDicebearAvatarUrl } from "@/lib/utils";

interface AuthLayoutProps {
  title: string;
  description: string;
  /** Status picture above the title, on every screen size. Replaces the phone illustration and social proof. */
  art?: React.ReactNode;
  /** "Belum punya akun?" and where it leads. */
  switchText?: string;
  switchLabel?: string;
  switchHref?: string;
  children: React.ReactNode;
}

const Logo = () => (
  <Link
    href="/"
    aria-label="SplitBill, ke beranda"
    className="inline-flex h-11 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-primary"
  >
    <Image
      src="/img/split-bill-logo-basic.png"
      alt=""
      width={120}
      height={36}
      className="h-8 w-auto object-contain"
      priority
    />
  </Link>
);

const AVATAR_SEEDS = ["Aria", "Bobi", "Cika"];
const AVATAR_CLASS = "h-8 w-8 shrink-0 rounded-full border-2 border-white";

const SocialProof = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-3 rounded-md p-3 text-left", className)}>
    <div className="flex shrink-0 -space-x-2.5">
      {AVATAR_SEEDS.map((seed) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={seed} src={getDicebearAvatarUrl(seed)} alt="" className={cn(AVATAR_CLASS, "bg-secondary")} />
      ))}
      <span
        className={cn(
          AVATAR_CLASS,
          "flex w-auto min-w-8 items-center justify-center bg-primary px-1.5 text-[11px] font-bold text-white",
        )}
      >
        2K+
      </span>
    </div>
    <p className="min-w-0 text-xs font-semibold text-foreground">
      Dipakai buat trip, kosan, dan nongkrong bareng teman
    </p>
  </div>
);

/** The artwork is cut straight across the bottom; fade that edge into the background. */
const HERO_FADE = "[mask-image:linear-gradient(to_bottom,black_78%,transparent)]";

/** One white page on phones; from md up, the illustration gets its own panel. */
export function AuthLayout({ art, title, description, switchText, switchLabel, switchHref, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh bg-white">
      <aside className="hidden w-1/2 flex-col items-center justify-center gap-6 bg-primary/5 p-8 text-center md:flex">
        <Image
          src="/img/hero-auth.png"
          alt=""
          width={480}
          height={320}
          sizes="480px"
          className={cn("h-auto w-full max-w-[480px]", HERO_FADE)}
          priority
        />
        <div className="max-w-sm space-y-1">
          <p className="text-xl font-bold text-foreground">Split tagihan jadi gampang</p>
          <p className="text-sm text-muted-foreground">Scan struknya, bagi per orang, lalu kirim ke grup.</p>
        </div>
        <SocialProof className="max-w-sm bg-white" />
      </aside>

      <main className="flex flex-1 flex-col items-center px-4 pb-8 pt-[calc(1rem+env(safe-area-inset-top,0px))] md:justify-center md:p-8">
        <div className="w-full max-w-[400px]">
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <Logo />
            {art ? (
              <div className="mt-6">{art}</div>
            ) : (
              <Image
                src="/img/hero-auth.png"
                alt=""
                width={330}
                height={220}
                sizes="330px"
                className={cn("mt-2 h-auto w-full max-w-[330px] md:hidden", HERO_FADE)}
                priority
              />
            )}
            <div aria-live="polite">
              <h1 className="mt-3 text-xl font-bold text-foreground md:mt-6">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
          </div>

          <div className="mt-6">{children}</div>

          {switchHref && (
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1 text-sm text-muted-foreground">
              {switchText}
              <Link
                href={switchHref}
                className="inline-flex h-11 items-center rounded-sm px-1 font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {switchLabel}
              </Link>
            </p>
          )}

          {!art && <SocialProof className="mt-2 bg-slate-50 md:hidden" />}
        </div>
      </main>
    </div>
  );
}
