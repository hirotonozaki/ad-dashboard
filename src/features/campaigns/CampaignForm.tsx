import { useState } from 'react'
import type { CampaignForm as FormValues } from './campaignTypes'
import { PLATFORMS } from './campaignTypes'
import styles from './Campaigns.module.scss'

type Props = {
  initialValues?: FormValues
  submitLabel: string
  onSubmit: (values: FormValues) => Promise<void>
}

const today = new Date().toISOString().slice(0, 10)

const emptyForm: FormValues = {
  name: '',
  platform: 'Google Ads',
  budget: 0,
  start_date: today,
  end_date: today,
}

export function CampaignForm({ initialValues, submitLabel, onSubmit }: Props) {
  const [values, setValues] = useState<FormValues>(initialValues ?? emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setValues((prev) => ({
      ...prev,
      [name]: name === 'budget' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (values.end_date < values.start_date) {
      setError('終了日は開始日以降にしてください')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました')
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        キャンペーン名
        <input
          name="name"
          value={values.name}
          onChange={handleChange}
          required
          placeholder="例：春の新生活キャンペーン"
        />
      </label>

      <label>
        媒体
        <select name="platform" value={values.platform} onChange={handleChange}>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>

      <label>
        予算（円）
        <input
          name="budget"
          type="number"
          min={0}
          value={values.budget}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        開始日
        <input
          name="start_date"
          type="date"
          value={values.start_date}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        終了日
        <input
          name="end_date"
          type="date"
          value={values.end_date}
          onChange={handleChange}
          required
        />
      </label>

      {error && <p className={styles.error}>{error}</p>}

      <button type="submit" className={styles.primaryBtn} disabled={submitting}>
        {submitting ? '保存中...' : submitLabel}
      </button>
    </form>
  )
}
