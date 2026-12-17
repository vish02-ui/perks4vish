import type { PetId, PetVariant } from "@/lib/data";
import { petPalette } from "@/components/PetSprite";

function Mark({
  x,
  y,
  w,
  h,
  fill,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} />;
}

function shell(fill: string) {
  return (
    <>
      <Mark x={6} y={0} w={4} h={1} fill={fill} />
      <Mark x={4} y={1} w={8} h={1} fill={fill} />
      <Mark x={3} y={2} w={10} h={2} fill={fill} />
      <Mark x={2} y={4} w={12} h={9} fill={fill} />
      <Mark x={3} y={13} w={10} h={2} fill={fill} />
      <Mark x={4} y={15} w={8} h={2} fill={fill} />
      <Mark x={6} y={17} w={4} h={1} fill={fill} />
    </>
  );
}

function pattern(id: PetId, accent: string, belly: string, detail: string) {
  if (id === "frog") {
    return (
      <>
        <Mark x={5} y={6} w={3} h={2} fill={accent} />
        <Mark x={9} y={9} w={3} h={3} fill={accent} />
        <Mark x={6} y={12} w={2} h={2} fill={accent} />
        <Mark x={8} y={5} w={2} h={1} fill={belly} />
      </>
    );
  }
  if (id === "bunny") {
    return (
      <>
        <Mark x={5} y={5} w={1} h={1} fill={accent} />
        <Mark x={9} y={6} w={1} h={1} fill={accent} />
        <Mark x={7} y={8} w={1} h={1} fill={accent} />
        <Mark x={11} y={9} w={1} h={1} fill={accent} />
        <Mark x={5} y={11} w={1} h={1} fill={accent} />
        <Mark x={10} y={12} w={1} h={1} fill={accent} />
        <Mark x={7} y={14} w={1} h={1} fill={accent} />
      </>
    );
  }
  if (id === "pig") {
    return (
      <>
        <Mark x={5} y={6} w={2} h={2} fill={accent} />
        <Mark x={9} y={8} w={2} h={2} fill={accent} />
        <Mark x={6} y={11} w={2} h={2} fill={accent} />
        <Mark x={10} y={12} w={2} h={2} fill={detail} />
      </>
    );
  }
  if (id === "parrot") {
    return (
      <>
        <Mark x={5} y={5} w={2} h={2} fill={detail} />
        <Mark x={9} y={6} w={2} h={2} fill={accent} />
        <Mark x={7} y={9} w={2} h={2} fill={detail} />
        <Mark x={11} y={10} w={1} h={2} fill={accent} />
        <Mark x={5} y={12} w={2} h={2} fill={accent} />
        <Mark x={9} y={13} w={2} h={1} fill={detail} />
      </>
    );
  }
  if (id === "cat") {
    return (
      <>
        <Mark x={3} y={5} w={10} h={1} fill={accent} />
        <Mark x={3} y={8} w={10} h={1} fill={accent} />
        <Mark x={4} y={11} w={8} h={1} fill={accent} />
        <Mark x={5} y={14} w={6} h={1} fill={accent} />
      </>
    );
  }
  if (id === "eagle") {
    return (
      <>
        <Mark x={5} y={5} w={2} h={1} fill={detail} />
        <Mark x={9} y={6} w={1} h={2} fill={accent} />
        <Mark x={6} y={8} w={2} h={1} fill={accent} />
        <Mark x={10} y={9} w={2} h={1} fill={detail} />
        <Mark x={4} y={11} w={2} h={1} fill={detail} />
        <Mark x={8} y={12} w={1} h={2} fill={accent} />
        <Mark x={11} y={13} w={1} h={1} fill={detail} />
      </>
    );
  }
  if (id === "dog") {
    return (
      <>
        <Mark x={4} y={5} w={2} h={2} fill={accent} />
        <Mark x={9} y={6} w={3} h={2} fill={accent} />
        <Mark x={6} y={9} w={2} h={2} fill={accent} />
        <Mark x={10} y={11} w={2} h={2} fill={accent} />
        <Mark x={5} y={13} w={2} h={1} fill={accent} />
      </>
    );
  }
  if (id === "horse") {
    return (
      <>
        <Mark x={5} y={5} w={2} h={2} fill={belly} />
        <Mark x={9} y={7} w={2} h={2} fill={belly} />
        <Mark x={6} y={10} w={2} h={2} fill={belly} />
        <Mark x={10} y={12} w={2} h={2} fill={belly} />
        <Mark x={4} y={8} w={1} h={1} fill={accent} />
      </>
    );
  }
  return (
    <>
      <Mark x={4} y={6} w={2} h={1} fill={accent} />
      <Mark x={7} y={6} w={2} h={1} fill={accent} />
      <Mark x={10} y={6} w={2} h={1} fill={accent} />
      <Mark x={5} y={9} w={2} h={1} fill={accent} />
      <Mark x={8} y={9} w={2} h={1} fill={accent} />
      <Mark x={11} y={9} w={2} h={1} fill={accent} />
      <Mark x={4} y={12} w={2} h={1} fill={accent} />
      <Mark x={7} y={12} w={2} h={1} fill={accent} />
      <Mark x={10} y={12} w={2} h={1} fill={accent} />
      <Mark x={4} y={3} w={3} h={1} fill={detail} />
      <Mark x={4} y={4} w={1} h={2} fill={belly} />
    </>
  );
}

export function PetEgg({
  id,
  variant = "base",
  size = 96,
  decorative = false,
}: {
  id: PetId;
  variant?: PetVariant;
  size?: number;
  decorative?: boolean;
}) {
  const palette = petPalette(id, variant);
  const color =
    id === "bunny" && variant === "base"
      ? { body: "#e7d3a8", belly: "#f3e6c8", accent: "#6a4e2c", detail: "#5c4328" }
      : palette;
  const width = Math.round((size * 16) / 18);

  return (
    <svg
      viewBox="0 0 16 18"
      width={width}
      height={size}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${id} egg`}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
    >
      {id === "bunny" && variant === "base" ? (
        <g>
          <Mark x={5} y={0} w={6} h={1} fill="#6b5344" />
          <Mark x={3} y={1} w={10} h={1} fill="#6b5344" />
          <Mark x={2} y={2} w={12} h={2} fill="#6b5344" />
          <Mark x={1} y={4} w={14} h={9} fill="#6b5344" />
          <Mark x={2} y={13} w={12} h={2} fill="#6b5344" />
          <Mark x={3} y={15} w={10} h={2} fill="#6b5344" />
          <Mark x={5} y={17} w={6} h={1} fill="#6b5344" />
        </g>
      ) : null}
      {shell(color.body)}
      {pattern(id, color.accent, color.belly, color.detail)}
    </svg>
  );
}
