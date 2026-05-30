'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'

export default function Navbar() {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="bg-blue-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-yellow-400 font-bold text-xl">ANYIKA</span>
            <span className="text-blue-200 text-sm hidden sm:block">Family Tree</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/tree" className="hover:text-yellow-300 transition-colors">
              Family Tree
            </Link>
            {session?.user ? (
              <>
                {session.user.approved && session.user.personId && (
                  <Link
                    href={`/members/${session.user.personId}`}
                    className="hover:text-yellow-300 transition-colors"
                  >
                    My Profile
                  </Link>
                )}
                {session.user.role === 'admin' && (
                  <Link href="/admin" className="hover:text-yellow-300 transition-colors">
                    Members
                  </Link>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="bg-blue-700 hover:bg-blue-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="hover:text-yellow-300 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-yellow-500 hover:bg-yellow-400 text-blue-900 font-semibold px-3 py-1.5 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <div className="space-y-1.5">
              <span className="block w-6 h-0.5 bg-white"></span>
              <span className="block w-6 h-0.5 bg-white"></span>
              <span className="block w-6 h-0.5 bg-white"></span>
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-3 space-y-2 text-sm border-t border-blue-700">
            <Link
              href="/tree"
              className="block px-2 py-1.5 hover:text-yellow-300"
              onClick={() => setMenuOpen(false)}
            >
              Family Tree
            </Link>
            {session?.user ? (
              <>
                {session.user.approved && session.user.personId && (
                  <Link
                    href={`/members/${session.user.personId}`}
                    className="block px-2 py-1.5 hover:text-yellow-300"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Profile
                  </Link>
                )}
                {session.user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="block px-2 py-1.5 hover:text-yellow-300"
                    onClick={() => setMenuOpen(false)}
                  >
                    Members
                  </Link>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="block px-2 py-1.5 text-left"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="block px-2 py-1.5 hover:text-yellow-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="block px-2 py-1.5 hover:text-yellow-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
