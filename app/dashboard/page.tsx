import type { Metadata } from 'next'
import DashboardPageContent from '@/components/DashboardPageContent'

export const metadata: Metadata = {
  title: 'Личный кабинет — ОГЭ Плюс',
}

export default function DashboardPage() {
  return <DashboardPageContent />
}
