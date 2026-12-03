import type { ReactNode } from 'react'

type StatTone = 'indigo' | 'amber' | 'green'

interface StatCardProps {
  icon: ReactNode
  value: number
  label: string
  tone: StatTone
}

export function StatCard({ icon, value, label, tone }: StatCardProps) {
  return (
    <div className="stat-card card">
      <span className={`stat-icon stat-icon--${tone}`} aria-hidden="true">
        {icon}
      </span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}
