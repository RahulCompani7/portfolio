"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { portfolioData, contactInfo } from "@/lib/data";
import { EASE, SectionHead, Stagger, pop } from "./motion";

export default function Terminal({ onToggleTheme }: { onToggleTheme?: () => void }) {
  const [cmd, setCmd] = useState("");
  const [lines, setLines] = useState([
    { text: "rahul-cv v2.0 — an interactive résumé shell.", color: "var(--dim)" },
    { text: 'Type `help` to see what I can answer.', color: "var(--muted)" },
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const termRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    termRef.current?.scrollTo(0, termRef.current.scrollHeight);
  }, [lines]);

  const execute = (raw: string) => {
    const command = raw.trim().toLowerCase();
    if (!command) return;

    setHistory((prev) => [...prev, command]);
    setHistIdx(-1);
    setCmd("");

    // Echo the prompt line first.
    setLines((prev) => [...prev, { text: `rahul@portfolio ~ % ${command}`, color: "var(--acc)" }]);

    if (command === "clear") {
      setLines([]);
      return;
    }

    if (command === "theme") {
      onToggleTheme?.();
      setLines((prev) => [...prev, { text: portfolioData.terminalCommands.theme, color: "var(--text)" }]);
      return;
    }

    if (command === "resume") {
      const a = document.createElement("a");
      a.href = contactInfo.resume;
      a.download = "Rahul_Compani_Resume.pdf";
      a.click();
      setLines((prev) => [...prev, { text: portfolioData.terminalCommands.resume, color: "var(--text)" }]);
      return;
    }

    const output = portfolioData.terminalCommands[command as keyof typeof portfolioData.terminalCommands];

    if (output) {
      setLines((prev) => [...prev, { text: output, color: "var(--text)" }]);
    } else {
      setLines((prev) => [
        ...prev,
        { text: `command not found: ${command} — type \`help\` for the full list`, color: "#ff5f56" },
      ]);
    }
  };

  const runCommand = (e: React.FormEvent) => {
    e.preventDefault();
    execute(cmd);
  };

  const suggestions = ["about", "experience", "projects", "skills", "photography", "education", "contact", "resume", "help"];

  return (
    <section id="terminal" style={{ maxWidth: "940px", margin: "0 auto", padding: "20px 24px 130px", position: "relative", zIndex: 1 }}>
      <SectionHead eyebrow="07 — Interview me" title="Skip the scroll. Just ask." style={{ marginBottom: "34px" }} titleStyle={{ margin: "0 0 12px" }}>
        <p style={{ fontSize: "15px", color: "var(--muted)", margin: 0, maxWidth: "600px" }}>
          A live shell into my CV — type a command or tap one below.{" "}
          <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "var(--acc)" }}>help</span> lists everything.
        </p>
      </SectionHead>

      <motion.div
        initial={{ opacity: 0, y: 46, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ type: "spring", stiffness: 150, damping: 22 }}
        style={{ background: "var(--panel2)", border: "1px solid var(--line2)", borderRadius: "18px", overflow: "hidden", boxShadow: "var(--shadow)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "13px 16px", borderBottom: "1px solid var(--line)", background: "var(--panel)" }}>
          <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#ff5f57" }} />
          <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#febc2e" }} />
          <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#28c840" }} />
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11.5px", color: "var(--dim)", marginLeft: "10px" }}>
            rahul@portfolio — zsh
          </span>
        </div>
        <div
          ref={termRef}
          onClick={() => inputRef.current?.focus()}
          className="term"
          style={{ height: "340px", overflowY: "auto", padding: "20px", fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", lineHeight: 1.75 }}
        >
          {lines.map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              style={{ color: l.color, whiteSpace: "pre-wrap", marginBottom: "2px" }}
            >
              {l.text}
            </motion.div>
          ))}
          <form onSubmit={runCommand} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
            <span style={{ color: "var(--acc)", flex: "none" }}>rahul@portfolio ~ %</span>
            <input
              ref={inputRef}
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (histIdx < history.length - 1) {
                    const newIdx = histIdx + 1;
                    setHistIdx(newIdx);
                    setCmd(history[history.length - 1 - newIdx]);
                  }
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (histIdx > 0) {
                    const newIdx = histIdx - 1;
                    setHistIdx(newIdx);
                    setCmd(history[history.length - 1 - newIdx]);
                  } else if (histIdx === 0) {
                    setHistIdx(-1);
                    setCmd("");
                  }
                }
              }}
              placeholder="try: experience"
              spellCheck="false"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: "var(--text)",
                fontFamily: "inherit",
                fontSize: "13px",
                padding: 0,
                outline: "none",
              }}
            />
          </form>
        </div>
        <Stagger gap={0.04} delay={0.3} style={{ display: "flex", flexWrap: "wrap", gap: "8px", padding: "16px", borderTop: "1px solid var(--line)", background: "var(--panel)" }}>
          {suggestions.map((sg, i) => (
            <motion.button
              key={i}
              variants={pop}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                execute(sg);
                inputRef.current?.focus();
              }}
              className="chip"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11.5px",
                padding: "6px 12px",
                borderRadius: "7px",
                border: "1px solid var(--line)",
                color: "var(--muted)",
                background: "var(--soft)",
                cursor: "pointer",
              }}
            >
              {sg}
            </motion.button>
          ))}
        </Stagger>
      </motion.div>
    </section>
  );
}