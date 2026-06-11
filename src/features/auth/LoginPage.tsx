import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn } from './authService'
import styles from './LoginPage.module.scss'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ログインに失敗しました')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      <aside className={styles.brand}>
        <p className={styles.brandLogo}>Ad Dashboard</p>
        <h1 className={styles.brandCopy}>
          広告運用を、
          <br />
          もっとシンプルに。
        </h1>
        <p className={styles.brandSub}>
          複数媒体のキャンペーンと成果を一元管理し、
          データに基づいた意思決定をサポートします。
        </p>
        <ul className={styles.brandList}>
          <li>
            <strong>KPIを自動計算</strong>
            <span>広告費・CTR・CVR・CPA・ROAS を集計</span>
          </li>
          <li>
            <strong>成果をグラフで可視化</strong>
            <span>日別の推移と媒体別の比較</span>
          </li>
          <li>
            <strong>RLSでデータを保護</strong>
            <span>ユーザーごとに DB レベルでアクセス制御</span>
          </li>
        </ul>
      </aside>

      <div className={styles.formSide}>
        <form className={styles.card} onSubmit={handleSubmit}>
          <h2 className={styles.title}>ログイン</h2>
          <p className={styles.subtitle}>
            アカウントにログインしてダッシュボードにアクセス
          </p>

          <label className={styles.label}>
            メールアドレス
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>

          <label className={styles.label}>
            パスワード
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>
      </div>
    </div>
  )
}
