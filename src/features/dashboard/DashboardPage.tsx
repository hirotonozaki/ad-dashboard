import { useEffect, useState } from 'react'
import type { AdResult, Campaign } from '../campaigns/campaignTypes'
import { fetchAdResults, fetchCampaigns } from '../campaigns/campaignService'
import { calculateKpi } from '../../utils/calculateKpi'
import {
  formatNumber,
  formatYen,
  formatPercent,
} from '../../utils/formatNumber'
import { KpiCard } from '../../components/dashboard/KpiCard'
import { DailyMetricChart } from '../../components/dashboard/DailyMetricChart'
import { PlatformChart } from '../../components/dashboard/PlatformChart'
import styles from './DashboardPage.module.scss'

export function DashboardPage() {
  const [results, setResults] = useState<AdResult[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchAdResults(), fetchCampaigns()])
      .then(([r, c]) => {
        setResults(r)
        setCampaigns(c)
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : '読み込みに失敗しました')
      )
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loading">読み込み中...</div>
  if (error) return <p className={styles.error}>{error}</p>

  const kpi = calculateKpi(results)

  return (
    <div>
      <h1 className={styles.title}>ダッシュボード</h1>
      <p className={styles.period}>過去30日間の成果</p>

      <div className={styles.kpiGrid}>
        <KpiCard label="広告費" value={formatYen(kpi.cost)} />
        <KpiCard label="表示回数" value={formatNumber(kpi.impressions)} />
        <KpiCard label="クリック数" value={formatNumber(kpi.clicks)} />
        <KpiCard label="CV数" value={formatNumber(kpi.conversions)} />
        <KpiCard
          label="CTR"
          value={formatPercent(kpi.ctr)}
          sub="クリック数 ÷ 表示回数"
        />
        <KpiCard
          label="CVR"
          value={formatPercent(kpi.cvr)}
          sub="CV数 ÷ クリック数"
        />
        <KpiCard label="CPA" value={formatYen(kpi.cpa)} sub="広告費 ÷ CV数" />
        <KpiCard
          label="ROAS"
          value={formatPercent(kpi.roas)}
          sub="売上 ÷ 広告費"
        />
      </div>

      <div className={styles.chartGrid}>
        <div className={styles.chartCard}>
          <h2>日別広告費の推移</h2>
          <DailyMetricChart
            results={results}
            metric="cost"
            label="広告費"
            color="#2563eb"
            isYen
          />
        </div>
        <div className={styles.chartCard}>
          <h2>クリック数の推移</h2>
          <DailyMetricChart
            results={results}
            metric="clicks"
            label="クリック数"
            color="#16a34a"
          />
        </div>
        <div className={styles.chartCard}>
          <h2>CV数の推移</h2>
          <DailyMetricChart
            results={results}
            metric="conversions"
            label="CV数"
            color="#f59e0b"
          />
        </div>
        <div className={styles.chartCard}>
          <h2>媒体別成果（広告費 / 売上）</h2>
          <PlatformChart results={results} campaigns={campaigns} />
        </div>
      </div>
    </div>
  )
}
