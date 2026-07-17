"use client";

import { useEffect } from "react";

/**
 * Filtres SVG partagés — réfraction "liquid glass" par carte de déplacement.
 *
 * Principe : deux feDisplacementMap chaînés (axe X puis Y). Chaque carte est
 * un dégradé neutre (#808080) au centre, décalé vers les bords : les pixels
 * proches du bord échantillonnent le fond *au-delà* du bord, comme une
 * lentille convexe. Appliqué via `backdrop-filter: url(#lg-dist-*)`.
 *
 * Support : rendu fiable uniquement sur Chromium. La détection pose
 * `data-lg-refract="on"` sur <html> ; tout le CSS de réfraction est gaté
 * derrière cet attribut, le reste des navigateurs garde le fallback
 * blur/saturate existant.
 */

const EDGE = 0.16;

function edgeMap(axis: "x" | "y"): string {
  const horizontal = axis === "x";
  const from = horizontal ? "#008080" : "#800080";
  const to = horizontal ? "#ff8080" : "#80ff80";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
    `<stop offset="0" stop-color="${from}"/>` +
    `<stop offset="${EDGE}" stop-color="#808080"/>` +
    `<stop offset="${1 - EDGE}" stop-color="#808080"/>` +
    `<stop offset="1" stop-color="${to}"/>` +
    `</linearGradient></defs>` +
    `<rect width="128" height="128" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const MAP_X = edgeMap("x");
const MAP_Y = edgeMap("y");

function supportsBackdropSvgFilter(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false;
  // `backdrop-filter: url()` n'est rendu correctement que par Blink.
  // Safari/Firefox peuvent parser la valeur sans la rendre — on exige donc
  // aussi la signature Chromium pour éviter un faux positif (qui casserait
  // le blur de fallback).
  const parses = CSS.supports("backdrop-filter", "url('#lg-dist-subtle')");
  const isBlink = "chrome" in window;
  // Garde-fou perf : la distorsion du backdrop a un coût par carte,
  // on la coupe sur les devices très contraints.
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowEnd =
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency !== undefined &&
      navigator.hardwareConcurrency <= 2);
  return parses && isBlink && !lowEnd;
}

type DistortionFilterProps = {
  id: string;
  scale: number;
};

function DistortionFilter({ id, scale }: DistortionFilterProps) {
  return (
    <filter
      id={id}
      x="-15%"
      y="-15%"
      width="130%"
      height="130%"
      colorInterpolationFilters="sRGB"
    >
      <feImage
        href={MAP_X}
        x="0"
        y="0"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        result="lgMapX"
      />
      {/* yChannelSelector="B" : canal bleu constant à 128 → aucun déplacement Y */}
      <feDisplacementMap
        in="SourceGraphic"
        in2="lgMapX"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="B"
        result="lgDx"
      />
      <feImage
        href={MAP_Y}
        x="0"
        y="0"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        result="lgMapY"
      />
      <feDisplacementMap
        in="lgDx"
        in2="lgMapY"
        scale={scale}
        xChannelSelector="B"
        yChannelSelector="G"
      />
    </filter>
  );
}

export function LiquidGlassDefs() {
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-lg-refract",
      supportsBackdropSvgFilter() ? "on" : "off",
    );
  }, []);

  return (
    <svg
      aria-hidden
      focusable="false"
      width="0"
      height="0"
      style={{ position: "absolute", overflow: "hidden" }}
    >
      <defs>
        {/* Cartes d'habitudes, capsule date, boutons header */}
        <DistortionFilter id="lg-dist-subtle" scale={14} />
        {/* Nav, sheets, carte Premium (fallback si WebGL indisponible) */}
        <DistortionFilter id="lg-dist-strong" scale={26} />
      </defs>
    </svg>
  );
}
