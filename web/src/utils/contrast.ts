export type ContrastRating = 'AAA' | 'AA' | 'Low';

function expandHex(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3 || clean.length === 4) {
    const [c0, c1, c2] = clean;
    if (!c0 || !c1 || !c2) return null;
    return [
      Number.parseInt(c0 + c0, 16),
      Number.parseInt(c1 + c1, 16),
      Number.parseInt(c2 + c2, 16),
    ];
  }
  if (clean.length === 6 || clean.length === 8) {
    return [
      Number.parseInt(clean.slice(0, 2), 16),
      Number.parseInt(clean.slice(2, 4), 16),
      Number.parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

function channelLuminance(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number | null {
  const fg = expandHex(foregroundHex);
  const bg = expandHex(backgroundHex);
  if (!fg || !bg) return null;

  const l1 = 0.2126 * channelLuminance(fg[0]) + 0.7152 * channelLuminance(fg[1]) + 0.0722 * channelLuminance(fg[2]);
  const l2 = 0.2126 * channelLuminance(bg[0]) + 0.7152 * channelLuminance(bg[1]) + 0.0722 * channelLuminance(bg[2]);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function getContrastRating(ratio: number | null): ContrastRating {
  if (ratio === null) return 'Low';
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  return 'Low';
}
