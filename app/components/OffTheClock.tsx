"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion, type Transition, type Variants } from "framer-motion";
import type { InstagramFeed } from "@/lib/instagram";
import type { SpotifyFeed, SpotifyTrack } from "@/lib/spotify";
import BrandLogo from "./BrandLogo";
import Music from "./Music";
import Photography from "./Photography";
import { SectionHead } from "./motion";

/**
 * Off the clock — photography and music as a bento of two cards.
 *
 * Collapsed, each card is a small teaser: a fanned stack of the newest prints,
 * and a record sliding out of its sleeve. Opening one morphs it to full width
 * with the complete gallery or music profile inside, while the other folds
 * into a slim row beneath it. Framer Motion's layout animations handle the
 * morph, so the grid reflows smoothly instead of jumping.
 *
 * This component owns the data for both, so the teaser and the full view
 * share a single request each.
 */

type Panel = "photos" | "music";

const SPRING: Transition = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 };

const FADE: Variants = {
  initial: { opacity: 0, y: 14, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1], delay: 0.08 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

/* ------------------------------------------------------------------ data -- */

type Remote<T> = { data: T | null; failed: boolean };

/** Fetch JSON once, optionally re-polling while the tab is visible. */
function useRemote<T>(url: string, pollMs?: number): Remote<T> {
  const [state, setState] = useState<Remote<T>>({ data: null, failed: false });

  useEffect(() => {
    const controller = new AbortController();

    const load = () =>
      fetch(url, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((data: T) => setState({ data, failed: false }))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          // Keep whatever we already had; a failed re-poll shouldn't blank it.
          setState((prev) => (prev.data ? prev : { data: null, failed: true }));
        });

    load();

    const id = pollMs
      ? setInterval(() => {
          if (document.visibilityState === "visible") load();
        }, pollMs)
      : undefined;

    return () => {
      controller.abort();
      if (id) clearInterval(id);
    };
  }, [url, pollMs]);

  return state;
}

/* ------------------------------------------------------------- previews -- */

/** Resting and fanned-out poses for the three prints. */
const PRINT: Variants = {
  rest: (i: number) => ({
    rotate: [-8, 5, -1.5][i] ?? 0,
    x: [-18, 16, 0][i] ?? 0,
    y: 0,
    transition: SPRING,
  }),
  fan: (i: number) => ({
    rotate: [-15, 13, -2][i] ?? 0,
    x: [-78, 78, 0][i] ?? 0,
    y: [8, 8, -12][i] ?? 0,
    transition: SPRING,
  }),
};

const ARROW: Variants = {
  rest: { x: 0 },
  fan: { x: 5, transition: SPRING },
};

function PhotosPreview({ feed }: { feed: InstagramFeed }) {
  // Last in the DOM sits on top, so the newest frame goes last.
  const prints = feed.posts.slice(0, 3).reverse();

  return (
    <div className="otc-compact">
      <div className="otc-visual otc-visual--photos">
        <div className="otc-stack">
          {prints.map((post, i) => (
            <motion.span
              key={post.id}
              className="otc-print"
              custom={i + (3 - prints.length)}
              variants={PRINT}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.src} alt="" />
            </motion.span>
          ))}
        </div>
      </div>

      <div className="otc-body">
        <span className="otc-kicker">
          <BrandLogo src="https://cdn.simpleicons.org/instagram" size={13} alt="" />
          Through the lens
        </span>
        <span className="otc-title">Photography</span>
        <span className="otc-sub">
          {feed.handle ? `@${feed.handle}` : "Instagram"} · {feed.mediaCount ?? feed.posts.length} posts
        </span>
        <span className="otc-cta">
          Open the gallery <motion.span variants={ARROW}>→</motion.span>
        </span>
      </div>
    </div>
  );
}

/** The record slides further out of its sleeve on hover. */
const DISC: Variants = {
  rest: { x: "34%", transition: SPRING },
  fan: { x: "56%", transition: SPRING },
};

