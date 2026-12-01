function round(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/**
 * Scales the slot widths of an image `sizes` attribute by `factor`, for an
 * image taking up only that share of the space `sizes` describes, e.g.
 * `"(min-width: 1024px) 30vw, 90vw"` by 0.5 is
 * `"(min-width: 1024px) 15vw, 45vw"`. Media conditions are left as they are.
 */
export function scaleImageSizes(sizes: string, factor: number): string {
  return sizes
    .split(",")
    .map((entry) => {
      const trimmed = entry.trim();
      const slotStart = trimmed.lastIndexOf(" ") + 1;
      const slot = trimmed
        .slice(slotStart)
        .replace(/^(\d+(?:\.\d+)?)/, (value) => round(Number(value) * factor));
      return trimmed.slice(0, slotStart) + slot;
    })
    .join(", ");
}
