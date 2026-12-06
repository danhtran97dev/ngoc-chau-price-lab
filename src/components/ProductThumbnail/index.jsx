export function ProductThumbnail({ product: p, large: big = false }) {
  return (
    <div className={"thumb " + (big ? "big" : "")} aria-label="Ảnh minh họa">
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {p.cat === "N" ? (
          <>
            <ellipse cx="32" cy="39" rx="18" ry="14" />
            <ellipse cx="32" cy="39" rx="12" ry="9" />
            <path d="M24 25 21 18 27 12h10l6 6-3 7 -8 7z M21 18h22 M27 12l5 20 5-20" />
          </>
        ) : (
          <path d="M20 13c-8 0-9 11-2 12v5m24-17c8 0 9 11 2 12v5 M18 30 10 41l8 12 8-12z M44 30l-8 11 8 12 8-12z" />
        )}
      </svg>
    </div>
  );
}