function MusicPreview({ feed }: { feed: SpotifyFeed }) {
  const track: SpotifyTrack | null = feed.nowPlaying ?? feed.recent[0] ?? feed.topTracks[0] ?? null;
  const playing = Boolean(feed.nowPlaying?.isPlaying);
  const art = track?.albumArt ?? feed.topArtists[0]?.imageUrl ?? null;
  const label = feed.nowPlaying ? (playing ? "Playing now" : "Paused") : track ? "Last played" : "On repeat";

  return (
    <div className="otc-compact">
      <div className="otc-visual otc-visual--music">
        <div className="otc-record">
          <motion.div className="otc-disc-wrap" variants={DISC}>
            {/* Spins only while something is actually playing. */}
            <motion.div
              className="otc-disc"
              animate={playing ? { rotate: 360 } : { rotate: 0 }}
              transition={playing ? { duration: 5, ease: "linear", repeat: Infinity } : { duration: 0.6 }}
            >
              <span className="otc-disc-label">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {art ? <img src={art} alt="" /> : null}
              </span>
            </motion.div>
          </motion.div>

          <div className="otc-sleeve">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {art ? <img src={art} alt="" /> : null}
          </div>
        </div>
      </div>

      <div className="otc-body">
        <span className="otc-kicker">
          <span className={`eq${playing ? " eq-on" : ""}`} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {label}
          <BrandLogo src="https://cdn.simpleicons.org/spotify" size={13} alt="Spotify" />
        </span>
        <span className="otc-title otc-clip">{track?.title ?? "Music"}</span>
        <span className="otc-sub otc-clip">{track?.artists ?? "Top artists and tracks"}</span>
        {feed.genres.length > 0 && (
          <span className="otc-genres">
            {feed.genres.slice(0, 3).map((g) => (
              <span key={g.name}>{g.name}</span>
            ))}
          </span>
        )}
        <span className="otc-cta">
          Open the full profile <motion.span variants={ARROW}>→</motion.span>
        </span>
      </div>
    </div>
  );
}

function PhotosMini({ feed }: { feed: InstagramFeed }) {
  return (
    <div className="otc-mini">
      <span className="otc-mini-thumbs">
        {feed.posts.slice(0, 3).map((post) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={post.id} src={post.src} alt="" />
        ))}
      </span>
      <span className="otc-mini-text">
        <strong>Photography</strong>
        <span>{feed.mediaCount ?? feed.posts.length} posts</span>
      </span>
      <span className="otc-mini-open">Open ↗</span>
    </div>
  );
}

function MusicMini({ feed }: { feed: SpotifyFeed }) {
  const track = feed.nowPlaying ?? feed.recent[0] ?? feed.topTracks[0] ?? null;
  const playing = Boolean(feed.nowPlaying?.isPlaying);

  return (
    <div className="otc-mini">
      <span className="otc-mini-thumbs">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {track?.albumArt ? <img src={track.albumArt} alt="" className="otc-mini-round" /> : null}
      </span>
      <span className="otc-mini-text">
        <strong>{playing ? "Playing now" : "Music"}</strong>
        <span>{track ? `${track.title} · ${track.artists}` : "Top artists and tracks"}</span>
      </span>
      <span className="otc-mini-open">Open ↗</span>
    </div>
  );
}

/* ------------------------------------------------------------------ main -- */

