'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { Button } from '../ui/button';
import { TopNavbar } from '../sociality/NavigationChrome';
import { UserAvatar } from '../sociality/UserAvatar';
import { EmptyState, ErrorState } from '../sociality/FeedbackStates';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { UserProfile } from '../../types/api';

export function SearchUsersPage({ initialQuery = '' }: { initialQuery?: string }) {
  const { usersByUsername, upsertUsers, toggleFollow, currentUser, navigate } = useSociality();
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [resultUsernames, setResultUsernames] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(initialQuery || '');
  }, [initialQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  const searchUsers = useCallback(
    async (q: string, targetPage = 1, append = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<{
          users?: UserProfile[];
          pagination?: { page?: number; totalPages?: number };
        }>(`/api/users/search?q=${encodeURIComponent(q)}&page=${targetPage}&limit=20`);
        const users = res?.data?.users || [];
        const pagination = res?.data?.pagination || { page: targetPage, totalPages: 1 };

        upsertUsers(users);
        const names = users.map((u) => u.username);

        setResultUsernames((prev) =>
          append ? Array.from(new Set([...prev, ...names])) : names
        );
        setPage(pagination.page || targetPage);
        setTotalPages(pagination.totalPages || 1);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [upsertUsers]
  );

  useEffect(() => {
    searchUsers(debouncedQuery, 1, false);
  }, [debouncedQuery, searchUsers]);

  return (
    <div className="min-h-screen bg-black text-white pb-28">
      <TopNavbar title="Search Users" showBack onBack={() => navigate('feed')} />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-5 animate-fadeIn">
        <div className="sm:hidden mb-5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or username..."
              autoFocus
              className="w-full h-11 pl-10 pr-9 rounded-full bg-[#0D1017] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7C3AED]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-zinc-300">
            {debouncedQuery ? `Results for "${debouncedQuery}"` : 'Suggested Creators'}
          </h2>
        </div>

        {loading && resultUsernames.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-2xl bg-zinc-950 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-zinc-900" />
                  <div className="space-y-2">
                    <div className="w-32 h-3.5 bg-zinc-900 rounded" />
                    <div className="w-20 h-3 bg-zinc-950 rounded" />
                  </div>
                </div>
                <div className="w-20 h-8 rounded-full bg-zinc-900" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => searchUsers(debouncedQuery, 1, false)} />
        ) : resultUsernames.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No users found"
            description={`We couldn't find any user matching "${debouncedQuery}". Try another name or username.`}
          />
        ) : (
          <div className="space-y-2">
            {resultUsernames.map((uname) => {
              const user = usersByUsername[uname];
              if (!user) return null;
              const isMe = currentUser?.username === user.username;
              const isFollowing = Boolean(user.isFollowing || user.isFollowedByMe);

              return (
                <div
                  key={uname}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#0B0D13] border border-zinc-900/90 hover:border-zinc-800 transition-all"
                >
                  <button
                    onClick={() =>
                      navigate(isMe ? 'me' : 'profile', { username: user.username })
                    }
                    className="flex items-center gap-3.5 min-w-0 text-left cursor-pointer"
                  >
                    <UserAvatar src={user.avatarUrl} name={user.name} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{user.name}</p>
                      <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
                    </div>
                  </button>

                  {!isMe ? (
                    <Button
                      variant={isFollowing ? 'outline' : 'primary'}
                      size="xs"
                      onClick={() => toggleFollow(user.username)}
                    >
                      {isFollowing ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Following
                        </>
                      ) : (
                        'Follow'
                      )}
                    </Button>
                  ) : (
                    <span className="text-[11px] font-medium text-zinc-500 px-3 py-1 rounded-full bg-zinc-900">
                      You
                    </span>
                  )}
                </div>
              );
            })}

            {page < totalPages && (
              <div className="pt-4 flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  loading={loading}
                  onClick={() => searchUsers(debouncedQuery, page + 1, true)}
                >
                  Load more users
                </Button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
