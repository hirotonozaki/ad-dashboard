import styles from './KpiCard.module.scss'

type Props = {
  label: string
  value: string
  sub?: string
}

export function KpiCard({ label, value, sub }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {sub && <p className={styles.sub}>{sub}</p>}
    </div>
  )
}
