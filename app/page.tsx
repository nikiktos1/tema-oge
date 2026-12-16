'use client'

import React from 'react'
import TopicList from '@/components/TopicList'
import Navbar from '@/components/Navbar'
import { AppProvider } from '@/context/AppContext'

export default function Home() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <TopicList />
        </main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
          ОГЭ Плюс — платформа подготовки к экзаменам с мгновенной теорией и практикой.
        </footer>
      </div>
    </AppProvider>
  )
}
