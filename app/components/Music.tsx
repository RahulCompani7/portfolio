"use client";

import BrandLogo from "./BrandLogo";
import {
  formatDuration,
  formatPlayedAt,
  type SpotifyFeed,
  type SpotifyTrack,
} from "@/lib/spotify";

/** Spotify brand green. Used as this section's accent, per their guidelines. */
const SPOTIFY_GREEN = "#1ED760";

/** Three bars that animate only while something is actually playing. */
function Equaliser({ playing }: { playing: boolean }) {
  return (
    <span className={`eq${playing ? " eq-on" : ""}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function TrackRow({ track, index }: { track: SpotifyTrack; index?: number }) {
  return (
    <a href={track.url} target="_blank" rel="noreferrer" className="mu-row">
      {typeof index === "number" && <span className="mu-rank">{String(index + 1).padStart(2, "0")}</span>}
      {track.albumArt ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={track.albumArt} alt="" className="mu-row-art" loading="lazy" />
      ) : (
        <span className="mu-row-art mu-row-art-empty" aria-hidden="true" />
      )}
      <span className="mu-row-text">
        <span className="mu-row-title">{track.title}</span>
        <span className="mu-row-sub">{track.artists}</span>
      </span>
      <span className="mu-row-meta">
        {track.playedAt ? formatPlayedAt(track.playedAt) : formatDuration(track.durationMs)}
      </span>
    </a>
  );
}

/**
 * The full music profile — what the Music card in Off the clock opens into.
 * The parent fetches and polls the feed, and only renders this when it's live.
 */
export default function Music({ feed }: { feed: SpotifyFeed }) {
  const now = feed.nowPlaying ?? null;
  const headline = now ?? feed.recent[0] ?? null;
  const isPlaying = Boolean(now?.isPlaying);

  // The album-art colour rides in as a CSS variable so styling stays in CSS.
  // Falls back to the site accent whenever nothing is playing.
  // Spotify green is the resting accent for this section; the album-art colour
  // overrides it whenever something is actually playing.
  const brandVars = { "--brand": SPOTIFY_GREEN } as React.CSSProperties;
  const artVars = feed.artColour
    ? ({ ...brandVars, "--art": feed.artColour.safe, "--artRaw": feed.artColour.raw } as React.CSSProperties)
    : brandVars;

  const peakGenre = feed.genres?.[0]?.count ?? 1;
  const peakDecade = feed.decades?.length
    ? Math.max(...feed.decades.map((d) => d.count))
    : 1;

  return (
    <div style={artVars}>
      {/* Now playing — falls back to the last track when nothing is on. */}
      <div className={`mu-now${feed.artColour ? " mu-now-tinted" : ""}`}>
        {headline ? (
          <>
            {headline.albumArt ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={headline.albumArt} alt={headline.album ?? ""} className="mu-now-art" />
            ) : (
              <div className="mu-now-art mu-row-art-empty" aria-hidden="true" />
            )}

            <div className="mu-now-body">
              <div className="mu-now-label">
                <Equaliser playing={isPlaying} />
                {isPlaying ? "Playing now" : "Last played"}
                <span className="mu-source">
                  <BrandLogo src="https://cdn.simpleicons.org/spotify" size={13} alt="" />
                  on Spotify
                </span>
              </div>

              <a href={headline.url} target="_blank" rel="noreferrer" className="mu-now-title">
                {headline.title}
              </a>

              <div className="mu-now-artist">{headline.artists}</div>

              {headline.album && <div className="mu-now-album">{headline.album}</div>}

              {isPlaying && headline.progressMs != null && headline.durationMs ? (
                <div className="mu-progress" aria-hidden="true">
                  <div
                    className="mu-progress-bar"
                    style={{ width: `${Math.min(100, (headline.progressMs / headline.durationMs) * 100)}%` }}
                  />
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </div>

      {/* Genre fingerprint — aggregated across the top-artist sample. */}
      {!!feed.genres.length && (
        <div style={{ marginTop: "44px" }}>
          <h3 className="mu-subhead">This month sounds like</h3>
          <div className="mu-genres">
            {feed.genres.map((genre) => (
              <span
                key={genre.name}
                className="mu-genre"
                style={{ opacity: 0.45 + 0.55 * (genre.count / peakGenre) }}
                title={`${genre.count} of your top artists`}
              >
                {genre.name}
                <i className="mu-genre-bar" style={{ width: `${(genre.count / peakGenre) * 100}%` }} />
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Decade spread */}
      {feed.decades && feed.decades.length > 1 && feed.yearRange && (
        <div style={{ marginTop: "44px" }}>
          <h3 className="mu-subhead">
            Released {feed.yearRange.min}–{feed.yearRange.max}
          </h3>
          <div className="mu-decades">
            {feed.decades.map((bucket) => (
              <div key={bucket.decade} className="mu-decade">
                <div className="mu-decade-track">
                  <div
                    className="mu-decade-fill"
                    style={{ height: `${Math.max(6, (bucket.count / peakDecade) * 100)}%` }}
                  />
                </div>
                <span className="mu-decade-label">{`'${String(bucket.decade).slice(2)}`}</span>
                <span className="mu-decade-count">{bucket.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top artists */}
      {!!feed.topArtists.length && (
        <div style={{ marginTop: "44px" }}>
          <h3 className="mu-subhead">Top artists · last month</h3>
          <div className="mu-artists">
            {feed.topArtists.map((artist) => (
              <a key={artist.id} href={artist.url} target="_blank" rel="noreferrer" className="mu-artist">
                {artist.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={artist.imageUrl} alt="" className="mu-artist-img" loading="lazy" />
                ) : (
                  <span className="mu-artist-img mu-row-art-empty" aria-hidden="true" />
                )}
                <span className="mu-artist-name">{artist.name}</span>
                {artist.genres[0] && <span className="mu-artist-genre">{artist.genres[0]}</span>}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Two columns: top tracks and recent */}
      <div className="mu-columns">
        {!!feed.topTracks.length && (
          <div>
            <h3 className="mu-subhead">Top tracks · last month</h3>
            <div className="mu-list">
              {feed.topTracks.map((track, i) => (
                <TrackRow key={track.id} track={track} index={i} />
              ))}
            </div>
          </div>
        )}

        {!!feed.recent.length && (
          <div>
            <h3 className="mu-subhead">Recently played</h3>
            <div className="mu-list">
              {feed.recent.slice(0, 5).map((track) => (
                <TrackRow key={`${track.id}-${track.playedAt ?? ""}`} track={track} />
              ))}
            </div>
          </div>
        )}
      </div>

      {feed.profile?.url && (
        <div style={{ marginTop: "34px", display: "flex", justifyContent: "center" }}>
          <a href={feed.profile.url} target="_blank" rel="noreferrer" className="btn mu-spotify-link">
            <BrandLogo src="https://cdn.simpleicons.org/spotify" size={18} alt="Spotify" />
            {feed.profile.name ? `${feed.profile.name} on Spotify` : "Open in Spotify"} →
          </a>
        </div>
      )}
    </div>
  );
}
