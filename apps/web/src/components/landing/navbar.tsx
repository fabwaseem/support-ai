"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bot } from "lucide-react";

import { useLenisInstance } from "@/components/providers/lenis-provider";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const NAV_BAND_PX = 96;
const LIGHT_OVERLAP_MIN = 14;
const GLASS_H_INSET_PX = 8;

function isNavbarOverLightSection(): boolean {
  const els = document.querySelectorAll<HTMLElement>(
    '[data-landing-theme="light"]',
  );
  let maxOverlap = 0;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    const overlap = Math.min(r.bottom, NAV_BAND_PX) - Math.max(r.top, 0);
    if (overlap > maxOverlap) maxOverlap = overlap;
  }
  return maxOverlap > LIGHT_OVERLAP_MIN;
}

const links = [
  { href: "/#home", label: "Home" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
] as const;

function LogoMark() {
  return (
    <div className="shadow-primary-glow bg-primary flex size-10 shrink-0 items-center justify-center rounded-full sm:size-11">
      <Bot
        className="text-primary-foreground size-5 sm:size-6"
        strokeWidth={2}
      />
    </div>
  );
}

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <span
      className="relative flex size-5 flex-col items-center justify-center"
      aria-hidden
    >
      <span
        className={cn(
          "absolute h-0.5 w-5 rounded-full bg-neutral-800 transition-all duration-200",
          open ? "translate-y-0 rotate-45" : "-translate-y-1.5",
        )}
      />
      <span
        className={cn(
          "h-0.5 w-5 rounded-full bg-neutral-800 transition-opacity duration-200",
          open ? "opacity-0" : "opacity-100",
        )}
      />
      <span
        className={cn(
          "absolute h-0.5 w-5 rounded-full bg-neutral-800 transition-all duration-200",
          open ? "translate-y-0 -rotate-45" : "translate-y-1.5",
        )}
      />
    </span>
  );
}