export default function OffTheClock() {
  const ig = useRemote<InstagramFeed>("/api/instagram");
  // Now playing goes stale fast.
  const sp = useRemote<SpotifyFeed>("/api/spotify", 45_000);
  const [open, setOpen] = useState<Panel | null>(null);

  const photos = ig.data && ig.data.posts.length > 0 ? ig.data : null;
  const music =
    sp.data &&
    sp.data.source === "live" &&
    (sp.data.nowPlaying || sp.data.recent.length || sp.data.topArtists.length || sp.data.topTracks.length)
      ? sp.data
      : null;

  const settled = (ig.data || ig.failed) && (sp.data || sp.failed);

  // Esc folds an open card back into the bento.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // While a photo is open full-screen, Esc belongs to the lightbox: it
      // should close the photo, not also fold the gallery underneath it.
      if (document.querySelector(".lb-backdrop")) return;
      setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggle = (panel: Panel) => {
    const next = open === panel ? null : panel;
    setOpen(next);
    // Collapsing from the bottom of a long gallery: bring the section back
    // into view rather than leaving the reader stranded further down.
    if (!next) {
      const top = document.getElementById("offclock")?.getBoundingClientRect().top ?? 0;
      if (top < 0) {
        setTimeout(() => {
          document.getElementById("offclock")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    }
    // Bring the opened card's top into view once it starts growing.
    if (next) {
      setTimeout(() => {
        document.getElementById(`otc-${next}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  };

  const panels: Panel[] = [];
  if (photos) panels.push("photos");
  if (music) panels.push("music");
  // The open card leads; the other follows as a slim row.
  if (open) panels.sort((a, b) => (a === open ? -1 : b === open ? 1 : 0));

  // Nothing live and nothing coming: stay out of the page in production.
  if (settled && panels.length === 0) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <section id="offclock" className="otc-section">
        <SectionHeader />
        <div className="otc-dev">
          dev-only: no live data for either card.
          <br />
          instagram: {ig.data?.reason ?? (ig.failed ? "request failed" : "no posts")} · spotify:{" "}
          {sp.data?.reason ?? (sp.failed ? "request failed" : "no content")}
        </div>
      </section>
    );
  }

  return (
    <section id="offclock" className="otc-section">
      <SectionHeader />

      <MotionConfig reducedMotion="user" transition={SPRING}>
        <LayoutGroup>
          <div className={`otc-grid${panels.length === 1 ? " otc-grid--single" : ""}`}>
            {!settled && panels.length === 0 ? (
              <>
                <div className="otc-card otc-skel" aria-hidden="true" />
                <div className="otc-card otc-skel" aria-hidden="true" />
              </>
            ) : (
              panels.map((panel) => {
                const state = open === panel ? "open" : open ? "mini" : "compact";
                const label = panel === "photos" ? "Photography" : "Music";

                return (
                  <motion.article
                    key={panel}
                    id={`otc-${panel}`}
                    layout
                    className={`otc-card otc-card--${state}`}
                    style={{ borderRadius: 24 }}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {state === "open" ? (
                        <motion.div key="open" layout="position" variants={FADE} initial="initial" animate="animate" exit="exit">
                          <div className="otc-openbar">
                            <span className="otc-kicker">{panel === "photos" ? "Through the lens" : "On repeat"}</span>
                            <button className="otc-close" onClick={() => toggle(panel)} aria-expanded="true">
                              Collapse ↑
                            </button>
                          </div>
                          {panel === "photos" && photos ? <Photography feed={photos} /> : null}
                          {panel === "music" && music ? <Music feed={music} /> : null}
                          <div className="otc-closebar">
                            <button className="otc-close" onClick={() => toggle(panel)} aria-expanded="true">
                              Collapse ↑
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.button
                          key={state}
                          layout="position"
                          className="otc-hit"
                          onClick={() => toggle(panel)}
                          aria-expanded="false"
                          aria-label={`Open ${label}`}
                          variants={FADE}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                        >
                          {/* Hover drives the inner variants: prints fan, record slides. */}
                          <motion.div initial="rest" animate="rest" whileHover="fan">
                            {state === "compact" && panel === "photos" && photos ? <PhotosPreview feed={photos} /> : null}
                            {state === "compact" && panel === "music" && music ? <MusicPreview feed={music} /> : null}
                            {state === "mini" && panel === "photos" && photos ? <PhotosMini feed={photos} /> : null}
                            {state === "mini" && panel === "music" && music ? <MusicMini feed={music} /> : null}
                          </motion.div>
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })
            )}
          </div>
        </LayoutGroup>
      </MotionConfig>
    </section>
  );
}

function SectionHeader() {
  return (
    <SectionHead eyebrow="06 — Off the clock" title="When I'm not shipping" style={{ marginBottom: "34px" }} titleStyle={{ margin: "0 0 18px" }}>
      <p className="otc-lede">
        A camera and a queue of songs. Both update on their own — open either one.
      </p>
    </SectionHead>
  );
}
