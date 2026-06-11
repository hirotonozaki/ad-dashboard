import type { AdResult } from '../features/campaigns/campaignTypes'

export type Kpi = {
  cost: number
  impressions: number
  clicks: number
  conversions: number
  revenue: number
  ctr: number // クリック率 (%)
  cvr: number // 成約率 (%)
  cpa: number // 顧客獲得単価 (円)
  roas: number // 広告費用対効果 (%)
}

export function calculateKpi(results: AdResult[]): Kpi {
  const cost = results.reduce((sum, r) => sum + Number(r.cost), 0)
  const impressions = results.reduce((sum, r) => sum + r.impressions, 0)
  const clicks = results.reduce((sum, r) => sum + r.clicks, 0)
  const conversions = results.reduce((sum, r) => sum + r.conversions, 0)
  const revenue = results.reduce((sum, r) => sum + Number(r.revenue), 0)

  return {
    cost,
    impressions,
    clicks,
    conversions,
    revenue,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
    cvr: clicks > 0 ? (conversions / clicks) * 100 : 0,
    cpa: conversions > 0 ? cost / conversions : 0,
    roas: cost > 0 ? (revenue / cost) * 100 : 0,
  }
}
