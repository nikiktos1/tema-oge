'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Award, BookOpen, Flame, LayoutDashboard, LogIn, LogOut, Timer, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'

export default function Navbar() {
  const { profile, user, signIn, signUp, signInWithGoogle, signOut, isOnline } = useApp()
  const [showAuth, setShowAuth] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const closeAuth = () => {
    setShowAuth(false)
    setError('')
    setNotice('')
    setEmail('')
    setPassword('')
  }

  const handleAuth = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = isSignUp ? await signUp(email, password) : await signIn(email, password)
      if (result.error) {
        setError(result.error.message)
      } else if ('needsConfirmation' in result && result.needsConfirmation) {
        setNotice('Проверьте почту: ссылка для подтверждения регистрации уже отправлена.')
      } else {
        closeAuth()
      }
    } catch {
      setError('Не удалось войти. Попробуйте ещё раз.')
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async () => {
    setBusy(true)
    setError('')
    const { error: oauthError } = await signInWithGoogle()
    if (oauthError) setError(oauthError.message)
    setBusy(false)
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-2xl font-black text-white shadow-lg shadow-indigo-200">
                ⚡
              </span>
              <span className="flex flex-col">
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-xl font-black tracking-tight text-transparent">
                  ОГЭ Плюс
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {isOnline ? 'Синхронизация включена' : 'Демо-режим'}
                </span>
              </span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                <BookOpen className="h-4 w-4 text-indigo-600" /> Каталог тем
              </Link>
              <Link
                href="/exam"
                className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                <Timer className="h-4 w-4 text-violet-600" /> Пробный вариант
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                <LayoutDashboard className="h-4 w-4 text-violet-600" /> Кабинет
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-sm font-black text-amber-800">
                <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
                {profile.streakCount} дн.
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-indigo-200/80 bg-indigo-50 px-3 py-2 text-sm font-black text-indigo-800">
                <Award className="h-4 w-4 text-indigo-600" />
                {profile.xp} XP
              </span>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-3 hover:bg-slate-100"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-lg text-white">
                    {profile.avatar}
                  </span>
                  <span className="hidden max-w-32 truncate text-sm font-black text-slate-800 sm:block">
                    {profile.name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="rounded-2xl bg-rose-50 p-2.5 text-rose-600 hover:bg-rose-100"
                  title="Выйти"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuth(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-black text-white shadow-md transition-colors hover:bg-indigo-700 sm:px-5"
              >
                <LogIn className="h-4 w-4" />
                Войти
              </button>
            )}
          </div>
        </div>

        <nav className="flex items-center justify-center gap-2 border-t border-slate-100 px-3 py-2 lg:hidden">
          <Link href="/" className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100">
            Темы
          </Link>
          <Link href="/exam" className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100">
            Вариант
          </Link>
          <Link href="/dashboard" className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100">
            Кабинет
          </Link>
        </nav>
      </header>

      {showAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md space-y-5 rounded-3xl bg-white p-8 shadow-2xl">
            <button
              type="button"
              onClick={closeAuth}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Закрыть"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center">
              <h2 className="text-2xl font-black text-slate-900">
                {isSignUp ? 'Регистрация' : 'Вход в аккаунт'}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Прогресс и XP сохранятся на всех устройствах.
              </p>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
                {notice}
              </p>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label htmlFor="auth-email" className="text-xs font-black uppercase text-slate-600">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="student@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="auth-password" className="text-xs font-black uppercase text-slate-600">
                  Пароль
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Не менее 6 символов"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:bg-slate-300"
              >
                {busy ? 'Подождите…' : isSignUp ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </form>

            <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
              <span className="h-px flex-1 bg-slate-200" /> или <span className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => void handleGoogle()}
              disabled={busy}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-3 text-sm font-black text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <span className="text-lg font-black text-blue-600">G</span> Войти через Google
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp)
                setError('')
                setNotice('')
              }}
              className="block w-full text-center text-xs font-bold text-indigo-600 hover:underline"
            >
              {isSignUp ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
