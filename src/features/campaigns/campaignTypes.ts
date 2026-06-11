export type Campaign = {
  id: string
  user_id: string
  name: string
  platform: string
  budget: number
  start_date: string
  end_date: string
  status: string
  created_at: string
}

export type CampaignForm = {
  name: string
  platform: string
  budget: number
  start_date: string
  end_date: string
}

export type AdResult = {
  id: string
  campaign_id: string
  date: string
  impressions: number
  clicks: number
  conversions: number
  cost: number
  revenue: number
}

export const PLATFORMS = [
  'Google Ads',
  'Yahoo!広告',
  'Instagram',
  'Facebook',
  'LINE',
  'X (Twitter)',
  'TikTok',
] as const

export const PLATFORM_COLORS: Record<string, string> = {
  'Google Ads': '#4285F4',
  'Yahoo!広告': '#FF0033',
  Instagram: '#E1306C',
  Facebook: '#1877F2',
  LINE: '#06C755',
  'X (Twitter)': '#111827',
  TikTok: '#10b4c4',
}
