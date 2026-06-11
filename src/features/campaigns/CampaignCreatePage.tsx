import { useNavigate } from 'react-router-dom'
import { CampaignForm } from './CampaignForm'
import { createCampaign } from './campaignService'
import type { CampaignForm as FormValues } from './campaignTypes'

export function CampaignCreatePage() {
  const navigate = useNavigate()

  const handleSubmit = async (values: FormValues) => {
    await createCampaign(values)
    navigate('/campaigns')
  }

  return (
    <div>
      <h1>キャンペーン作成</h1>
      <CampaignForm submitLabel="作成する" onSubmit={handleSubmit} />
    </div>
  )
}
