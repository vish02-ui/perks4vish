import { character, type CosmeticSlot, type EquippedSlots } from "@/lib/data";

type Box = { x: number; y: number; w: number; h: number };

type WearableStyle = { fill: string; accent: string };

const wearables: Record<string, WearableStyle> = {
  "cosmetic-shirt": { fill: "#e7e0d4", accent: "#cfc6b8" },
  "cosmetic-pants": { fill: "#3f4c5a", accent: "#2c3642" },
  "cosmetic-sneakers": { fill: "#f7f4ee", accent: "#d4524a" },
  "cosmetic-cap": { fill: "#1f6b4a", accent: "#164832" },
  "cosmetic-caveman": { fill: "#a0673d", accent: "#6e4328" },
  "cosmetic-knight": { fill: "#a7adb6", accent: "#6b7280" },
};

const steelLight = "#d5d9df";
const beltLeather = "#3f3a36";
const buckleGold = "#c9a227";
const plume = "#c0392b";
const plumeShadow = "#8e2a20";
const bone = "#f2ead3";
const boneShadow = "#cbbf9f";

/** Slots a costume draws over, so they are not rendered while it is worn. */
export function slotsHiddenByCostume(costumeId: string | null): CosmeticSlot[] {
  if (!costumeId) return [];
  if (costumeId === "cosmetic-knight") return ["shirt", "pants", "hat"];
  return ["shirt", "pants"];
}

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
  const skinShade = shade(skinTone, -20);
  const hair = "#3b2a22";
  const hairHighlight = shade(hair, 36);
  const costume = equipped.costume;
  const hidden = slotsHiddenByCostume(costume);
  const knight = costume === "cosmetic-knight";
  const shirt = hidden.includes("shirt") ? null : equipped.shirt;
  const pants = hidden.includes("pants") ? null : equipped.pants;
  const hat = hidden.includes("hat") ? null : equipped.hat;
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
  const neck: Box = { x: 30, y: 36, w: 4, h: 2 };
  const ears: Box[] = [
    { x: 24, y: 28, w: 2, h: 4 },
    { x: 38, y: 28, w: 2, h: 4 },
  ];
  const backgroundId = equipped.background;
  const shirtStyle = wearableStyle(shirt);
  const pantsStyle = wearableStyle(pants);
  const shoeStyle = wearableStyle(equipped.shoes);
  const hatStyle = wearableStyle(hat);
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

      {[head, neck, ...ears, ...arms, torso, ...legs].map((box) => (
        <Block key={`outline-${box.x}-${box.y}`} box={box} fill={outline} />
      ))}

      <Block
        box={{ x: head.x + 1, y: head.y + 1, w: head.w - 2, h: head.h - 2 }}
        fill={skinTone}
      />
      <Block box={{ x: head.x + head.w - 2, y: head.y + 1, w: 1, h: head.h - 2 }} fill={skinShade} />
      <Block box={{ x: head.x + 1, y: head.y + head.h - 2, w: head.w - 2, h: 1 }} fill={skinShade} />
      <Block box={{ x: neck.x + 1, y: neck.y, w: neck.w - 2, h: neck.h }} fill={skinShade} />
      <Block box={{ x: 25, y: 29, w: 1, h: 2 }} fill={skinTone} />
      <Block box={{ x: 38, y: 29, w: 1, h: 2 }} fill={skinShade} />

      {arms.map((arm) => (
        <g key={`arm-${arm.x}`}>
          <Block box={{ ...arm, x: arm.x + 1, w: arm.w - 2 }} fill={skinTone} />
          <Block box={{ x: arm.x + 1, y: arm.y + arm.h - 4, w: arm.w - 2, h: 1 }} fill={skinShade} />
          <Block box={{ x: arm.x + 1, y: arm.y + arm.h - 1, w: arm.w - 2, h: 1 }} fill={skinShade} />
        </g>
      ))}
      <Block
        box={{ x: torso.x + 1, y: torso.y, w: torso.w - 2, h: torso.h }}
        fill={skinTone}
      />
      {legs.map((leg) => (
        <g key={`leg-${leg.x}`}>
          <Block box={{ ...leg, x: leg.x + 1, w: leg.w - 2 }} fill={skinTone} />
          <Block box={{ x: leg.x + leg.w - 2, y: leg.y, w: 1, h: leg.h }} fill={skinShade} />
        </g>
      ))}

      {pants
        ? legs.map((leg) => (
            <g key={`pants-${leg.x}`}>
              <Block box={{ x: leg.x, y: leg.y, w: leg.w, h: 12 }} fill={pantsStyle.fill} />
              <Block box={{ x: leg.x, y: leg.y, w: leg.w, h: 1 }} fill={pantsStyle.accent} />
              <Block box={{ x: leg.x + leg.w - 1, y: leg.y, w: 1, h: 12 }} fill={pantsStyle.accent} />
              <Block box={{ x: leg.x, y: leg.y + 11, w: leg.w, h: 1 }} fill={pantsStyle.accent} />
            </g>
          ))
        : null}

      {shirt ? (
        <>
          <Block box={torso} fill={shirtStyle.fill} />
          <Block box={{ x: torso.x + torso.w - 1, y: torso.y, w: 1, h: torso.h }} fill={shirtStyle.accent} />
          <Block box={{ x: torso.x, y: torso.y + torso.h - 1, w: torso.w, h: 1 }} fill={shirtStyle.accent} />
          <Block box={{ x: 31, y: torso.y, w: 2, h: 1 }} fill={skinShade} />
          {arms.map((arm) => (
            <g key={`sleeve-${arm.x}`}>
              <Block box={{ x: arm.x, y: arm.y, w: arm.w, h: 5 }} fill={shirtStyle.fill} />
              <Block box={{ x: arm.x, y: arm.y + 4, w: arm.w, h: 1 }} fill={shirtStyle.accent} />
            </g>
          ))}
        </>
      ) : null}

      {costume && !knight ? (
        <>
          <Block box={{ x: 25, y: 38, w: 14, h: 22 }} fill={costumeStyle.fill} />
          <Block box={{ x: 24, y: 56, w: 4, h: 6 }} fill={costumeStyle.fill} />
          <Block box={{ x: 36, y: 58, w: 4, h: 4 }} fill={costumeStyle.accent} />
          <Block box={{ x: 25, y: 38, w: 14, h: 1 }} fill={costumeStyle.accent} />
          {[26, 29, 32, 35].map((x) => (
            <Block key={`hem-${x}`} box={{ x, y: 60, w: 2, h: 1 }} fill={costumeStyle.fill} />
          ))}
          <Block box={{ x: 27, y: 52, w: 3, h: 3 }} fill={costumeStyle.accent} />
          <Block box={{ x: 34, y: 55, w: 2, h: 2 }} fill={costumeStyle.accent} />
          {costume === "cosmetic-caveman" ? (
            <>
              <Block box={{ x: 29, y: 44, w: 6, h: 2 }} fill={bone} />
              <Block box={{ x: 29, y: 45, w: 6, h: 1 }} fill={boneShadow} />
              <Block box={{ x: 27, y: 43, w: 2, h: 2 }} fill={bone} />
              <Block box={{ x: 27, y: 45, w: 2, h: 2 }} fill={bone} />
              <Block box={{ x: 35, y: 43, w: 2, h: 2 }} fill={bone} />
              <Block box={{ x: 35, y: 45, w: 2, h: 2 }} fill={bone} />
              <Block box={{ x: 27, y: 46, w: 2, h: 1 }} fill={boneShadow} />
              <Block box={{ x: 35, y: 46, w: 2, h: 1 }} fill={boneShadow} />
            </>
          ) : null}
        </>
      ) : null}

      {knight ? (
        <>
          <Block box={{ x: torso.x - 1, y: 38, w: torso.w + 2, h: 10 }} fill={costumeStyle.fill} />
          <Block box={{ x: 31, y: 39, w: 2, h: 8 }} fill={steelLight} />
          <Block box={{ x: torso.x - 1, y: 43, w: torso.w + 2, h: 1 }} fill={costumeStyle.accent} />
          <Block box={{ x: torso.x + torso.w, y: 38, w: 1, h: 10 }} fill={costumeStyle.accent} />
          {arms.map((arm) => (
            <g key={`armor-${arm.x}`}>
              <Block box={{ x: arm.x - 1, y: 37, w: arm.w + 2, h: 4 }} fill={costumeStyle.fill} />
              <Block box={{ x: arm.x - 1, y: 37, w: arm.w + 2, h: 1 }} fill={steelLight} />
              <Block box={{ x: arm.x - 1, y: 40, w: arm.w + 2, h: 1 }} fill={costumeStyle.accent} />
              <Block box={{ x: arm.x, y: 43, w: arm.w, h: 4 }} fill={costumeStyle.fill} />
              <Block box={{ x: arm.x, y: 46, w: arm.w, h: 1 }} fill={costumeStyle.accent} />
            </g>
          ))}
          <Block box={{ x: torso.x - 1, y: 48, w: torso.w + 2, h: 2 }} fill={beltLeather} />
          <Block box={{ x: 31, y: 48, w: 2, h: 2 }} fill={buckleGold} />
          {legs.map((leg) => (
            <g key={`greave-${leg.x}`}>
              <Block box={{ x: leg.x, y: 50, w: leg.w, h: 12 }} fill={costumeStyle.fill} />
              <Block box={{ x: leg.x, y: 55, w: leg.w, h: 2 }} fill={steelLight} />
              <Block box={{ x: leg.x + leg.w - 1, y: 50, w: 1, h: 12 }} fill={costumeStyle.accent} />
            </g>
          ))}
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

      <Block box={{ x: 29, y: 27, w: 2, h: 1 }} fill={hair} />
      <Block box={{ x: 33, y: 27, w: 2, h: 1 }} fill={hair} />
      <Block box={{ x: 29, y: 29, w: 2, h: 2 }} fill="#1c1410" />
      <Block box={{ x: 33, y: 29, w: 2, h: 2 }} fill="#1c1410" />
      <Block box={{ x: 29, y: 29, w: 1, h: 1 }} fill="#ffffff" />
      <Block box={{ x: 33, y: 29, w: 1, h: 1 }} fill="#ffffff" />
      <Block box={{ x: 31, y: 31, w: 2, h: 1 }} fill={shade(skinTone, -32)} />
      <Block box={{ x: 30, y: 33, w: 4, h: 1 }} fill="#8c4a3c" />
      <Block box={{ x: 27, y: 32, w: 2, h: 1 }} fill="#e8907c" />
      <Block box={{ x: 35, y: 32, w: 2, h: 1 }} fill="#e8907c" />

      {knight ? null : (
        <>
          {hairBoxes(hairStyle).map((box) => (
            <Block key={`hair-${box.x}-${box.y}`} box={box} fill={hair} />
          ))}
          <Block box={{ x: 29, y: 23, w: 4, h: 1 }} fill={hairHighlight} />
        </>
      )}

      {knight ? (
        <>
          <Block box={{ x: 25, y: 20, w: 14, h: 8 }} fill={costumeStyle.fill} />
          <Block box={{ x: 27, y: 20, w: 10, h: 1 }} fill={steelLight} />
          <Block box={{ x: 26, y: 27, w: 12, h: 1 }} fill={costumeStyle.accent} />
          <Block box={{ x: 24, y: 27, w: 3, h: 7 }} fill={costumeStyle.fill} />
          <Block box={{ x: 37, y: 27, w: 3, h: 7 }} fill={costumeStyle.fill} />
          <Block box={{ x: 39, y: 27, w: 1, h: 7 }} fill={costumeStyle.accent} />
          <Block box={{ x: 29, y: 19, w: 6, h: 1 }} fill={costumeStyle.accent} />
          <Block box={{ x: 30, y: 14, w: 4, h: 5 }} fill={plume} />
          <Block box={{ x: 32, y: 11, w: 5, h: 4 }} fill={plume} />
          <Block box={{ x: 35, y: 10, w: 4, h: 3 }} fill={plume} />
          <Block box={{ x: 30, y: 17, w: 4, h: 2 }} fill={plumeShadow} />
          <Block box={{ x: 36, y: 12, w: 3, h: 1 }} fill={plumeShadow} />
        </>
      ) : null}

      {hat ? (
        <>
          <Block box={{ x: 25, y: 16, w: 14, h: 6 }} fill={hatStyle.fill} />
          <Block box={{ x: 22, y: 22, w: 20, h: 3 }} fill={hatStyle.accent} />
        </>
      ) : null}
    </svg>
  );
}