export function Navbar() {
  const lenis = useLenisInstance();
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [navPill, setNavPill] = useState({ left: 0, width: 0, ready: false });
  const [pillTransition, setPillTransition] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    if (lenis) {
      const sync = (l: { scroll: number }) => setScrolled(l.scroll > 32);
      sync(lenis);
      return lenis.on("scroll", sync);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lenis]);

  useEffect(() => {
    const checkLight = () => setOverLight(isNavbarOverLightSection());
    checkLight();
    const onResize = () => checkLight();
    window.addEventListener("resize", onResize, { passive: true });

    if (lenis) {
      const unsub = lenis.on("scroll", checkLight);
      return () => {
        unsub();
        window.removeEventListener("resize", onResize);
      };
    }

    const onWinScroll = () => checkLight();
    window.addEventListener("scroll", onWinScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onWinScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [lenis]);

  useLayoutEffect(() => {
    const bar = barRef.current;
    const nav = navRef.current;
    if (!bar || !nav) return;

    const measure = () => {
      if (!window.matchMedia("(min-width: 1024px)").matches) {
        setNavPill({ left: 0, width: 0, ready: false });
        return;
      }
      const br = bar.getBoundingClientRect();
      const nr = nav.getBoundingClientRect();
      setNavPill({
        left: nr.left - br.left,
        width: nr.width,
        ready: nr.width > 4,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    ro.observe(nav);
    window.addEventListener("resize", measure);

    // Enable left/width transitions only after the first paint at measured size
    // (avoids SSR/hydration animating the pill from 0 → full width on load).
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setPillTransition(true));
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const ids = [
      "home",
      "features",
      "how-it-works",
      "pricing",
      "faq",
      "contact",
    ];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: 0 },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!mobileOpen) {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      if (header) header.style.paddingRight = "";
      return;
    }
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const gutterPx = scrollbarWidth > 0 ? scrollbarWidth : 0;
    const horizontalPadPx = window.matchMedia("(min-width: 640px)").matches
      ? 32
      : 16;

    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = gutterPx > 0 ? `${gutterPx}px` : "";
    if (header) {
      header.style.paddingRight =
        gutterPx > 0 ? `${horizontalPadPx + gutterPx}px` : "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      if (header) header.style.paddingRight = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) setMobileOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  const glassSurface = cn(
    "pointer-events-none absolute z-0 rounded-full border backdrop-blur-xl",
    overLight
      ? "border-black/10 bg-white/80 shadow-[0_8px_40px_rgba(15,23,42,0.12)]"
      : "border-white/10 bg-white/6 shadow-[0_4px_24px_rgba(0,0,0,0.2)]",
  );

  const glassInset = { top: "0.375rem", bottom: "0.375rem" } as const;

  return (
    <>
      <header
        ref={headerRef}
        className="pointer-events-none fixed right-0 left-0 z-50 px-4 transition-[top] duration-300 ease-out sm:px-8"
        style={{ top: scrolled ? 10 : 20 }}
      >
        <div
          ref={barRef}
          className="pointer-events-auto relative mx-auto flex max-w-7xl items-center justify-between gap-3 py-2 sm:gap-4 sm:py-3"
        >
          <div
            aria-hidden
            className={cn(glassSurface, "lg:hidden")}
            style={{
              ...glassInset,
              left: -GLASS_H_INSET_PX + 4,
              width: `calc(100% + ${(GLASS_H_INSET_PX - 4) * 2}px)`,
            }}
          />

          <div
            aria-hidden
            className={cn(
              glassSurface,
              "hidden lg:block",
              pillTransition &&
                "transition-[left,width,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[left,width]",
              navPill.ready ? "opacity-100" : "opacity-0",
            )}
            style={{
              ...glassInset,
              left: scrolled ? -GLASS_H_INSET_PX : navPill.left,
              width: scrolled
                ? `calc(100% + ${GLASS_H_INSET_PX * 2}px)`
                : navPill.width,
            }}
          />

          <Link
            href="/#home"
            className={cn(
              "relative z-1 flex min-w-0 items-center gap-2.5 transition-colors duration-300",
              overLight ? "text-neutral-900" : "text-white",
            )}
            onClick={closeMobile}
          >
            <LogoMark />
            <span className="truncate text-base font-bold tracking-tight sm:text-lg">
              {BRAND.name}
            </span>
          </Link>

          <nav
            ref={navRef}
            aria-label="Main"
            className={cn(
              "absolute left-1/2 z-1 hidden max-w-[min(100vw-15rem,44rem)] -translate-x-1/2 flex-nowrap items-center gap-0.5 rounded-full px-1.5 py-1 transition-colors duration-300 lg:flex lg:gap-1 lg:px-2 lg:py-1.5",
              overLight ? "text-neutral-800" : "text-white",
            )}
          >
            {links.map(({ href, label }) => {
              const hash = href.startsWith("#") ? href.slice(1) : "";
              const isActive = hash ? active === hash : false;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 lg:px-4 lg:py-1.5",
                    overLight
                      ? isActive
                        ? "bg-primary/12 text-primary"
                        : "text-neutral-600 hover:text-neutral-950"
                      : isActive
                        ? "bg-white/10 text-primary"
                        : "text-white/75 hover:text-white",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="relative z-1 flex shrink-0 items-center gap-2">
            <Link
              href="/signup"
              className={cn(
                "hidden rounded-full px-5 py-2.5 text-sm font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.18)] transition-colors duration-300 lg:inline-flex lg:px-6",
                overLight
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-white text-primary hover:bg-white/95",
              )}
            >
              Get started
            </Link>

            <button
              type="button"
              className={cn(
                "flex size-10 items-center justify-center rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.12)] transition-colors duration-300 lg:hidden",
                overLight
                  ? "border border-neutral-200/90 bg-white"
                  : "bg-white",
              )}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <HamburgerIcon open={mobileOpen} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className={cn(
          "fixed inset-0 z-100 flex flex-col bg-[#050505]/95 backdrop-blur-xl transition-[opacity,visibility] duration-300 lg:hidden",
          mobileOpen
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0",
        )}
      >
        <div
          className="hero-grid pointer-events-none absolute inset-0 opacity-40"
          aria-hidden
        />

        <div className="relative flex items-center justify-between px-4 pt-[calc(20px+0.5rem)] sm:px-6">
          <Link
            href="#home"
            className="flex items-center gap-2.5 text-white"
            onClick={closeMobile}
          >
            <LogoMark />
            <span className="text-lg font-bold tracking-tight">{BRAND.name}</span>
          </Link>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-full bg-white shadow-md"
            aria-label="Close menu"
            onClick={closeMobile}
          >
            <HamburgerIcon open />
          </button>
        </div>

        <nav
          aria-label="Mobile main"
          className="relative flex flex-1 flex-col gap-1 px-6 pt-10 pb-8"
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-2xl px-4 py-3.5 text-lg font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              onClick={closeMobile}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/signup"
            className="shadow-primary-glow bg-primary text-primary-foreground mt-6 rounded-full py-3.5 text-center text-base font-bold"
            onClick={closeMobile}
          >
            Get started free
          </Link>
        </nav>
      </div>
    </>
  );
}
