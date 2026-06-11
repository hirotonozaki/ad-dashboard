import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CampaignForm } from './CampaignForm'
import { fetchCampaign, updateCampaign } from './campaignService'
import type { CampaignForm as FormValues } from './campaignTypes'

export function CampaignEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [initialValues, setInitialValues] = useState<FormValues | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    fetchCampaign(id)
      .then((c) =>
        setInitialValues({
          name: c.name,
          platform: c.platform,
          budget: Number(c.budget),
          start_date: c.start_date,
          end_date: c.end_date,
        })
      )
      .catch((err) =>
        setError(err instanceof Error ? err.message : '読み込みに失敗しました')
      )
  }, [id])

  const handleSubmit = async (values: FormValues) => {
    if (!id) return
    await updateCampaign(id, values)
    navigate('/campaigns')
  }

  if (error) return <p>{error}</p>
  if (!initialValues) return <div className="page-loading">読み込み中...</div>

  return (
    <div>
      <h1>キャンペーン編集</h1>
      <CampaignForm
        initialValues={initialValues}
        submitLabel="更新する"
        onSubmit={handleSubmit}
      />
    </div>
  )
}
