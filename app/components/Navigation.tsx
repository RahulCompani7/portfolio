"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, type Variants } from "framer-motion";
import { portfolioData } from "@/lib/data";

const menuList: Variants = {
  closed: { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] } },
  open: {
    height: "auto",
    opacity: 1,
    paddingTop: 10,
    paddingBottom: 18,
    transition: { type: "spring", stiffness: 260, damping: 30, staggerChildren: 0.04, delayChildren: 0.06 },
  },
};

const menuRow: Variants = {
  closed: { opacity: 0, x: -14 },
  open: { opacity: 1, x: 0 },
};

/** Which section is under the middle of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    const els = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

export default function Navigation({ themeIcon, toggleTheme }: { themeIcon: string; toggleTheme: () => void; theme: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(portfolioData.menuItems.map((m) => m.href.slice(1)));
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 140, damping: 20, delay: 0.1 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 150,
        backdropFilter: "blur(20px)",
        background: "color-mix(in oklab, var(--bg) 86%, transparent)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div style={{ maxWidth: "1220px", margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
        <a href="#home" style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: "18px", letterSpacing: "-0.03em", color: "var(--head)", display: "flex", alignItems: "center", gap: "9px" }}>
          <span
            style={{
              width: "25px",
              height: "25px",
              borderRadius: "7px",
              background: "var(--acc)",
              color: "#04120a",
              display: "grid",
              placeItems: "center",
              fontSize: "12px",
              animation: "floaty 5s ease-in-out infinite",
            }}
          >
            R
          </span>
          Rahul Compani
        </a>

        <div className="navlinks" style={{ display: "none", gap: "22px", fontSize: "13.5px", fontWeight: 600, color: "var(--muted)" }}>
          {portfolioData.menuItems.map((mi) => {
            const on = active === mi.href.slice(1);
            return (
              <a key={mi.href} href={mi.href} className={`navlink${on ? " is-active" : ""}`} style={{ color: "inherit", position: "relative", whiteSpace: "nowrap" }}>
                {on && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {mi.label}
              </a>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
          <motion.button
            onClick={toggleTheme}
            whileTap={{ scale: 0.85, rotate: -20 }}
            title="Toggle theme"
            aria-label="Toggle theme"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "11px",
              border: "1px solid var(--line2)",
              background: "var(--soft)",
              color: "var(--text)",
              fontSize: "15px",
              fontFamily: "inherit",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={themeIcon}
                initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ display: "inline-block" }}
              >
                {themeIcon}
              </motion.span>
            </AnimatePresence>
          </motion.button>
          <a
            href="/Rahul_Compani_Resume.pdf"
            download
            className="btn"
            style={{
              border: "1px solid var(--acc)",
              background: "var(--accBg)",
              color: "var(--acc)",
              padding: "12px 18px",
              borderRadius: "11px",
              fontSize: "13px",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            Résumé
          </a>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="menubtn"
            aria-label="Menu"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "11px",
              border: "1px solid var(--line2)",
              background: "var(--soft)",
              display: "grid",
              placeItems: "center",
              gap: "4px",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <span style={{ display: "block", width: "17px", height: "1.5px", background: "var(--text)", borderRadius: "2px", transform: menuOpen ? "rotate(45deg) translateY(5.5px)" : "none", transition: "transform .3s cubic-bezier(.2,.8,.2,1)" }}></span>
            <span style={{ display: "block", width: "17px", height: "1.5px", background: "var(--text)", borderRadius: "2px", opacity: menuOpen ? 0 : 1, transition: "opacity .2s" }}></span>
            <span style={{ display: "block", width: "17px", height: "1.5px", background: "var(--text)", borderRadius: "2px", transform: menuOpen ? "rotate(-45deg) translateY(-5.5px)" : "none", transition: "transform .3s cubic-bezier(.2,.8,.2,1)" }}></span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
      {menuOpen && (
        <motion.div
          key="menu"
          variants={menuList}
          initial="closed"
          animate="open"
          exit="closed"
          style={{ display: "flex", overflow: "hidden", borderTop: "1px solid var(--line)", padding: "0 18px", flexDirection: "column", background: "color-mix(in oklab, var(--bg) 96%, transparent)" }}
        >
          {portfolioData.menuItems.map((mi) => (
            <motion.a
              variants={menuRow}
              key={mi.label}
              href={mi.href}
              onClick={() => setMenuOpen(false)}
              style={{
                color: "var(--text)",
                fontSize: "16px",
                fontWeight: 600,
                padding: "14px 4px",
                borderBottom: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {mi.label}
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "var(--dim)" }}>
                {mi.num}
              </span>
            </motion.a>
          ))}
        </motion.div>
      )}
      </AnimatePresence>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
    </motion.nav>
  );
}