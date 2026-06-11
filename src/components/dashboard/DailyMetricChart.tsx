import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import type { AdResult } from '../../features/campaigns/campaignTypes'

type MetricKey = 'cost' | 'clicks' | 'conversions'

type Props = {
  results: AdResult[]
  metric: MetricKey
  label: string
  color: string
  isYen?: boolean
}

// 日別に指定メトリクスを集計して推移チャートを表示する汎用コンポーネント
export function DailyMetricChart({
  results,
  metric,
  label,
  color,
  isYen = false,
}: Props) {
  const byDate = new Map<string, number>()
  for (const r of results) {
    byDate.set(r.date, (byDate.get(r.date) ?? 0) + Number(r[metric]))
  }
  const data = Array.from(byDate.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, value]) => ({
      date: date.slice(5), // "MM-DD"
      value: Math.round(value),
    }))

  const format = (v: number | string) =>
    isYen ? `¥${Number(v).toLocaleString()}` : Number(v).toLocaleString()

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${metric}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis
          tick={{ fontSize: 11 }}
          tickFormatter={(v: number) =>
            isYen ? `¥${(v / 1000).toFixed(0)}k` : v.toLocaleString()
          }
        />
        <Tooltip formatter={(v) => [format(v as number), label]} />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#grad-${metric})`}
          name={label}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
