"use client";

/**
 * Shared Framer Motion building blocks, so every section moves with the same
 * rhythm as the Off the clock bento: springy, quick, never in the way.
 *
 * Everything respects prefers-reduced-motion — the page-level MotionConfig
 * drops transforms, and the pointer effects (tilt, magnetic) switch off.
 */

import { Fragment, useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";

export const EASE = [0.2, 0.8, 0.2, 1] as const;
const VIEW = { once: true, amount: 0.18 } as const;

/* ------------------------------------------------------------- variants -- */

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

/** Cards: rise and settle on a spring, then let their own chips stagger in. */
export const item: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 210, damping: 26, staggerChildren: 0.035, delayChildren: 0.18 },
  },
};

/** Small things (chips, dots, list rows) that pop in after their card. */
export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.6, y: 8 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 22 } },
};

export const slideIn: Variants = {
  hidden: { opacity: 0, x: -18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } },
};

const word: Variants = {
  hidden: { y: "110%", rotate: 4 },
  show: { y: "0%", rotate: 0, transition: { duration: 0.85, ease: EASE } },
};

/* ----------------------------------------------------------- primitives -- */

type DivProps = HTMLMotionProps<"div">;

/** Fade + rise once, when scrolled into view. */
export function Reveal({ delay = 0, y = 28, children, ...rest }: DivProps & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEW}
      transition={{ duration: 0.7, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Orchestrates children that use the `item` / `pop` / `fadeUp` variants.
 * `immediate` plays on mount (hero) instead of on scroll.
 */
export function Stagger({
  gap = 0.09,
  delay = 0,
  immediate = false,
  children,
  ...rest
}: DivProps & { gap?: number; delay?: number; immediate?: boolean }) {
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: VIEW };
  return (
    <motion.div
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * A staggered child with an optional 3D tilt that follows the mouse.
 * The tilt sits on this wrapper so a card's own CSS hover lift still works.
 */
export function Item({
  tilt = 0,
  reveal = true,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}: DivProps & { tilt?: number; reveal?: boolean }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 170, damping: 15 });
  const ry = useSpring(0, { stiffness: 170, damping: 15 });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (!tilt || reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * tilt * 2);
    ry.set(((e.clientX - r.left) / r.width - 0.5) * tilt * 2);
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      variants={reveal ? item : undefined}
      style={tilt ? { display: "grid", rotateX: rx, rotateY: ry, transformPerspective: 1000, ...style } : { display: "grid", ...style }}
      onPointerMove={move}
      onPointerLeave={leave}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Hover pull towards the pointer, spring back on leave. */
export function Magnetic({
  strength = 0.28,
  style,
  children,
  ...rest
}: HTMLMotionProps<"a"> & { strength?: number }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 18 });
  const y = useSpring(0, { stiffness: 260, damping: 18 });
  return (
    <motion.a
      style={{ display: "inline-block", x, y, ...style }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.96 }}
      {...rest}
    >
      {children}
    </motion.a>
  );
}

/** "50%" counts up from 0% the first time it is seen. */
export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();

  // Server HTML keeps the real figure; the client zeroes it until it's seen.
  useEffect(() => {
    if (target === null || reduce || !ref.current) return;
    ref.current.textContent = `0${suffix}`;
  }, [target, suffix, reduce]);

  useEffect(() => {
    const el = ref.current;
    if (target === null || reduce || !inView || !el) return;
    const controls = animate(0, target, {
      duration: 1.5,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, target, suffix, reduce]);

  return <span ref={ref}>{value}</span>;
}

/* -------------------------------------------------------- section heads -- */

const EYEBROW: CSSProperties = {
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: "11.5px",
  fontWeight: 600,
  letterSpacing: "0.16em",
  color: "var(--acc)",
  textTransform: "uppercase",
  marginBottom: "16px",
};

const H2: CSSProperties = {
  fontFamily: "'Bricolage Grotesque', sans-serif",
  fontSize: "clamp(30px, 4.2vw, 50px)",
  fontWeight: 800,
  letterSpacing: "-0.035em",
  margin: 0,
  color: "var(--head)",
};

/** Eyebrow slides in, then the headline rises word by word out of a mask. */
export function SectionHead({
  eyebrow,
  title,
  style,
  titleStyle,
  children,
}: {
  eyebrow: string;
  title: string;
  style?: CSSProperties;
  titleStyle?: CSSProperties;
  children?: ReactNode;
}) {
  const words = title.split(" ");
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={VIEW}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.055 } } }}
      style={style}
    >
      <motion.div variants={slideIn} style={EYEBROW}>
        {eyebrow}
      </motion.div>
      <h2 style={{ ...H2, ...titleStyle }}>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.14em", marginBottom: "-0.14em" }}>
              <motion.span variants={word} style={{ display: "inline-block", transformOrigin: "left bottom" }}>
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </h2>
      {children ? <motion.div variants={fadeUp}>{children}</motion.div> : null}
    </motion.div>
  );
}
