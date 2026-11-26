'use client';

import React, { useState } from 'react';
import { Bookmark, Heart, MessageCircle, Send, Trash2 } from 'lucide-react';
import { useSociality } from '../SocialityProvider';
import { formatRelativeTime } from '../../lib/date';
import { UserAvatar } from './UserAvatar';

export function PostCard({ postId }: { postId: number }) {
  const {
    postsById,
    currentUser,
    toggleLike,
    toggleSave,
    deletePost,
    setActivePostModalId,
    setUserListModal,
    navigate,
    showToast,
  } = useSociality();

  const post = postsById[postId];
  const [expandedCaption, setExpandedCaption] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);

  if (!post) return null;

  const isOwner =
    currentUser &&
    (currentUser.id === post.author?.id ||
      currentUser.username === post.author?.username);

  const caption = post.caption || '';
  const isLongCaption = caption.length > 135;
  const displayedCaption =
    expandedCaption || !isLongCaption ? caption : `${caption.slice(0, 135)}...`;

  const handleDoubleTapImage = () => {
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 750);
    if (!post.likedByMe) toggleLike(post.id);
  };

  const handleSharePost = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${window.location.origin}/#post-${post.id}`);
      }
      showToast('Post link copied to clipboard', 'success');
    } catch {
      showToast('Post link ready to share', 'success');
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    await deletePost(post.id);
    setIsDeleting(false);
    setConfirmDelete(false);
  };

  return (
    <article className="w-full py-5 border-b border-zinc-900/90">
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <button
          onClick={() =>
            isOwner ? navigate('me') : navigate('profile', { username: post.author?.username })
          }
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <UserAvatar
            src={post.author?.avatarUrl}
            name={post.author?.name || post.author?.username}
            size="md"
          />
          <div>
            <p className="text-sm font-semibold text-white group-hover:text-[#A78BFA] transition-colors leading-tight">
              {post.author?.name || post.author?.username}
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">{formatRelativeTime(post.createdAt)}</p>
          </div>
        </button>

        {isOwner && (
          <div className="relative">
            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="p-2 rounded-full text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                title="Delete post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-full px-2.5 py-1 animate-scaleIn">
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 px-1.5 cursor-pointer"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
                <span className="text-zinc-700">|</span>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-zinc-400 hover:text-white px-1.5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        onDoubleClick={handleDoubleTapImage}
        className="relative w-full aspect-square rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-900 select-none group"
      >
        <img
          src={post.imageUrl}
          alt={caption || 'Post image'}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80';
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
        />
        {heartBurst && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px] pointer-events-none animate-heartPop">
            <Heart
              className="w-20 h-20 text-rose-500 drop-shadow-[0_0_25px_rgba(244,63,94,0.8)]"
              fill="currentColor"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3.5 pb-2">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => toggleLike(post.id)}
              aria-label={post.likedByMe ? 'Unlike post' : 'Like post'}
              className={`p-1 -ml-1 rounded-full transition-transform active:scale-125 cursor-pointer ${
                post.likedByMe ? 'text-rose-500' : 'text-zinc-200 hover:text-rose-400'
              }`}
            >
              <Heart className="w-5 h-5" fill={post.likedByMe ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={() =>
                setUserListModal({
                  type: 'likes',
                  targetIdOrUsername: post.id,
                  title: 'Liked by',
                })
              }
              className="text-xs sm:text-sm font-semibold text-zinc-200 hover:text-white cursor-pointer"
            >
              {post.likeCount ?? 0}
            </button>
          </div>

          <button
            onClick={() => setActivePostModalId(post.id)}
            className="flex items-center gap-1.5 text-zinc-200 hover:text-[#A78BFA] transition-colors cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs sm:text-sm font-semibold">{post.commentCount ?? 0}</span>
          </button>

          <button
            onClick={handleSharePost}
            className="flex items-center gap-1.5 text-zinc-200 hover:text-white transition-colors cursor-pointer"
            aria-label="Share post"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => toggleSave(post.id)}
          aria-label={post.savedByMe ? 'Unsave post' : 'Save post'}
          className={`p-1 -mr-1 rounded-full transition-transform active:scale-125 cursor-pointer ${
            post.savedByMe ? 'text-white' : 'text-zinc-300 hover:text-white'
          }`}
        >
          <Bookmark className="w-5 h-5" fill={post.savedByMe ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="space-y-1 text-sm">
        <button
          onClick={() =>
            isOwner ? navigate('me') : navigate('profile', { username: post.author?.username })
          }
          className="font-bold text-white hover:underline cursor-pointer block"
        >
          {post.author?.name || post.author?.username}
        </button>
        {caption && (
          <p className="text-zinc-200 leading-relaxed whitespace-pre-line break-words">
            {displayedCaption}
          </p>
        )}
        {isLongCaption && (
          <button
            onClick={() => setExpandedCaption((prev) => !prev)}
            className="text-xs font-semibold text-[#8B5CF6] hover:text-[#A78BFA] cursor-pointer pt-0.5"
          >
            {expandedCaption ? 'Show Less' : 'Show More'}
          </button>
        )}
      </div>
    </article>
  );
}
