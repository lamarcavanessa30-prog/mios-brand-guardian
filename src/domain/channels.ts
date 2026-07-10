export const CHANNELS = [
  "linkedin_post",
  "email",
  "landing_page",
  "ad",
  "other",
] as const;

export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_LABELS: Record<Channel, string> = {
  linkedin_post: "LinkedIn post",
  email: "Email",
  landing_page: "Landing page",
  ad: "Ad",
  other: "Altro",
};