import type { ReactNode } from "react";

function S({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      {children}
    </svg>
  );
}

const ink = "var(--sq-ink)";
const gold = "var(--sq-yellow)";
const cream = "var(--sq-white)";
const coral = "var(--sq-hot)";
const sky = "var(--sq-cyan)";
const mint = "var(--sq-green)";

export function Icon({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span style={{ width: size, height: size, display: "inline-flex" }}>
      <Glyph name={name} />
    </span>
  );
}

export function Glyph({ name }: { name: string }) {
  switch (name) {
    case "gear":
      return (
        <S>
          <circle cx="24" cy="24" r="8" fill={gold} stroke={ink} strokeWidth="3" />
          <path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "flame":
      return (
        <S>
          <path d="M24 6c2 8 10 10 10 20a10 10 0 1 1-20 0c0-6 4-8 6-14 2 4 4 4 4-6z" fill={coral} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "bolt":
      return (
        <S>
          <path d="M26 4 10 28h12L18 44l20-26H26z" fill={gold} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </S>
      );
    case "drop":
      return (
        <S>
          <path d="M24 6c8 10 12 16 12 24a12 12 0 1 1-24 0c0-8 4-14 12-24z" fill={sky} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "wind":
      return (
        <S>
          <path d="M8 16h20a6 6 0 1 0-2-8M8 24h26a5 5 0 1 1-2 8M8 32h16" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "leaf":
      return (
        <S>
          <path d="M10 34c12-2 22-12 24-26-14 2-24 12-24 26z" fill={mint} stroke={ink} strokeWidth="3" />
          <path d="M16 28c6-6 12-10 16-14" fill="none" stroke={ink} strokeWidth="3" />
        </S>
      );
    case "atom":
      return (
        <S>
          <circle cx="24" cy="24" r="4" fill={coral} stroke={ink} strokeWidth="3" />
          <ellipse cx="24" cy="24" rx="16" ry="7" fill="none" stroke={ink} strokeWidth="3" />
          <ellipse cx="24" cy="24" rx="16" ry="7" transform="rotate(60 24 24)" fill="none" stroke={ink} strokeWidth="3" />
          <ellipse cx="24" cy="24" rx="16" ry="7" transform="rotate(120 24 24)" fill="none" stroke={ink} strokeWidth="3" />
        </S>
      );
    case "planet":
      return (
        <S>
          <circle cx="24" cy="24" r="10" fill={sky} stroke={ink} strokeWidth="3" />
          <ellipse cx="24" cy="24" rx="18" ry="6" fill="none" stroke={gold} strokeWidth="3" />
        </S>
      );
    case "globe":
      return (
        <S>
          <circle cx="24" cy="24" r="14" fill={sky} stroke={ink} strokeWidth="3" />
          <path d="M10 24h28M24 10c4 4 6 8 6 14s-2 10-6 14c-4-4-6-8-6-14s2-10 6-14z" fill="none" stroke={ink} strokeWidth="3" />
        </S>
      );
    case "book":
      return (
        <S>
          <path d="M8 10h14v28H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4zm18 0h14a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H26V10z" fill={cream} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "scroll":
      return (
        <S>
          <path d="M12 12h22a6 6 0 0 1 0 12H14v12h18" fill={cream} stroke={ink} strokeWidth="3" />
          <circle cx="14" cy="12" r="4" fill={gold} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "crown":
      return (
        <S>
          <path d="M8 18l6 14h20l6-14-8 6-8-12-8 12z" fill={gold} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </S>
      );
    case "sword":
      return (
        <S>
          <path d="M28 6l8 8-16 16-8-8z" fill={cream} stroke={ink} strokeWidth="3" />
          <path d="M18 28l-8 8M12 32l6 2 2 6" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "shield":
      return (
        <S>
          <path d="M24 6l14 6v10c0 10-6 16-14 20C16 38 10 32 10 22V12z" fill={sky} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "compass":
      return (
        <S>
          <circle cx="24" cy="26" r="14" fill={gold} stroke={ink} strokeWidth="3" />
          <circle cx="24" cy="26" r="9" fill={cream} stroke={ink} strokeWidth="3" />
          <path d="M24 18l4 10-10 4 6-14z" fill={coral} stroke={ink} strokeWidth="2" />
        </S>
      );
    case "map":
      return (
        <S>
          <path d="M8 12l10-4 12 4 10-4v28l-10 4-12-4-10 4z" fill={cream} stroke={ink} strokeWidth="3" />
          <path d="M18 8v28M30 12v28" stroke={ink} strokeWidth="3" />
        </S>
      );
    case "flask":
      return (
        <S>
          <path d="M18 6h12M20 6v10L10 38a8 8 0 0 0 7 6h14a8 8 0 0 0 7-6L28 16V6" fill={mint} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "brain":
      return (
        <S>
          <path d="M16 18a6 6 0 0 1 4-10 6 6 0 0 1 10 2 6 6 0 0 1 6 8 6 6 0 0 1-2 12c-2 6-6 8-10 8s-8-2-10-8a6 6 0 0 1-2-12z" fill={coral} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "heart":
      return (
        <S>
          <path d="M24 40s-14-8-14-18a8 8 0 0 1 14-4 8 8 0 0 1 14 4c0 10-14 18-14 18z" fill={coral} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "coin":
      return (
        <S>
          <ellipse cx="24" cy="24" rx="14" ry="14" fill={gold} stroke={ink} strokeWidth="3" />
          <path d="M24 14v20M18 20h8a4 4 0 0 1 0 8h-8" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "chart":
      return (
        <S>
          <path d="M8 36h32" stroke={ink} strokeWidth="3" />
          <path d="M12 30l8-10 6 6 10-14" fill="none" stroke={coral} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "clock":
      return (
        <S>
          <circle cx="24" cy="26" r="14" fill={cream} stroke={ink} strokeWidth="3" />
          <path d="M24 18v8l6 4" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "anchor":
      return (
        <S>
          <circle cx="24" cy="12" r="4" fill={sky} stroke={ink} strokeWidth="3" />
          <path d="M24 16v20M14 24h20M12 32c2 6 6 8 12 8s10-2 12-8" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "mountain":
      return (
        <S>
          <path d="M4 38l12-20 6 8 6-12 16 24z" fill={mint} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </S>
      );
    case "wave":
      return (
        <S>
          <path d="M4 20c4 0 4 6 8 6s4-6 8-6 4 6 8 6 4-6 8-6 4 6 8 6M4 30c4 0 4 6 8 6s4-6 8-6 4 6 8 6 4-6 8-6 4 6 8 6" fill="none" stroke={sky} strokeWidth="3" strokeLinecap="round" />
        </S>
      );
    case "key":
      return (
        <S>
          <circle cx="16" cy="20" r="8" fill={gold} stroke={ink} strokeWidth="3" />
          <path d="M22 24l16 10v6h-6v-4h-4v-4" fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </S>
      );
    case "piston":
      return (
        <S>
          <rect x="16" y="6" width="16" height="10" rx="2" fill={gold} stroke={ink} strokeWidth="3" />
          <rect x="20" y="16" width="8" height="12" fill={cream} stroke={ink} strokeWidth="3" />
          <rect x="12" y="28" width="24" height="12" rx="3" fill={coral} stroke={ink} strokeWidth="3" />
        </S>
      );
    case "spark":
      return (
        <S>
          <path d="M24 4l3 12 12 3-12 3-3 12-3-12-12-3 12-3z" fill={gold} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </S>
      );
    case "camp":
      return (
        <S>
          <path d="M8 36l16-22 16 22z" fill={coral} stroke={ink} strokeWidth="3" />
          <path d="M24 14v22" stroke={ink} strokeWidth="3" />
        </S>
      );
    default:
      return (
        <S>
          <circle cx="24" cy="24" r="12" fill={gold} stroke={ink} strokeWidth="3" />
        </S>
      );
  }
}

export function HeroArt({ id }: { id: string }) {
  if (id === "brick") {
    return (
      <S>
        <ellipse cx="24" cy="42" rx="12" ry="3" fill="var(--sq-muted)" opacity="0.25" />
        <rect x="12" y="22" width="24" height="16" rx="6" fill="var(--sq-muted)" stroke={ink} strokeWidth="3" />
        <rect x="10" y="10" width="28" height="18" rx="6" fill="var(--sq-muted)" stroke={ink} strokeWidth="3" />
        <rect x="16" y="14" width="16" height="6" rx="2" fill={sky} stroke={ink} strokeWidth="2" />
        <circle cx="20" cy="22" r="1.4" fill={ink} />
        <circle cx="28" cy="22" r="1.4" fill={ink} />
      </S>
    );
  }
  if (id === "nova") {
    return (
      <S>
        <ellipse cx="24" cy="42" rx="12" ry="3" fill="var(--sq-muted)" opacity="0.25" />
        <path d="M24 8l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill={gold} stroke={ink} strokeWidth="2" />
        <circle cx="24" cy="26" r="12" fill={sky} stroke={ink} strokeWidth="3" />
        <path d="M14 22c2-4 6-6 10-6s8 2 10 6" fill={cream} stroke={ink} strokeWidth="2" />
        <circle cx="20" cy="26" r="1.6" fill={ink} />
        <circle cx="28" cy="26" r="1.6" fill={ink} />
        <path d="M20 31h8" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      </S>
    );
  }
  if (id === "sage") {
    return (
      <S>
        <ellipse cx="24" cy="42" rx="12" ry="3" fill="var(--sq-muted)" opacity="0.25" />
        <circle cx="24" cy="22" r="12" fill={mint} stroke={ink} strokeWidth="3" />
        <circle cx="19" cy="22" r="4" fill={cream} stroke={ink} strokeWidth="2" />
        <circle cx="29" cy="22" r="4" fill={cream} stroke={ink} strokeWidth="2" />
        <circle cx="19" cy="22" r="1.5" fill={ink} />
        <circle cx="29" cy="22" r="1.5" fill={ink} />
        <path d="M16 34h16v6H16z" fill={cream} stroke={ink} strokeWidth="3" />
        <path d="M24 34v6" stroke={ink} strokeWidth="2" />
      </S>
    );
  }
  return (
    <S>
      <ellipse cx="24" cy="42" rx="12" ry="3" fill="var(--sq-muted)" opacity="0.25" />
      <path d="M14 16l-4-8 8 4M34 16l4-8-8 4" fill="var(--sq-muted)" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="12" fill="var(--sq-muted)" stroke={ink} strokeWidth="3" />
      <rect x="16" y="18" width="16" height="7" rx="3" fill={ink} />
      <circle cx="20" cy="21" r="1.5" fill={gold} />
      <circle cx="28" cy="21" r="1.5" fill={gold} />
      <path d="M20 30h8" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </S>
  );
}
