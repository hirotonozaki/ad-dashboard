import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { AdResult, Campaign } from './campaignTypes'
import { PLATFORM_COLORS } from './campaignTypes'
import {
  deleteCampaign,
  fetchAdResults,
  fetchCampaigns,
} from './campaignService'
import { getCampaignStatus } from '../../utils/campaignStatus'
import { formatNumber, formatYen, formatPercent } from '../../utils/formatNumber'
import styles from './Campaigns.module.scss'

type Stats = {
  cost: number
  clicks: number
  conversions: number
  revenue: number
}

const STATUS_CLASS: Record<string, string> = {
  配信前: 'upcoming',
  配信中: 'active',
  終了: 'ended',
}

export function CampaignListPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [results, setResults] = useState<AdResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchCampaigns(), fetchAdResults()])
      .then(([c, r]) => {
        setCampaigns(c)
        setResults(r)
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : '読み込みに失敗しました')
      )
      .finally(() => setLoading(false))
  }, [])

  // キャンペーン別に成果を集計（過去30日）
  const statsByCampaign = useMemo(() => {
    const map = new Map<string, Stats>()
    for (const r of results) {
      const cur = map.get(r.campaign_id) ?? {
        cost: 0,
        clicks: 0,
        conversions: 0,
        revenue: 0,
      }
      cur.cost += Number(r.cost)
      cur.clicks += r.clicks
      cur.conversions += r.conversions
      cur.revenue += Number(r.revenue)
      map.set(r.campaign_id, cur)
    }
    return map
  }, [results])

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`「${name}」を削除しますか？\n（成果データも削除されます）`)) return
    try {
      await deleteCampaign(id)
      setCampaigns((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : '削除に失敗しました')
    }
  }

  if (loading) return <div className="page-loading">読み込み中...</div>
  if (error) return <p className={styles.error}>{error}</p>

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>キャンペーン一覧</h1>
        <Link to="/campaigns/new" className={styles.primaryBtn}>
          ＋ 新規作成
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <p>キャンペーンがまだありません。「新規作成」から追加してください。</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>キャンペーン名</th>
                <th>媒体</th>
                <th>期間</th>
                <th>予算</th>
                <th>消化金額(30日)</th>
                <th>クリック数</th>
                <th>CV数</th>
                <th>ROAS</th>
                <th>ステータス</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => {
                const s = statsByCampaign.get(c.id)
                const status = getCampaignStatus(c.start_date, c.end_date)
                return (
                  <tr key={c.id}>
                    <td className={styles.nameCell}>{c.name}</td>
                    <td>
                      <span
                        className={styles.platformDot}
                        style={{
                          background: PLATFORM_COLORS[c.platform] ?? '#9ca3af',
                        }}
                      />
                      {c.platform}
                    </td>
                    <td>
                      {c.start_date}
                      <br />〜 {c.end_date}
                    </td>
                    <td>{formatYen(Number(c.budget))}</td>
                    <td>{s ? formatYen(s.cost) : '—'}</td>
                    <td>{s ? formatNumber(s.clicks) : '—'}</td>
                    <td>{s ? formatNumber(s.conversions) : '—'}</td>
                    <td>
                      {s && s.cost > 0
                        ? formatPercent((s.revenue / s.cost) * 100)
                        : '—'}
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${styles[STATUS_CLASS[status]]}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className={styles.actions}>
                      <Link to={`/campaigns/${c.id}/edit`}>編集</Link>
                      <button onClick={() => handleDelete(c.id, c.name)}>
                        削除
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
