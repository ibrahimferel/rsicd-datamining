"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { List, X } from "@phosphor-icons/react";
import { NAV } from "@/lib/site";
import { BrandLockup } from "./brand";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = useReducedMotion();
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : !href.includes("#") && pathname.startsWith(href);
      
  const pill = overHero ? "" : "bg-white/80 shadow-soft ring-1 ring-line backdrop-blur-xl";

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-40">
        <nav aria-label="Navigasi utama" className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 md:px-8">
          <ul className={`hidden items-center rounded-full px-1 py-0.5 transition-all duration-500 md:flex ${pill}`}>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block rounded-full px-3 py-1 text-[0.85rem] transition-colors duration-300 ${
                    overHero
                      ? "text-white/90 hover:text-white"
                      : isActive(item.href)
                        ? "font-medium text-accent"
                        : "text-ink/75 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className={`flex size-11 items-center justify-center rounded-full md:hidden ${overHero ? "bg-white/20 text-white backdrop-blur-md" : "bg-white/80 ring-1 ring-line backdrop-blur-xl"}`}
          >
            {open ? <X size={20} /> : <List size={20} />}
          </button>

          <Link
            href="/"
            aria-label="TerraTutur, ke beranda"
            className={`rounded-full px-3 py-1 transition-all duration-500 ${overHero ? "opacity-0 pointer-events-none" : pill}`}
          >
            <BrandLockup size={20} small />
          </Link>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            className="fixed inset-0 z-30 flex flex-col justify-center bg-white/95 px-8 backdrop-blur-2xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
          >
            <ul className="space-y-1">
              {NAV.map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.06 + i * 0.06, duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link href={item.href} onClick={() => setOpen(false)} className="block py-2 font-display text-4xl font-medium tracking-tight">
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
