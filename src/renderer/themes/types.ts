export interface BadgeVisual {
  graphic: string;
}

export interface BadgeTheme {
  name: string;
  badges: Record<string, BadgeVisual>;
}
