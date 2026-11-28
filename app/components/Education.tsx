"use client";

import { portfolioData } from "@/lib/data";
import { motion } from "framer-motion";
import LogoTile from "./LogoTile";
import { Item, SectionHead, Stagger, pop, slideIn } from "./motion";

export default function Education() {
  return (
    <section id="education" style={{ maxWidth: "1220px", margin: "0 auto", padding: "20px 24px 130px", position: "relative", zIndex: 1 }}>
      <SectionHead eyebrow="05 — Background" title="Education & recognition" style={{ marginBottom: "50px" }} />
      <Stagger gap={0.1} className="edu-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "18px", marginBottom: "60px" }}>
        {portfolioData.education.map((ed, i) => (
          <Item key={i} tilt={6}>
          <div className="card" style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: "20px", padding: "26px" }}>
            <div style={{ marginBottom: "18px" }}>
              <LogoTile src={ed.logoImg} alt={ed.school} bg={"var(--soft)"} size={54} />
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "var(--acc)", marginBottom: "9px" }}>
              {ed.period}
            </div>
            <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "17px", fontWeight: 800, margin: "0 0 7px", color: "var(--head)", lineHeight: 1.25, letterSpacing: "-0.02em" }}>
              {ed.degree}
            </h3>
            <div style={{ fontSize: "13.5px", color: "var(--muted)", marginBottom: "12px", lineHeight: 1.5 }}>
              {ed.school}
            </div>
            <div style={{ fontSize: "12.5px", color: "var(--dim)" }}>
              {ed.detail}
            </div>
          </div>
          </Item>
        ))}
      </Stagger>

      <Stagger gap={0.12} className="two" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
        <Item>
        <div className="card" style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: "20px", padding: "28px" }}>
          <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "17px", fontWeight: 800, color: "var(--head)", marginBottom: "18px" }}>
            Awards
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {portfolioData.awards.map((a, i) => (
              <motion.div key={i} variants={slideIn} style={{ fontSize: "14px", color: "var(--muted)", lineHeight: 1.55, paddingLeft: "15px", borderLeft: "1.5px solid var(--acc)" }}>
                {a}
              </motion.div>
            ))}
          </div>
        </div>
        </Item>
        <Item>
        <div className="card" style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: "20px", padding: "28px" }}>
          <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "17px", fontWeight: 800, color: "var(--head)", marginBottom: "18px" }}>
            Certifications
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "9px" }}>
            {portfolioData.certs.map((c, i) => (
              <motion.span key={i} variants={pop} className="chip" style={{ fontSize: "13px", padding: "8px 14px", borderRadius: "9px", border: "1px solid var(--line)", color: "var(--text)", background: "var(--soft)" }}>
                {c}
              </motion.span>
            ))}
          </div>
        </div>
        </Item>
      </Stagger>
    </section>
  );
}