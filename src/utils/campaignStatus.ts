export type CampaignStatus = '配信前' | '配信中' | '終了'

// 開始日・終了日と今日を比較してステータスを導出する
// （DBに保存せず日付から計算することで、ステータス更新漏れを防ぐ）
export function getCampaignStatus(
  startDate: string,
  endDate: string
): CampaignStatus {
  const today = new Date().toISOString().slice(0, 10)
  if (today < startDate) return '配信前'
  if (today > endDate) return '終了'
  return '配信中'
}
