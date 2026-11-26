'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Home, LogOut, Plus, Search, Sparkles, User, X } from 'lucide-react';
import { useSociality } from '../SocialityProvider';
import { SocialityLogo } from './BrandIcons';
import { UserAvatar } from './UserAvatar';
import { Button } from '../ui/button';

export function TopNavbar({
  title,
  showBack = false,
  onBack,
}: {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const { currentUser, token, route, navigate, logout } = useSociality();
  const [searchTerm, setSearchTerm] = useState(route.params?.q || '');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (route.page === 'search') {
      setSearchTerm(route.params?.q || '');
    }
  }, [route]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('search', { q: searchTerm.trim() });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-black/85 backdrop-blur-xl border-b border-zinc-900/90">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button
              onClick={onBack || (() => navigate(token ? 'feed' : 'login'))}
              className="md:hidden p-2 -ml-2 rounded-full text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          {showBack && title ? (
            <>
              <span className="md:hidden text-base font-bold text-white truncate">
                {title}
              </span>
              <button
                onClick={() => navigate(token ? 'feed' : 'search')}
                className="hidden md:flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                <SocialityLogo size={26} />
                <span className="text-lg font-bold tracking-tight">Sociality</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate(token ? 'feed' : 'search')}
              className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              <SocialityLogo size={26} />
              <span className="text-lg font-bold tracking-tight">Sociality</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full group">
            <Search className="w-4 h-4 text-zinc-500 group-focus-within:text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2 transition-colors" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (route.page === 'search') {
                  navigate('search', { q: e.target.value });
                }
              }}
              onFocus={() => {
                if (route.page !== 'search') {
                  navigate('search', { q: searchTerm });
                }
              }}
              placeholder="Search"
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#0D1017] border border-zinc-800/90 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  navigate('search', { q: '' });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => navigate('search', { q: '' })}
            className="sm:hidden p-2 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Search users"
          >
            <Search className="w-5 h-5" />
          </button>

          {token && currentUser ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 p-1 pr-2 rounded-full hover:bg-white/[0.06] transition-all cursor-pointer"
              >
                <UserAvatar src={currentUser.avatarUrl} name={currentUser.name} size="sm" />
                <span className="hidden md:inline text-sm font-medium text-white max-w-[120px] truncate">
                  {currentUser.name}
                </span>
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0D1017] border border-zinc-800 shadow-2xl py-1.5 z-50 animate-scaleIn">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('me');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-zinc-200 hover:bg-white/5 flex items-center gap-2.5 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#8B5CF6]" />
                      My Profile
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('edit-profile');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-zinc-200 hover:bg-white/5 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
                      Edit Profile
                    </button>
                    <div className="my-1 border-t border-zinc-800/80" />
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Button variant="navAuth" size="sm" onClick={() => navigate('login')}>
                Login
              </Button>
              <Button variant="navAuth" size="sm" onClick={() => navigate('register')}>
                Register
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function FloatingBottomDock() {
  const { route, navigate, requireAuth } = useSociality();
  if (['login', 'register'].includes(route.page)) return null;

  const isHomeActive = route.page === 'feed';
  const isProfileActive = route.page === 'me' || route.page === 'edit-profile';

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
      <nav
        aria-label="Primary Navigation"
        className="flex items-center gap-7 sm:gap-9 px-7 sm:px-9 py-2.5 rounded-full bg-[#0F1219]/90 backdrop-blur-xl border border-white/10 shadow-[0_14px_40px_rgba(0,0,0,0.85)]"
      >
        <button
          onClick={() => navigate('feed')}
          className={`flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
            isHomeActive ? 'text-[#8B5CF6] scale-105' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" fill={isHomeActive ? 'currentColor' : 'none'} />
          <span className="text-[11px] font-medium">Home</span>
        </button>

        <button
          onClick={() => {
            if (requireAuth('create-post')) navigate('create-post');
          }}
          aria-label="Create new post"
          className="group relative w-12 h-12 rounded-full bg-[#6936f2] hover:bg-[#7f51f9] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(105,54,242,0.45)] hover:shadow-[0_4px_18px_rgba(127,81,249,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={() => {
            if (requireAuth('me')) navigate('me');
          }}
          className={`flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
            isProfileActive ? 'text-[#8B5CF6] scale-105' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <User className="w-5 h-5" fill={isProfileActive ? 'currentColor' : 'none'} />
          <span className="text-[11px] font-medium">Profile</span>
        </button>
      </nav>
    </div>
  );
}
