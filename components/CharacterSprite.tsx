import { character, type CosmeticSlot, type EquippedSlots } from "@/lib/data";

type Box = { x: number; y: number; w: number; h: number };

type WearableStyle = { fill: string; accent: string };

const wearables: Record<string, WearableStyle> = {
  "cosmetic-shirt": { fill: "#e7e0d4", accent: "#cfc6b8" },
  "cosmetic-pants": { fill: "#3f4c5a", accent: "#2c3642" },
  "cosmetic-sneakers": { fill: "#f7f4ee", accent: "#d4524a" },
  "cosmetic-cap": { fill: "#1f6b4a", accent: "#164832" },
  "cosmetic-caveman": { fill: "#a0673d", accent: "#6e4328" },
};

const fallbackWearable: WearableStyle = { fill: "#a1a1aa", accent: "#71717a" };

function wearableStyle(id: string | null): WearableStyle {
  if (!id) return fallbackWearable;
  return wearables[id] ?? fallbackWearable;
}

export function cosmeticColor(id: string, slot: CosmeticSlot): string {
  if (slot === "background") return "#f4d35e";
  return wearableStyle(id).fill;
}

function shade(hex: string, amount: number): string {
  const normalized = hex.replace("#", "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((channel) => channel + channel)
          .join("")
      : normalized;
  const value = Number.parseInt(expanded, 16);
  const clamp = (channel: number) => Math.max(0, Math.min(255, channel));
  const channels = [
    clamp(((value >> 16) & 255) + amount),
    clamp(((value >> 8) & 255) + amount),
    clamp((value & 255) + amount),
  ];
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function Block({ box, fill }: { box: Box; fill: string }) {
  return <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={fill} />;
}

function hairBoxes(style: string): Box[] {
  if (style === "long") {
    return [
      { x: 25, y: 22, w: 14, h: 6 },
      { x: 25, y: 28, w: 3, h: 12 },
      { x: 36, y: 28, w: 3, h: 12 },
    ];
  }

  return [{ x: 26, y: 22, w: 12, h: 4 }];
}

export function CharacterSprite({
  equipped,
  size = 240,
  decorative = false,
}: {
  equipped: EquippedSlots;
  size?: number;
  decorative?: boolean;
}) {
  const { bodyType, skinTone, hairStyle } = character.appearance;
  const female = bodyType === "female";
  const outline = shade(skinTone, -48);
  const hair = "#3b2a22";
  const costume = equipped.costume;
  const shirt = costume ? null : equipped.shirt;
  const pants = costume ? null : equipped.pants;
  const width = Math.round((size * 64) / 80);

  const torso: Box = female
    ? { x: 28, y: 38, w: 8, h: 12 }
    : { x: 26, y: 38, w: 12, h: 12 };
  const arms: Box[] = female
    ? [
        { x: 24, y: 38, w: 4, h: 12 },
        { x: 36, y: 38, w: 4, h: 12 },
      ]
    : [
        { x: 22, y: 38, w: 4, h: 12 },
        { x: 38, y: 38, w: 4, h: 12 },
      ];
  const legs: Box[] = female
    ? [
        { x: 26, y: 50, w: 5, h: 16 },
        { x: 34, y: 50, w: 5, h: 16 },
      ]
    : [
        { x: 27, y: 50, w: 5, h: 16 },
        { x: 33, y: 50, w: 5, h: 16 },
      ];
  const head: Box = { x: 26, y: 24, w: 12, h: 12 };
  const backgroundId = equipped.background;
  const shirtStyle = wearableStyle(shirt);
  const pantsStyle = wearableStyle(pants);
  const shoeStyle = wearableStyle(equipped.shoes);
  const hatStyle = wearableStyle(equipped.hat);
  const costumeStyle = wearableStyle(costume);

  return (
    <svg
      viewBox="0 0 64 80"
      width={width}
      height={size}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${character.name}, ${bodyType}`}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
    >
      {backgroundId === "cosmetic-sunrise" ? (
        <>
          <rect width="64" height="80" fill="#8ecae6" />
          <rect y="52" width="64" height="28" fill="#f4d35e" />
          <rect y="68" width="64" height="12" fill="#e9c46a" />
          <rect x="8" y="12" width="10" height="10" fill="#ffe66d" />
          <rect x="40" y="16" width="14" height="4" fill="#f8fafc" />
          <rect x="42" y="14" width="8" height="3" fill="#f8fafc" />
        </>
      ) : (
        <>
          <rect width="64" height="80" fill="#e4e4e7" />
          <rect y="68" width="64" height="12" fill="#a1a1aa" />
        </>
      )}

      {[head, ...arms, torso, ...legs].map((box) => (
        <Block key={`${box.x}-${box.y}`} box={box} fill={outline} />
      ))}
      <Block
        box={{ x: head.x + 1, y: head.y + 1, w: head.w - 2, h: head.h - 2 }}
        fill={skinTone}
      />
      {arms.map((arm) => (
        <Block key={`arm-${arm.x}`} box={{ ...arm, x: arm.x + 1, w: arm.w - 2 }} fill={skinTone} />
      ))}
      <Block
        box={{ x: torso.x + 1, y: torso.y, w: torso.w - 2, h: torso.h }}
        fill={skinTone}
      />
      {legs.map((leg) => (
        <Block key={`leg-${leg.x}`} box={{ ...leg, x: leg.x + 1, w: leg.w - 2 }} fill={skinTone} />
      ))}

      {pants
        ? legs.map((leg) => (
            <Block
              key={`pants-${leg.x}`}
              box={{ x: leg.x, y: leg.y, w: leg.w, h: 12 }}
              fill={pantsStyle.fill}
            />
          ))
        : null}

      {shirt ? (
        <>
          <Block box={torso} fill={shirtStyle.fill} />
          {arms.map((arm) => (
            <Block
              key={`sleeve-${arm.x}`}
              box={{ x: arm.x, y: arm.y, w: arm.w, h: 5 }}
              fill={shirtStyle.fill}
            />
          ))}
        </>
      ) : null}

      {costume ? (
        <>
          <Block box={{ x: 25, y: 38, w: 14, h: 22 }} fill={costumeStyle.fill} />
          <Block box={{ x: 24, y: 56, w: 4, h: 6 }} fill={costumeStyle.fill} />
          <Block box={{ x: 36, y: 58, w: 4, h: 4 }} fill={costumeStyle.accent} />
          <Block box={{ x: 28, y: 44, w: 3, h: 3 }} fill={costumeStyle.accent} />
          <Block box={{ x: 34, y: 48, w: 2, h: 2 }} fill={costumeStyle.accent} />
        </>
      ) : null}

      {equipped.shoes ? (
        legs.map((leg) => (
          <g key={`shoe-${leg.x}`}>
            <Block box={{ x: leg.x - 1, y: 62, w: leg.w + 2, h: 6 }} fill={shoeStyle.fill} />
            <Block box={{ x: leg.x - 1, y: 66, w: leg.w + 2, h: 2 }} fill={shoeStyle.accent} />
          </g>
        ))
      ) : null}

      {hairBoxes(hairStyle).map((box) => (
        <Block key={`hair-${box.x}-${box.y}`} box={box} fill={hair} />
      ))}
      <rect x="30" y="30" width="2" height="2" fill="#1c1410" />
      <rect x="35" y="30" width="2" height="2" fill="#1c1410" />

      {equipped.hat ? (
        <>
          <Block box={{ x: 25, y: 16, w: 14, h: 6 }} fill={hatStyle.fill} />
          <Block box={{ x: 22, y: 22, w: 20, h: 3 }} fill={hatStyle.accent} />
        </>
      ) : null}
    </svg>
  );
}
