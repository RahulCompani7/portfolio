"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import BrandLogo from "./BrandLogo";
import {
  formatPostDate,
  profileUrlFor,
  snapshotHandle,
  type InstagramFeed,
  type InstagramPost,
} from "@/lib/instagram";

/** How many frames show before the viewer asks for the rest. */
const PREVIEW_COUNT = 6;

/** Instagram's primary brand pink, used sparingly as this section's accent. */
const INSTAGRAM_PINK = "#E1306C";

/**
 * A camera aperture, drawn from scratch — deliberately not Instagram's mark,
 * which is a trademarked logo. Reads as "photography" and will not look dated
 * when Instagram next rebrands.
 */
function ApertureIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flex: "none" }}>
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 2.75 L17.5 12 M17.5 12 L12 21.25 M12 21.25 L6.5 12 M6.5 12 L12 2.75"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <circle cx="12" cy="12" r="3.1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/* ------------------------------------------------------------ lightbox --- */

function Lightbox({
  posts,
  index,
  onClose,
  onNavigate,
}: {
  posts: InstagramPost[];
  index: number;
  onClose: () => void;
  onNavigate: (next: number) => void;
}) {
  const post = posts[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((index + 1) % posts.length);
      if (e.key === "ArrowLeft") onNavigate((index - 1 + posts.length) % posts.length);
    };
    window.addEventListener("keydown", onKey);

    // Stop the page scrolling behind the overlay.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, posts.length, onClose, onNavigate]);

  if (!post) return null;

  return (
    <div
      className="lb-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={post.title ?? "Photograph"}
      onClick={onClose}
    >
      <button className="lb-close" onClick={onClose} aria-label="Close">
        ✕
      </button>

      {posts.length > 1 && (
        <>
          <button
            className="lb-nav lb-prev"
            aria-label="Previous photograph"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((index - 1 + posts.length) % posts.length);
            }}
          >
            ‹
          </button>
          <button
            className="lb-nav lb-next"
            aria-label="Next photograph"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((index + 1) % posts.length);
            }}
          >
            ›
          </button>
        </>
      )}

      {/* Stop clicks on the photo itself from dismissing the overlay. */}
      <figure className="lb-figure" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.src} alt={post.title ?? "Photograph"} className="lb-img" />
        <figcaption className="lb-caption">
          <div style={{ minWidth: 0 }}>
            {post.title && <div className="lb-title">{post.title}</div>}
            <div className="lb-meta">
              {formatPostDate(post.timestamp)} · {index + 1} of {posts.length}
            </div>
          </div>
          <a href={post.permalink} target="_blank" rel="noreferrer" className="lb-link">
            View on Instagram →
          </a>
        </figcaption>
      </figure>
    </div>
  );
}

/* --------------------------------------------------------------- main ---- */

/**
 * The full gallery — what the Photography card in Off the clock opens into.
 * The feed is fetched once by the parent and passed in.
 */
export default function Photography({ feed }: { feed: InstagramFeed }) {
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const navigate = useCallback((next: number) => setLightboxIndex(next), []);

  const posts = feed.posts;
  const handle = feed.handle ?? snapshotHandle;
  const visible = showAll ? posts : posts.slice(0, PREVIEW_COUNT);
  const hidden = posts.length - visible.length;

  return (
    <div style={{ "--brand": INSTAGRAM_PINK } as React.CSSProperties}>
      {/* Account strip */}
      <div className="photo-account">
        <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }}>
          {feed.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={feed.avatarUrl} alt={handle ? `@${handle}` : "Profile"} className="photo-avatar" />
          ) : (
            <div className="photo-avatar photo-avatar-fallback" aria-hidden="true">
              <ApertureIcon size={20} />
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "17px", fontWeight: 800, color: "var(--head)", letterSpacing: "-0.02em" }}>
              {handle ? `@${handle}` : "Photography"}
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11.5px", color: "var(--dim)", marginTop: "3px", letterSpacing: "0.06em" }}>
              {feed.mediaCount ? `${feed.mediaCount} posts` : `${posts.length} frames`}
              {feed.source === "fallback" ? " · cached" : ""}
            </div>
          </div>
        </div>

        <a href={profileUrlFor(handle)} target="_blank" rel="noreferrer" className="photo-follow">
          <BrandLogo src="https://cdn.simpleicons.org/instagram" size={18} alt="Instagram" />
          Follow on Instagram
        </a>
      </div>

      {/* Masonry: every frame at its own aspect ratio, nothing cropped. */}
      <div className="photo-masonry">
        {visible.map((post, i) => (
              <button
                key={post.id}
                className="photo-item photo-button"
                onClick={() => setLightboxIndex(i)}
                aria-label={`${post.title ?? "Photograph"} — open larger`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.src} alt={post.title ?? `Photograph ${i + 1}`} loading={i < 3 ? "eager" : "lazy"} className="photo-img" />
                <span className="photo-hover">
                  <span className="photo-hover-date">{formatPostDate(post.timestamp)}</span>
                  {post.mediaType === "CAROUSEL_ALBUM" && <span className="photo-badge">Series</span>}
                </span>
              </button>
            ))}
      </div>

      {hidden > 0 && (
        <div style={{ marginTop: "34px", display: "flex", justifyContent: "center" }}>
          <button onClick={() => setShowAll(true)} className="btn photo-more">
            Show all {posts.length} photographs
          </button>
        </div>
      )}

      {showAll && posts.length > PREVIEW_COUNT && (
        <div style={{ marginTop: "34px", display: "flex", justifyContent: "center" }}>
          <button onClick={() => setShowAll(false)} className="btn photo-more">
            Show fewer
          </button>
        </div>
      )}

      {/* Portalled: the opening card animates with transforms, and a transformed
          ancestor would trap a position:fixed overlay inside the card. */}
      {lightboxIndex !== null &&
        createPortal(
          <Lightbox posts={visible} index={lightboxIndex} onClose={closeLightbox} onNavigate={navigate} />,
          document.body
        )}
    </div>
  );
}
