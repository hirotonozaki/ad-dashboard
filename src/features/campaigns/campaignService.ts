import { supabase } from '../../lib/supabaseClient'
import type { Campaign, CampaignForm, AdResult } from './campaignTypes'

// 一覧取得
export async function fetchCampaigns(): Promise<Campaign[]> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

// 1件取得
export async function fetchCampaign(id: string): Promise<Campaign> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw new Error(error.message)
  return data
}

// 作成（RLS のため user_id を明示的にセット）
export async function createCampaign(form: CampaignForm): Promise<void> {
  const { data: userData } = await supabase.auth.getUser()
  const userId = userData.user?.id
  if (!userId) throw new Error('ログインしていません')

  const { error } = await supabase
    .from('campaigns')
    .insert({ ...form, user_id: userId })
  if (error) throw new Error(error.message)
}

// 更新
export async function updateCampaign(
  id: string,
  form: CampaignForm
): Promise<void> {
  const { error } = await supabase.from('campaigns').update(form).eq('id', id)
  if (error) throw new Error(error.message)
}

// 削除
export async function deleteCampaign(id: string): Promise<void> {
  const { error } = await supabase.from('campaigns').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// 成果データ取得（全キャンペーン・過去30日）
export async function fetchAdResults(): Promise<AdResult[]> {
  const since = new Date()
  since.setDate(since.getDate() - 30)
  const sinceStr = since.toISOString().slice(0, 10)

  const { data, error } = await supabase
    .from('ad_results')
    .select('*')
    .gte('date', sinceStr)
    .order('date', { ascending: true })
  if (error) throw new Error(error.message)
  return data ?? []
}
