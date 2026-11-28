"use client";

import { portfolioData } from "@/lib/data";
import { CountUp, Item, SectionHead, Stagger } from "./motion";

export default function About() {
  return (
    <section id="about" style={{ maxWidth: "1220px", margin: "0 auto", padding: "120px 24px", position: "relative", zIndex: 1 }}>
      <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: "60px", alignItems: "start" }}>
        <SectionHead
          eyebrow="01 — About"
          title="Ideas into production-ready software."
          titleStyle={{ lineHeight: 1.05, margin: "0 0 24px" }}
        >
          <p style={{ fontSize: "16px", lineHeight: 1.85, color: "var(--muted)", margin: "0 0 16px" }}>
            I&apos;ve spent 3+ years building end-to-end SaaS platforms, REST APIs and cloud-native backend systems for B2B startups — across Node.js, Express, React, Next.js and MongoDB, with serverless architectures on AWS Lambda, Docker deployments and multi-cloud AWS/GCP environments.
          </p>
          <p style={{ fontSize: "16px", lineHeight: 1.85, color: "var(--muted)", margin: 0 }}>
            I like owning a feature from database schema and API design all the way to a UI that actually feels good to use. Today I apply that across enterprise cloud engineering engagements at EY.
          </p>
        </SectionHead>
        <Stagger gap={0.1} delay={0.15} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {portfolioData.stats.map((st, i) => (
            <Item key={i} tilt={7}>
              <div className="card" style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: "18px", padding: "26px" }}>
                <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "42px", fontWeight: 800, color: "var(--head)", letterSpacing: "-0.03em" }}>
                  <CountUp value={st.shown} />
                </div>
                <div style={{ fontSize: "12.5px", color: "var(--muted)", marginTop: "6px", lineHeight: 1.4 }}>
                  {st.label}
                </div>
              </div>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
