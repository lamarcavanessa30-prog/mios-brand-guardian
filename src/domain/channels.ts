export const CHANNELS = [
  "linkedin",
  "instagram",
  "tiktok",
  "facebook",
  "x_twitter",
  "email_newsletter",
  "landing_page",
  "blog_seo",
  "google_ads",
  "meta_ads",
  "other",
] as const;

export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_LABELS: Record<Channel, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  x_twitter: "X / Twitter",
  email_newsletter: "Email / Newsletter",
  landing_page: "Landing page",
  blog_seo: "Blog / SEO",
  google_ads: "Google Ads",
  meta_ads: "Meta Ads",
  other: "Altro",
};
