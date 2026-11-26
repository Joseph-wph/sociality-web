'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Compass, Home, Loader2, Plus, Search, Sparkles } from 'lucide-react';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { TopNavbar } from '../sociality/NavigationChrome';
import { PostCard } from '../sociality/PostCard';
import { EmptyState, ErrorState } from '../sociality/FeedbackStates';
import { Button } from '../ui/button';
import { PostItem, UserProfile } from '../../types/api';

export function FeedPage() {
  const { postsById, upsertPosts, navigate, feedVersion, token } = useSociality();
  const [feedMode, setFeedMode] = useState<'explore' | 'following'>('explore');
  const [feedIds, setFeedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchAllServerPosts = useCallback(async (targetPage = 1): Promise<PostItem[]> => {
    let users: UserProfile[] = [];
    for (const seedQuery of ['a', 'e', 'i', 'o']) {
      try {
        const usersRes = await apiRequest<{ users?: UserProfile[] }>(
          `/api/users/search?q=${seedQuery}&page=${targetPage}&limit=12`
        );
        const found = usersRes?.data?.users || [];
        if (found.length > 0) {
          users = found;
          break;
        }
      } catch {
        // Try next seed query
      }
    }

    const postResults = await Promise.allSettled(
      users.slice(0, 10).map((u) =>
        apiRequest<{ posts?: PostItem[]; items?: PostItem[] }>(
          `/api/users/${encodeURIComponent(u.username)}/posts?page=1&limit=5`
        )
      )
    );

    const collected: PostItem[] = [];
    for (const r of postResults) {
      if (r.status === 'fulfilled') {
        const list = r.value?.data?.posts || r.value?.data?.items || [];
        collected.push(...list);
      }
    }

    const uniqueMap = new Map<number, PostItem>();
    collected.forEach((p) => {
      if (p?.id) uniqueMap.set(p.id, p);
    });

    return Array.from(uniqueMap.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, []);

  const fetchFeed = useCallback(
    async (targetPage = 1, append = false) => {
      if (append) setLoadingMore(true);
      else
        setFeedIds((prev) => {
          if (prev.length === 0) setLoading(true);
          return prev;
        });
      setError(null);

      try {
        if (token && feedMode === 'following') {
          const res = await apiRequest<{
            items?: PostItem[];
            pagination?: { page?: number; totalPages?: number };
          }>(`/api/feed?page=${targetPage}&limit=10`);
          const items = res?.data?.items || [];
          const pagination = res?.data?.pagination || { page: targetPage, totalPages: 1 };

          upsertPosts(items);
          const incomingIds = items.map((item) => item.id);
          setFeedIds((prev) =>
            append ? Array.from(new Set([...prev, ...incomingIds])) : incomingIds
          );
          setPage(pagination.page || targetPage);
          setTotalPages(pagination.totalPages || 1);
        } else if (token && feedMode === 'explore') {
          const [privateFeedRes, publicPosts] = await Promise.allSettled([
            apiRequest<{ items?: PostItem[] }>(`/api/feed?page=${targetPage}&limit=10`),
            fetchAllServerPosts(targetPage),
          ]);

          const privateItems =
            privateFeedRes.status === 'fulfilled' ? privateFeedRes.value?.data?.items || [] : [];
          const exploreItems = publicPosts.status === 'fulfilled' ? publicPosts.value : [];

          const mergedMap = new Map<number, PostItem>();
          [...privateItems, ...exploreItems].forEach((p) => {
            if (p?.id) mergedMap.set(p.id, p);
          });

          const items = Array.from(mergedMap.values()).sort(
            (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
          );

          upsertPosts(items);
          const incomingIds = items.map((item) => item.id);
          setFeedIds((prev) =>
            append ? Array.from(new Set([...prev, ...incomingIds])) : incomingIds
          );
          setPage(targetPage);
          setTotalPages(exploreItems.length > 0 ? targetPage + 1 : targetPage);
        } else {
          let items: PostItem[] = [];
          try {
            const res = await apiRequest<{ items?: PostItem[] }>(
              `/api/feed?page=${targetPage}&limit=10`
            );
            items = res?.data?.items || [];
          } catch {
            items = await fetchAllServerPosts(targetPage);
          }

          upsertPosts(items);
          const incomingIds = items.map((item) => item.id);
          setFeedIds((prev) =>
            append ? Array.from(new Set([...prev, ...incomingIds])) : incomingIds
          );
          setPage(targetPage);
          setTotalPages(items.length > 0 ? targetPage + 1 : targetPage);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [token, feedMode, fetchAllServerPosts, upsertPosts]
  );

  useEffect(() => {
    setFeedIds([]);
    fetchFeed(1, false);
  }, [fetchFeed, feedVersion, feedMode]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && !loading && !loadingMore && page < totalPages) {
          fetchFeed(page + 1, true);
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchFeed, loading, loadingMore, page, totalPages]);

  const validFeedIds = useMemo(
    () => feedIds.filter((id) => Boolean(postsById[id])),
    [feedIds, postsById]
  );

  return (
    <div className="min-h-screen bg-black text-white pb-28">
      <TopNavbar />

      <main className="max-w-[540px] mx-auto px-4 pt-3">
        {token && (
          <div className="flex items-center justify-center gap-3 py-2 mb-2">
            <button
              onClick={() => setFeedMode('following')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm transition-all duration-200 cursor-pointer ${
                feedMode === 'following'
                  ? 'bg-[#1B1136] text-white font-bold shadow-[0_0_24px_rgba(127,81,249,0.22)]'
                  : 'text-zinc-400 hover:text-zinc-200 font-medium'
              }`}
            >
              <Home className="w-[18px] h-[18px]" strokeWidth={feedMode === 'following' ? 2.3 : 1.9} />
              <span>Feed</span>
            </button>

            <span aria-hidden="true" className="h-5 w-px bg-zinc-800/90" />

            <button
              onClick={() => setFeedMode('explore')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm transition-all duration-200 cursor-pointer ${
                feedMode === 'explore'
                  ? 'bg-[#1B1136] text-white font-bold shadow-[0_0_24px_rgba(127,81,249,0.22)]'
                  : 'text-zinc-400 hover:text-zinc-200 font-medium'
              }`}
            >
              <Compass className="w-[18px] h-[18px]" strokeWidth={feedMode === 'explore' ? 2.3 : 1.9} />
              <span>Explore</span>
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-8 py-6">
            {[1, 2].map((skeleton) => (
              <div key={skeleton} className="space-y-3.5 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-zinc-900" />
                  <div className="space-y-2">
                    <div className="w-28 h-3.5 rounded bg-zinc-900" />
                    <div className="w-16 h-2.5 rounded bg-zinc-950" />
                  </div>
                </div>
                <div className="w-full aspect-square rounded-2xl bg-zinc-900/80" />
                <div className="w-40 h-4 rounded bg-zinc-900" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchFeed(1, false)} />
        ) : validFeedIds.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Your feed is waiting"
            description="Follow other creators or share your very first photo to bring your timeline to life."
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button variant="primary" size="sm" onClick={() => navigate('create-post')}>
                  <Plus className="w-4 h-4" />
                  Create First Post
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigate('search', { q: '' })}>
                  <Search className="w-4 h-4" />
                  Discover People
                </Button>
              </div>
            }
          />
        ) : (
          <div>
            {validFeedIds.map((postId) => (
              <PostCard key={postId} postId={postId} />
            ))}
            <div ref={sentinelRef} className="py-6 flex justify-center">
              {loadingMore && <Loader2 className="w-6 h-6 text-[#8B5CF6] animate-spin" />}
              {!loadingMore && page >= totalPages && validFeedIds.length > 0 && (
                <p className="text-xs text-zinc-600">You&apos;re all caught up</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
