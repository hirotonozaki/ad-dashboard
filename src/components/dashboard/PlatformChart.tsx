import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts'
import type {
  AdResult,
  Campaign,
} from '../../features/campaigns/campaignTypes'

type Props = {
  results: AdResult[]
  campaigns: Campaign[]
}

// 媒体別に cost / revenue を集計して棒グラフ表示
export function PlatformChart({ results, campaigns }: Props) {
  // campaign_id -> platform のマップ
  const platformOf = new Map<string, string>()
  for (const c of campaigns) {
    platformOf.set(c.id, c.platform)
  }

  const byPlatform = new Map<string, { cost: number; revenue: number }>()
  for (const r of results) {
    const platform = platformOf.get(r.campaign_id) ?? '不明'
    const cur = byPlatform.get(platform) ?? { cost: 0, revenue: 0 }
    cur.cost += Number(r.cost)
    cur.revenue += Number(r.revenue)
    byPlatform.set(platform, cur)
  }

  const data = Array.from(byPlatform.entries()).map(([platform, v]) => ({
    platform,
    cost: Math.round(v.cost),
    revenue: Math.round(v.revenue),
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
        <YAxis
          tick={{ fontSize: 11 }}
          tickFormatter={(v: number) => `¥${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip formatter={(v) => `¥${Number(v).toLocaleString()}`} />
        <Legend />
        <Bar dataKey="cost" fill="#93c5fd" name="広告費" />
        <Bar dataKey="revenue" fill="#2563eb" name="売上" />
      </BarChart>
    </ResponsiveContainer>
  )
}
