"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteSearch from "./SiteSearch";
import ThemeToggle from "@/components/ui/ThemeToggle";

// Figma nav: Playground · Solutions ▾ · Pricing · Integration · Blogs
// "Solutions" links to the /solutions overview; hovering it (or its caret) opens
// a dropdown straight to each product page
const SOLUTIONS = [
  { label: "AI Chat Agent", href: "/chat-agent", blurb: "Answer every customer question, 24/7" },
  { label: "Site Search", href: "/site-search", blurb: "Help visitors find what they need, faster" },
  { label: "Lumjha Vault", href: "/lumjha-vault", blurb: "Exact answers, backed by your sources" },
];

const NAV_LINKS = [
  { label: "Playground", href: "/play-area" },
  { label: "Solutions", href: "/solutions", children: SOLUTIONS },
  { label: "Pricing", href: "/pricing" },
  { label: "Integration", href: "/integrations" },
  { label: "Blogs", href: "/blogs" },
] as const;

const APP_LOGIN = "https://app.lumjha.ai/login";

function Caret({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 10 6"
      className={`h-1.5 w-2 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 0h10L5 6z" />
    </svg>
  );
}

/** Desktop "Solutions": the label is a link to /solutions; hovering opens the
    dropdown, and the caret button toggles it for keyboard and touch users.
    Closes on Escape / outside click. */
function SolutionsMenu({ active, current }: { active: boolean; current: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  // small delay so the pointer can cross the gap into the panel
  const show = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  const tone = `transition-colors duration-300 ease-out hover:text-ink ${active || open ? "text-ink" : "text-nav-link"}`;

  return (
    <div ref={ref} className="relative flex items-center gap-1.5" onMouseEnter={show} onMouseLeave={hide}>
      <Link
        href="/solutions"
        aria-current={current ? "page" : undefined}
        onClick={() => setOpen(false)}
        className={`text-[15px] font-medium ${tone}`}
      >
        Solutions
      </Link>
      <button
        type="button"
        aria-label="Show solutions"
        aria-expanded={open}
        aria-controls="solutions-menu"
        // a mouse click lands after hover already opened the menu, so it only
        // opens; keyboard activation (detail === 0) toggles
        onClick={(e) => setOpen((v) => (e.detail === 0 ? !v : true))}
        className={`-m-1.5 flex h-6 w-6 items-center justify-center rounded ${tone}`}
      >
        <Caret open={open} />
      </button>
      <div
        id="solutions-menu"
        inert={!open}
        className={`absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <ul className="rounded-2xl border border-line bg-menu p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)]">
            {SOLUTIONS.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#5675FF]/[0.08]"
                >
                  <span className="block text-[14px] font-semibold text-ink">{s.label}</span>
                  <span className="mt-0.5 block text-[13px] text-subtle">{s.blurb}</span>
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // section roots stay active on their sub-pages (/blogs → /blogs/what-is-rag)
  const under = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // "Solutions" also stays lit on the three product pages it leads to
  const isActive = (href: string) =>
    under(href) || (href === "/solutions" && SOLUTIONS.some((s) => under(s.href)));

  // mobile menu: staggered fade-in, one step per row
  const stagger = (row: number) => ({ transitionDelay: open ? `${100 + row * 60}ms` : "0ms" });
  const rowAnim = `transition-all duration-500 ease-out motion-reduce:transition-none ${
    open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
  }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-page/90 backdrop-blur-md">
      {/* from xl the row is the 1280px content column plus its 24px gutters, so the
          logo and CTA line up with the page content at every width (80px in at 1440px,
          24px at 1280px, still aligned on wider screens) */}
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:h-[76px] xl:max-w-[calc(1280px+3rem)]">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Lumjha AI home">
          <Image
            src="/logo.png"
            alt="Lumjha AI logo"
            width={40}
            height={56}
            className="h-12 w-auto lg:h-14 shrink-0 object-contain"
            priority
          />
          {/* thin divider + two even lines, as in the brand lockup */}
          {/* tagline hides on small laptops (1024–1279px) so the nav fits on one line */}
          <span aria-hidden className="ml-1.5 hidden h-11 w-px shrink-0 bg-ink/30 min-[420px]:block lg:hidden xl:block" />
          <span className="hidden flex-col whitespace-nowrap pl-1 text-[13px] font-medium leading-[1.3] text-nav-link lg:text-[14px] min-[420px]:flex lg:hidden xl:flex">
            <span>Knowledgebase,</span>
            <span>Activated Everywhere</span>
          </span>
        </Link>

        {/* extra side padding gives the links breathing room from the logo and the search */}
        <nav aria-label="Main" className="hidden shrink-0 items-center gap-7 whitespace-nowrap lg:flex lg:px-2 xl:gap-[34px] xl:px-8">
          {NAV_LINKS.map((l) =>
            "children" in l ? (
              <SolutionsMenu key={l.label} active={isActive(l.href)} current={pathname === l.href} />
            ) : (
            <Link
              key={l.label}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className={`text-[15px] font-medium transition-colors duration-300 ease-out hover:text-ink ${
                isActive(l.href) ? "text-ink" : "text-nav-link"
              }`}
            >
              {l.label}
            </Link>
            ),
          )}
        </nav>

        {/* search fills the free space between Blogs and the button */}
        <div className="hidden min-w-0 flex-1 items-center justify-end gap-5 whitespace-nowrap lg:flex xl:gap-[26px]">
          <SiteSearch className="min-w-[180px] max-w-[400px] flex-1" />
          <a
            href={APP_LOGIN}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 items-center rounded-full bg-[#5675FF] px-[22px] text-[15px] font-semibold text-white transition hover:bg-[#3E63F2]"
          >
            Login/SignUp
          </a>
          <ThemeToggle small />
        </div>

        {/* mobile: the CTA sits in the bar, just before the menu toggle */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
        <a
          href={APP_LOGIN}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 items-center whitespace-nowrap rounded-full bg-[#5675FF] px-4 text-sm font-semibold text-white transition hover:bg-[#3E63F2]"
        >
          Login/SignUp
        </a>
        <button
          className="relative flex h-9 w-9 items-center justify-center"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {/* three bars that morph into an × */}
          <span className={`absolute h-0.5 w-5 bg-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "rotate-45" : "-translate-y-1.5"}`} />
          <span className={`absolute h-0.5 w-5 bg-ink transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100"}`} />
          <span className={`absolute h-0.5 w-5 bg-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "-rotate-45" : "translate-y-1.5"}`} />
        </button>
        </div>
      </div>

      {/* mobile menu — overlays the page (absolute) so opening/closing never
          shifts layout; slides open, rows fade in one by one */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`absolute inset-x-0 top-full grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile"
            className={`flex flex-col gap-3 border-y bg-page px-4 py-4 shadow-[0_24px_40px_-12px_rgba(0,0,0,0.35)] transition-colors duration-500 ${
              open ? "border-line" : "border-transparent"
            }`}
          >
            {NAV_LINKS.map((l, i) => {
              const link = (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === l.href ? "page" : undefined}
                  style={"children" in l ? undefined : stagger(i)}
                  className={`text-sm font-medium ${isActive(l.href) ? "text-ink" : "text-muted"} ${"children" in l ? "" : rowAnim}`}
                >
                  {l.label}
                </Link>
              );
              if (!("children" in l)) return link;
              // Solutions: the label opens the overview, the indented rows go straight to a product
              return (
                <div key={l.label} style={stagger(i)} className={`flex flex-col ${rowAnim}`}>
                  {link}
                  <div className="mt-2.5 flex flex-col gap-2.5 border-l border-line pl-3">
                    {l.children.map((s) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        onClick={() => setOpen(false)}
                        aria-current={pathname === s.href ? "page" : undefined}
                        className={`text-sm font-medium ${under(s.href) ? "text-ink" : "text-muted"}`}
                      >
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
            {/* theme switch closes the list, under a hairline */}
            <div
              style={stagger(NAV_LINKS.length)}
              className={`mt-1 flex items-center justify-between border-t border-line pt-3 ${rowAnim}`}
            >
              <span className="text-sm font-medium text-muted">Theme</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
