'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Flame, Award, BookOpen, LayoutDashboard, LogOut, LogIn } from 'lucide-react'
import { useApp } from '@/context/AppContext'

export default function Navbar() {
  const { profile, user, signOut, signIn, signUp } = useApp()
  const [mounted, setMounted] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    const res = isSignUp ? await signUp(email, password) : await signIn(email, password)
    if (res.error) {
      setErrorMsg(res.error.message)
    } else {
      setShowAuthModal(false)
      setEmail('')
      setPassword('')
    }
  }

  if (!mounted) {
    return (
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-black text-2xl">
              ⚡
            </div>
            <span className="font-black text-xl bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              ОГЭ Плюс
            </span>
          </div>
        </div>
      </header>
    )
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform">
                ⚡
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">
                  ОГЭ Плюс
                </span>
                <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">
                  Реальная база Supabase
                </span>
              </div>
            </Link>
            
            <nav className="hidden md:flex space-x-2">
              <Link href="/" className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span>Каталог тем</span>
              </Link>
              <Link href="/dashboard" className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors flex items-center space-x-2">
                <LayoutDashboard className="w-4 h-4 text-violet-600" />
                <span>Личный кабинет</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-3">
            {profile && (
              <div className="hidden sm:flex items-center space-x-3">
                <div className="flex items-center space-x-1.5 bg-amber-50 px-3.5 py-2 rounded-2xl border border-amber-200/80 text-amber-800 text-sm font-extrabold shadow-xs">
                  <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
                  <span>{profile.streakCount} дн.</span>
                </div>
                <div className="flex items-center space-x-1.5 bg-indigo-50 px-3.5 py-2 rounded-2xl border border-indigo-200/80 text-indigo-800 text-sm font-extrabold shadow-xs">
                  <Award className="w-4 h-4 text-indigo-600" />
                  <span>{profile.xp} XP</span>
                </div>
              </div>
            )}

            {user ? (
              <div className="flex items-center space-x-2">
                <Link href="/dashboard" className="flex items-center space-x-2.5 pl-2 pr-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 transition-all border border-slate-200">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-black flex items-center justify-center text-lg shadow-sm">
                    {profile?.avatar || '🎓'}
                  </div>
                  <span className="font-extrabold text-sm text-slate-800">
                    {profile?.name || user.email}
                  </span>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="p-2.5 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                  title="Выйти"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-md transition-all flex items-center space-x-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Войти / Регистрация</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6 relative animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-slate-900">
                {isSignUp ? 'Регистрация в ОГЭ Плюс' : 'Вход в аккаунт'}
              </h3>
              <p className="text-sm text-slate-500 font-medium">
                Все ваши решения и прогресс сохраняются в базе Supabase в реальном времени.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">Пароль</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 tracking-widest placeholder:tracking-normal"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-lg shadow-indigo-200 transition-all"
              >
                {isSignUp ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </form>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                {isSignUp ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
              </button>
            </div>

            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  )
}
