// 12345 -> "12,345"
export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('ja-JP')
}

// 12345 -> "¥12,345"
export function formatYen(n: number): string {
  return `¥${formatNumber(n)}`
}

// 12.3456 -> "12.35%"
export function formatPercent(n: number): string {
  return `${n.toFixed(2)}%`
}
