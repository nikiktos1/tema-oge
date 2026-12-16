'use client'

import React from 'react'
import DashboardPageContent from '@/components/DashboardPageContent'
import { AppProvider } from '@/context/AppContext'

export default function DashboardPage() {
  return (
    <AppProvider>
      <DashboardPageContent />
    </AppProvider>
  )
}
