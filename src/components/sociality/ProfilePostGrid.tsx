'use client';

import React, { useMemo } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { useSociality } from '../SocialityProvider';
import { EmptyState, ErrorState } from './FeedbackStates';

export function ProfilePostGrid({
  postIds,
  loading,
  error,
  onRetry,
  emptyTitle,
  emptyDesc,
  emptyAction,
}: {
  postIds: number[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  emptyTitle: string;
  emptyDesc: string;
  emptyAction?: React.ReactNode;
}) {
  const { postsById, setActivePostModalId } = useSociality();
  const validPosts = useMemo(
    () => postIds.map((id) => postsById[id]).filter(Boolean),
    [postIds, postsById]
  );

  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-1.5 pt-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="aspect-square bg-zinc-900/90 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  if (validPosts.length === 0) {
    return (
      <EmptyState
        icon={null}
        title={emptyTitle}
        description={emptyDesc}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1.5 pt-3">
      {validPosts.map((post) => (
        <button
          key={post.id}
          onClick={() => setActivePostModalId(post.id)}
          className="group relative aspect-square bg-zinc-950 overflow-hidden rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
        >
          <img
            src={post.imageUrl}
            alt={post.caption || 'Gallery item'}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 backdrop-blur-[2px] transition-opacity duration-200 flex items-center justify-center gap-4 text-white text-xs sm:text-sm font-bold">
            <span className="flex items-center gap-1">
              <Heart className="w-4 h-4" fill="currentColor" />
              {post.likeCount ?? 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" fill="currentColor" />
              {post.commentCount ?? 0}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
