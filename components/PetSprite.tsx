import type { ReactElement } from "react";
import type { PetId, PetVariant } from "@/lib/data";

type Palette = { body: string; belly: string; accent: string; detail: string };

const ink = "#1c1917";
const shine = "#fffef8";

const palettes: Record<PetId, Record<PetVariant, Palette>> = {
  frog: {
    base: { body: "#3d8c40", belly: "#8fce6a", accent: "#1f6b4a", detail: "#f4f7ef" },
    alt: { body: "#2f6f9f", belly: "#8ec4e0", accent: "#1d4e73", detail: "#f4f7ef" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#fff8e1" },
  },
  bunny: {
    base: { body: "#d7d2cc", belly: "#f7f4ee", accent: "#c47b8a", detail: "#1c1917" },
    alt: { body: "#c47b8a", belly: "#f3c9d0", accent: "#8a4454", detail: "#1c1917" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#3b2a10" },
  },
  pig: {
    base: { body: "#e7a0b0", belly: "#f6c9d2", accent: "#c46b84", detail: "#1c1917" },
    alt: { body: "#d7a05a", belly: "#f0d0a0", accent: "#8a5a28", detail: "#1c1917" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#3b2a10" },
  },
  parrot: {
    base: { body: "#1f8a4c", belly: "#f7f4ee", accent: "#e85d4c", detail: "#f4d35e" },
    alt: { body: "#3d5a99", belly: "#f7f4ee", accent: "#e85d4c", detail: "#f4d35e" },
    shiny: { body: "#e0b03a", belly: "#fff8e1", accent: "#c47b2a", detail: "#8a6410" },
  },
  cat: {
    base: { body: "#c47a3a", belly: "#f3ddc4", accent: "#8a4e22", detail: "#1c1917" },
    alt: { body: "#4a4a4a", belly: "#d7d2cc", accent: "#2a2a2a", detail: "#f4d35e" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#3b2a10" },
  },
  eagle: {
    base: { body: "#6b5344", belly: "#f3e6c8", accent: "#3f342c", detail: "#e0b03a" },
    alt: { body: "#f7f4ee", belly: "#d7d2cc", accent: "#3f342c", detail: "#e0b03a" },
    shiny: { body: "#e0b03a", belly: "#fff8e1", accent: "#8a6410", detail: "#f6de8d" },
  },
  dog: {
    base: { body: "#c68642", belly: "#f3ddc4", accent: "#6b3f22", detail: "#1c1917" },
    alt: { body: "#d7d2cc", belly: "#f7f4ee", accent: "#78716c", detail: "#1c1917" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#3b2a10" },
  },
  horse: {
    base: { body: "#8a5a32", belly: "#d7a05a", accent: "#3f2a1c", detail: "#1c1917" },
    alt: { body: "#2a2a2a", belly: "#4a4a4a", accent: "#1c1917", detail: "#f7f4ee" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#fff8e1" },
  },
  dragon: {
    base: { body: "#2f6b4f", belly: "#7dba62", accent: "#1c3d2e", detail: "#e85d4c" },
    alt: { body: "#6b3f8a", belly: "#c9a6e0", accent: "#3d2154", detail: "#f4d35e" },
    shiny: { body: "#e0b03a", belly: "#f6de8d", accent: "#8a6410", detail: "#fff8e1" },
  },
};

type ArtProps = { color: Palette; silhouette: boolean };

function Px({
  x,
  y,
  w,
  h,
  fill,
  silhouette,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  silhouette: boolean;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={silhouette ? "var(--text-muted)" : fill}
      opacity={silhouette ? 0.55 : 1}
    />
  );
}

function box(silhouette: boolean) {
  return (x: number, y: number, w: number, h: number, fill: string) => (
    <Px x={x} y={y} w={w} h={h} fill={fill} silhouette={silhouette} />
  );
}

function Frog({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      {p(8, 12, 8, 7, color.accent)}
      {p(9, 13, 6, 5, shine)}
      {p(11, 14, 3, 3, ink)}
      {p(11, 14, 1, 1, shine)}
      {p(24, 12, 8, 7, color.accent)}
      {p(25, 13, 6, 5, shine)}
      {p(26, 14, 3, 3, ink)}
      {p(26, 14, 1, 1, shine)}
      {p(6, 18, 4, 3, color.belly)}
      {p(30, 18, 4, 3, color.belly)}
      {p(15, 19, 1, 2, color.accent)}
      {p(16, 20, 8, 1, color.accent)}
      {p(24, 19, 1, 2, color.accent)}
      {p(9, 21, 22, 11, color.accent)}
      {p(10, 22, 20, 9, color.body)}
      {p(12, 23, 3, 2, color.accent)}
      {p(25, 24, 3, 2, color.accent)}
      {p(14, 25, 12, 5, color.belly)}
      {p(4, 24, 6, 4, color.body)}
      {p(3, 27, 5, 2, color.accent)}
      {p(3, 28, 2, 1, color.accent)}
      {p(6, 28, 2, 1, color.accent)}
      {p(30, 24, 6, 4, color.body)}
      {p(32, 27, 5, 2, color.accent)}
      {p(32, 28, 2, 1, color.accent)}
      {p(35, 28, 2, 1, color.accent)}
      {p(7, 31, 10, 8, color.body)}
      {p(23, 31, 10, 8, color.body)}
      {p(7, 36, 10, 3, color.accent)}
      {p(23, 36, 10, 3, color.accent)}
      {p(7, 37, 2, 2, ink)}
      {p(11, 37, 2, 2, ink)}
      {p(15, 37, 2, 2, ink)}
      {p(23, 37, 2, 2, ink)}
      {p(27, 37, 2, 2, ink)}
      {p(31, 37, 2, 2, ink)}
    </>
  );
}

function Bunny({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      {p(10, 2, 6, 16, color.accent)}
      {p(11, 3, 4, 14, color.body)}
      {p(12, 6, 2, 8, color.accent)}
      {p(24, 2, 6, 16, color.accent)}
      {p(25, 3, 4, 14, color.body)}
      {p(26, 6, 2, 8, color.accent)}
      {p(9, 16, 22, 12, color.accent)}
      {p(10, 17, 20, 10, color.body)}
      {p(13, 20, 4, 4, shine)}
      {p(14, 21, 2, 2, ink)}
      {p(14, 21, 1, 1, shine)}
      {p(23, 20, 4, 4, shine)}
      {p(24, 21, 2, 2, ink)}
      {p(24, 21, 1, 1, shine)}
      {p(18, 24, 4, 2, color.accent)}
      {p(18, 26, 1, 2, shine)}
      {p(21, 26, 1, 2, shine)}
      {p(5, 23, 5, 1, ink)}
      {p(30, 23, 5, 1, ink)}
      {p(8, 27, 24, 8, color.accent)}
      {p(9, 28, 22, 6, color.body)}
      {p(14, 29, 12, 4, color.belly)}
      {p(30, 27, 5, 5, shine)}
      {p(31, 28, 3, 3, color.belly)}
      {p(10, 34, 8, 5, color.body)}
      {p(22, 34, 8, 5, color.body)}
      {p(10, 37, 8, 2, color.accent)}
      {p(22, 37, 8, 2, color.accent)}
      {p(10, 37, 2, 2, ink)}
      {p(14, 37, 2, 2, ink)}
      {p(22, 37, 2, 2, ink)}
      {p(26, 37, 2, 2, ink)}
    </>
  );
}

function Pig({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      {p(31, 18, 3, 3, color.body)}
      {p(33, 15, 4, 4, color.accent)}
      {p(34, 13, 3, 3, color.body)}
      {p(32, 12, 2, 2, color.accent)}
      {p(20, 28, 4, 8, color.accent)}
      {p(12, 16, 20, 13, color.accent)}
      {p(13, 17, 18, 11, color.body)}
      {p(16, 21, 10, 5, color.belly)}
      {p(14, 8, 6, 6, color.accent)}
      {p(15, 9, 4, 4, color.body)}
      {p(16, 10, 2, 2, color.accent)}
      {p(4, 12, 14, 12, color.accent)}
      {p(5, 13, 12, 10, color.body)}
      {p(8, 15, 4, 4, shine)}
      {p(9, 16, 2, 2, ink)}
      {p(9, 16, 1, 1, shine)}
      {p(1, 18, 7, 6, color.accent)}
      {p(2, 19, 5, 4, color.belly)}
      {p(3, 20, 1, 2, ink)}
      {p(5, 20, 1, 2, ink)}
      {p(14, 27, 5, 12, color.accent)}
      {p(15, 28, 3, 8, color.body)}
      {p(14, 36, 5, 3, ink)}
      {p(24, 27, 5, 12, color.accent)}
      {p(25, 28, 3, 8, color.body)}
      {p(24, 36, 5, 3, ink)}
    </>
  );
}

function Parrot({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      {p(26, 18, 12, 3, color.body)}
      {p(30, 20, 8, 3, color.accent)}
      {p(33, 22, 5, 2, color.detail)}
      {p(12, 14, 16, 14, color.accent)}
      {p(13, 15, 14, 12, color.body)}
      {p(14, 20, 8, 6, color.belly)}
      <g className="pet-wing">
        {p(14, 15, 12, 8, color.accent)}
        {p(15, 17, 10, 2, color.detail)}
        {p(16, 20, 8, 2, color.body)}
        {p(22, 16, 3, 6, color.detail)}
      </g>
      {p(6, 8, 12, 10, color.accent)}
      {p(7, 9, 10, 8, color.body)}
      {p(9, 11, 4, 4, shine)}
      {p(10, 12, 2, 2, ink)}
      {p(10, 12, 1, 1, shine)}
      {p(1, 12, 7, 3, color.detail)}
      {p(2, 15, 5, 2, color.accent)}
      {p(16, 27, 3, 8, color.accent)}
      {p(21, 27, 3, 8, color.accent)}
      {p(14, 34, 6, 5, color.detail)}
      {p(20, 34, 6, 5, color.detail)}
      {p(14, 37, 2, 2, ink)}
      {p(18, 37, 2, 2, ink)}
      {p(22, 37, 2, 2, ink)}
    </>
  );
}

function Cat({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      <g className="pet-tail">
        {p(26, 18, 8, 3, color.body)}
        {p(28, 17, 3, 2, color.accent)}
        {p(32, 13, 3, 7, color.body)}
        {p(33, 11, 3, 3, color.accent)}
      </g>
      {p(6, 4, 5, 6, color.accent)}
      {p(7, 5, 3, 4, color.body)}
      {p(8, 6, 1, 2, color.accent)}
      {p(14, 5, 4, 5, color.accent)}
      {p(15, 6, 2, 3, color.body)}
      {p(4, 9, 16, 11, color.accent)}
      {p(5, 10, 14, 9, color.body)}
      {p(7, 13, 4, 4, shine)}
      {p(8, 14, 2, 2, ink)}
      {p(8, 14, 1, 1, shine)}
      {p(4, 16, 3, 2, color.accent)}
      {p(1, 15, 4, 1, ink)}
      {p(1, 17, 4, 1, ink)}
      {p(10, 18, 16, 12, color.accent)}
      {p(11, 19, 14, 10, color.body)}
      {p(13, 22, 8, 6, color.belly)}
      {p(12, 19, 2, 3, color.accent)}
      {p(20, 20, 3, 2, color.accent)}
      {p(12, 28, 4, 11, color.body)}
      {p(18, 28, 4, 11, color.body)}
      {p(12, 36, 4, 3, color.accent)}
      {p(18, 36, 4, 3, color.accent)}
      {p(12, 37, 1, 2, ink)}
      {p(15, 37, 1, 2, ink)}
      {p(18, 37, 1, 2, ink)}
      {p(21, 37, 1, 2, ink)}
    </>
  );
}

function Eagle({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      <g className="pet-wing">
        {p(1, 14, 14, 5, color.accent)}
        {p(1, 18, 12, 3, color.body)}
        {p(2, 15, 8, 2, color.detail)}
        {p(1, 20, 3, 4, color.accent)}
        {p(5, 20, 3, 5, color.accent)}
        {p(9, 19, 3, 4, color.body)}
      </g>
      <g className="pet-wing">
        {p(25, 14, 14, 5, color.accent)}
        {p(27, 18, 12, 3, color.body)}
        {p(30, 15, 8, 2, color.detail)}
        {p(28, 19, 3, 4, color.body)}
        {p(32, 20, 3, 5, color.accent)}
        {p(36, 20, 3, 4, color.accent)}
      </g>
      {p(15, 12, 10, 16, color.accent)}
      {p(16, 13, 8, 14, color.body)}
      {p(17, 18, 6, 6, color.belly)}
      {p(17, 27, 6, 4, color.accent)}
      {p(18, 29, 4, 2, color.detail)}
      {p(14, 5, 10, 9, color.accent)}
      {p(15, 6, 8, 7, color.body)}
      {p(10, 10, 6, 2, color.detail)}
      {p(11, 12, 4, 2, color.accent)}
      {p(16, 8, 3, 3, shine)}
      {p(17, 9, 2, 2, ink)}
      {p(17, 9, 1, 1, shine)}
      {p(16, 30, 3, 6, color.accent)}
      {p(21, 30, 3, 6, color.accent)}
      {p(14, 35, 6, 4, color.detail)}
      {p(20, 35, 6, 4, color.detail)}
      {p(14, 37, 2, 2, ink)}
      {p(18, 37, 2, 2, ink)}
      {p(22, 37, 2, 2, ink)}
    </>
  );
}

function Dog({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      <g className="pet-tail">
        {p(28, 16, 7, 3, color.body)}
        {p(33, 13, 3, 5, color.accent)}
        {p(34, 11, 3, 3, color.body)}
      </g>
      {p(10, 6, 6, 8, color.accent)}
      {p(11, 7, 4, 6, color.body)}
      {p(12, 12, 2, 2, color.accent)}
      {p(3, 10, 14, 11, color.accent)}
      {p(4, 11, 12, 9, color.body)}
      {p(6, 13, 4, 3, shine)}
      {p(7, 14, 2, 2, ink)}
      {p(7, 14, 1, 1, shine)}
      {p(1, 16, 7, 5, color.belly)}
      {p(2, 17, 3, 2, ink)}
      {p(4, 20, 4, 1, color.accent)}
      {p(5, 21, 1, 1, shine)}
      {p(12, 16, 18, 12, color.accent)}
      {p(13, 17, 16, 10, color.body)}
      {p(15, 21, 8, 5, color.belly)}
      {p(22, 18, 4, 3, color.accent)}
      {p(14, 27, 4, 9, color.accent)}
      {p(15, 28, 2, 7, color.body)}
      {p(13, 35, 6, 4, ink)}
      {p(20, 27, 4, 9, color.accent)}
      {p(21, 28, 2, 7, color.body)}
      {p(19, 35, 6, 4, ink)}
      {p(26, 27, 4, 9, color.body)}
      {p(25, 35, 6, 4, color.accent)}
    </>
  );
}

function Horse({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      {p(31, 14, 3, 12, color.accent)}
      {p(33, 16, 3, 10, color.body)}
      {p(35, 20, 2, 6, color.accent)}
      {p(10, 6, 3, 12, color.accent)}
      {p(12, 9, 2, 7, color.body)}
      {p(8, 4, 3, 5, color.body)}
      {p(9, 5, 1, 2, color.accent)}
      {p(2, 8, 12, 8, color.accent)}
      {p(3, 9, 10, 6, color.body)}
      {p(6, 10, 3, 3, shine)}
      {p(7, 11, 2, 2, ink)}
      {p(7, 11, 1, 1, shine)}
      {p(1, 13, 6, 4, color.belly)}
      {p(2, 15, 2, 1, ink)}
      {p(12, 14, 8, 8, color.accent)}
      {p(13, 15, 6, 6, color.body)}
      {p(16, 16, 16, 10, color.accent)}
      {p(17, 17, 14, 8, color.body)}
      {p(18, 20, 8, 4, color.belly)}
      <g className="pet-leg-a">
        {p(14, 25, 4, 10, color.accent)}
        {p(15, 26, 2, 8, color.body)}
        {p(13, 35, 5, 4, ink)}
      </g>
      <g className="pet-leg-b">
        {p(19, 25, 4, 10, color.body)}
        {p(18, 35, 5, 4, color.accent)}
      </g>
      <g className="pet-leg-b">
        {p(24, 25, 4, 10, color.accent)}
        {p(25, 26, 2, 8, color.body)}
        {p(23, 35, 5, 4, ink)}
      </g>
      <g className="pet-leg-a">
        {p(29, 25, 4, 10, color.body)}
        {p(28, 35, 5, 4, color.accent)}
      </g>
    </>
  );
}

function Dragon({ color, silhouette }: ArtProps) {
  const p = box(silhouette);
  return (
    <>
      <g className="pet-wing-left">
        {p(2, 10, 14, 8, color.accent)}
        {p(4, 7, 10, 5, color.body)}
        {p(6, 4, 6, 4, color.detail)}
        {p(4, 12, 2, 6, color.accent)}
        {p(9, 11, 2, 5, color.accent)}
        {p(13, 10, 2, 4, color.accent)}
      </g>
      <g className="pet-wing-right">
        {p(22, 12, 14, 7, color.accent)}
        {p(24, 9, 10, 5, color.body)}
        {p(28, 6, 6, 4, color.detail)}
        {p(24, 14, 2, 5, color.accent)}
        {p(30, 13, 2, 4, color.accent)}
      </g>
      {p(16, 14, 2, 3, color.detail)}
      {p(20, 16, 2, 3, color.detail)}
      {p(24, 18, 2, 2, color.detail)}
      {p(14, 18, 16, 11, color.accent)}
      {p(15, 19, 14, 9, color.body)}
      {p(16, 23, 8, 4, color.belly)}
      {p(18, 20, 2, 2, color.accent)}
      {p(22, 21, 2, 2, color.accent)}
      {p(26, 20, 2, 2, color.accent)}
      {p(2, 16, 14, 10, color.accent)}
      {p(3, 17, 12, 8, color.body)}
      {p(8, 11, 2, 6, color.detail)}
      {p(12, 12, 2, 5, color.accent)}
      {p(6, 18, 3, 3, shine)}
      {p(7, 19, 2, 2, ink)}
      {p(7, 19, 1, 1, shine)}
      {p(1, 21, 6, 4, color.belly)}
      {p(2, 22, 2, 1, ink)}
      {p(28, 24, 7, 3, color.body)}
      {p(33, 22, 4, 3, color.accent)}
      {p(35, 20, 3, 3, color.detail)}
      {p(16, 28, 4, 8, color.accent)}
      {p(17, 29, 2, 6, color.body)}
      {p(15, 35, 6, 4, color.detail)}
      {p(15, 37, 2, 2, ink)}
      {p(19, 37, 2, 2, ink)}
      {p(24, 28, 4, 8, color.accent)}
      {p(25, 29, 2, 6, color.body)}
      {p(23, 35, 6, 4, color.detail)}
      {p(23, 37, 2, 2, ink)}
      {p(27, 37, 2, 2, ink)}
    </>
  );
}

const artists: Record<PetId, (props: ArtProps) => ReactElement> = {
  frog: Frog,
  bunny: Bunny,
  pig: Pig,
  parrot: Parrot,
  cat: Cat,
  eagle: Eagle,
  dog: Dog,
  horse: Horse,
  dragon: Dragon,
};

export function petPalette(id: PetId, variant: PetVariant = "base") {
  return palettes[id][variant];
}

export function petVariantColor(id: PetId, variant: PetVariant): string {
  return petPalette(id, variant).body;
}

export function PetArt({
  id,
  variant = "base",
  silhouette = false,
}: {
  id: PetId;
  variant?: PetVariant;
  silhouette?: boolean;
}) {
  const Artist = artists[id];
  return <Artist color={palettes[id][variant]} silhouette={silhouette} />;
}

export function PetSprite({
  id,
  variant = "base",
  silhouette = false,
  animate = false,
  size = 64,
  decorative = false,
}: {
  id: PetId;
  variant?: PetVariant;
  silhouette?: boolean;
  animate?: boolean;
  size?: number;
  decorative?: boolean;
}) {
  const idle = animate && !silhouette ? `pet-idle pet-idle-${id}` : undefined;

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={idle}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : id}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
    >
      <PetArt id={id} variant={variant} silhouette={silhouette} />
    </svg>
  );
}
