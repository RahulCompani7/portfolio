"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, type Variants } from "framer-motion";
import { portfolioData } from "@/lib/data";
import LogoTile from "./LogoTile";
import { Item, SectionHead, pop, slideIn } from "./motion";

const jobIn: Variants = {
  hidden: { opacity: 0, x: -34 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 160, damping: 24 } },
};

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
};

const chips: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03, delayChildren: 0.45 } },
};

export default function Experience() {
  // The timeline draws itself as you scroll through the roles.
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start 75%", "end 65%"] });
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section id="experience" style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px 130px", position: "relative", zIndex: 1 }}>
      <SectionHead eyebrow="02 — Experience" title="Where I've shipped" style={{ marginBottom: "60px" }} />

      <div ref={trackRef} style={{ position: "relative", paddingLeft: "38px" }}>
        <motion.div style={{ position: "absolute", left: "6px", top: "6px", bottom: "60px", width: "1.5px", background: "linear-gradient(#ffe600, var(--acc), var(--line))", scaleY: grow, transformOrigin: "top" }} />
        {portfolioData.experience.map((job, i) => (
          <motion.div
            key={i}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            variants={jobIn}
            style={{ position: "relative", paddingBottom: "32px" }}
          >
            <motion.div
              variants={pop}
              style={{
                position: "absolute",
                left: "-38px",
                top: "28px",
                width: "13px",
                height: "13px",
                borderRadius: "50%",
                background: job.dot,
                boxShadow: `0 0 0 5px var(--bg), 0 0 18px ${job.dot}`,
              }}
            />
            <Item tilt={3} reveal={false}>
            <div className="card" style={{ background: "var(--panel)", border: `1px solid ${job.border}`, borderRadius: "22px", padding: "30px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, width: "3px", height: "100%", background: job.dot, opacity: job.barOpacity }} />
              <div style={{ display: "flex", gap: "18px", alignItems: "flex-start", position: "relative", flexWrap: "wrap" }}>
                <div style={{ flex: "none" }}>
                  {/* Logo with fallback */}
                  <LogoTile src={job.logoImg} alt={job.company} bg={job.logoBg} size={56} />
                </div>
                <div style={{ flex: 1, minWidth: "230px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "5px" }}>
                    <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "21px", fontWeight: 800, margin: 0, color: "var(--head)", letterSpacing: "-0.02em" }}>
                      {job.title}
                    </h3>
                    {job.featured && (
                      <span style={{ fontSize: "9.5px", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", background: "#ffe600", color: "#0a0b0e", padding: "4px 10px", borderRadius: "6px" }}>
                        Current
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text)", marginBottom: "4px" }}>
                    {job.company}
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11.5px", color: "var(--dim)" }}>
                    {job.period} · {job.location}
                  </div>
                </div>
              </div>
              <motion.ul variants={list} style={{ margin: "20px 0 18px", paddingLeft: "19px", color: "var(--muted)", fontSize: "14.5px", lineHeight: 1.8, position: "relative" }}>
                {job.bullets.map((b, j) => (
                  <motion.li key={j} variants={slideIn} style={{ marginBottom: "5px" }}>
                    {b}
                  </motion.li>
                ))}
              </motion.ul>
              <motion.div variants={chips} style={{ display: "flex", flexWrap: "wrap", gap: "7px", position: "relative" }}>
                {job.stack.map((s, j) => (
                  <motion.span key={j} variants={pop} className="chip" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", padding: "5px 11px", borderRadius: "7px", border: "1px solid var(--line)", color: "var(--muted)", background: "var(--soft)" }}>
                    {s}
                  </motion.span>
                ))}
              </motion.div>
            </div>
            </Item>
          </motion.div>
        ))}
      </div>
    </section>
  );
}