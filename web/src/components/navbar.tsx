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
  const reduce = useReducedMotion();
  const onProduct = pathname.startsWith("/product");

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <nav
          aria-label="Navigasi utama"
          className="pointer-events-auto flex h-16 w-full max-w-4xl items-center justify-between rounded-full bg-surface/75 pl-5 pr-2.5 shadow-soft ring-1 ring-line backdrop-blur-xl"
        >
          <Link href="/" aria-label="TerraTutur, ke beranda" className="rounded-full">
            <BrandLockup />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-[0.92rem] font-semibold transition-colors duration-300 ${
                    isActive(item.href) ? "bg-accent-soft text-accent-strong" : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {!onProduct && (
              <Link
                href="/product"
                className="hidden rounded-full bg-accent px-5 py-2.5 text-[0.92rem] font-semibold text-on-accent transition-transform duration-500 ease-heavy active:scale-[0.97] sm:inline-block"
              >
                Coba sekarang
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              className="flex size-11 items-center justify-center rounded-full bg-ink/5 md:hidden"
            >
              {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            className="fixed inset-0 z-30 flex flex-col justify-center bg-bg/90 px-8 backdrop-blur-2xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.35 }}
          >
            <ul className="space-y-2">
              {NAV.map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={reduce ? false : { opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.08 + i * 0.07, duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link
                    href={item.href}
                    className={`block py-2 font-display text-4xl font-bold tracking-tight ${
                      isActive(item.href) ? "text-accent" : "text-ink"
                    }`}
                  >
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
