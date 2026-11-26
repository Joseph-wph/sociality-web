'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bookmark, Heart, MessageCircle, Smile, Trash2, X } from 'lucide-react';
import { Dialog, DialogContent } from '../ui/dialog';
import { Button } from '../ui/button';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { formatRelativeTime } from '../../lib/date';
import { UserAvatar } from './UserAvatar';
import { ErrorState } from './FeedbackStates';
import { CommentItem } from '../../types/api';

const QUICK_EMOJIS = [
  '😊',
  '😂',
  '🥰',
  '😇',
  '🙂',
  '😋',
  '🤪',
  '😜',
  '🤗',
  '🥹',
  '🙄',
  '🤫',
  '😴',
  '🥵',
  '😭',
  '😱',
  '🔥',
  '✨',
];

export function PostDetailCommentModal() {
  const {
    activePostModalId,
    setActivePostModalId,
    postsById,
    currentUser,
    token,
    requireAuth,
    toggleLike,
    toggleSave,
    adjustCommentCount,
    showToast,
    navigate,
  } = useSociality();

  const post = activePostModalId ? postsById[activePostModalId] : null;
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const fetchComments = useCallback(
    async (targetPage = 1, append = false) => {
      if (!activePostModalId) return;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await apiRequest<{
          comments?: CommentItem[];
          pagination?: { page?: number; totalPages?: number };
        }>(
          `/api/posts/${activePostModalId}/comments?page=${targetPage}&limit=10`
        );
        const list = res?.data?.comments || [];
        const pagination = res?.data?.pagination || {
          page: targetPage,
          totalPages: 1,
        };

        setComments((prev) => {
          if (!append) return list;
          const existingIds = new Set(prev.map((c) => c.id));
          return [...prev, ...list.filter((c) => !existingIds.has(c.id))];
        });
        setPage(pagination.page || targetPage);
        setTotalPages(pagination.totalPages || 1);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activePostModalId]
  );

  useEffect(() => {
    if (activePostModalId) {
      setComments([]);
      setCommentText('');
      setShowEmojiPicker(false);
      fetchComments(1, false);
    }
  }, [activePostModalId, fetchComments]);

  if (!activePostModalId || !post) return null;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    if (!requireAuth('feed')) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticComment: CommentItem = {
      id: tempId,
      text: trimmed,
      createdAt: new Date().toISOString(),
      author: {
        id: currentUser?.id || 0,
        username: currentUser?.username || 'user',
        name: currentUser?.name || currentUser?.username || 'User',
        avatarUrl: currentUser?.avatarUrl || null,
      },
      isMine: true,
      optimistic: true,
    };

    setSubmitting(true);
    setCommentText('');
    setShowEmojiPicker(false);
    setComments((prev) => [optimisticComment, ...prev]);
    adjustCommentCount(post.id, 1);

    try {
      const res = await apiRequest<CommentItem>(
        `/api/posts/${post.id}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ text: trimmed }),
        }
      );
      if (res?.data) {
        setComments((prev) =>
          prev.map((c) => (c.id === tempId ? { ...res.data, isMine: true } : c))
        );
      }
    } catch (err: any) {
      setComments((prev) => prev.filter((c) => c.id !== tempId));
      adjustCommentCount(post.id, -1);
      setCommentText(trimmed);
      showToast(err.message || 'Failed to post comment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: number | string) => {
    const backup = [...comments];
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    adjustCommentCount(post.id, -1);

    try {
      await apiRequest(`/api/comments/${commentId}`, { method: 'DELETE' });
      showToast('Comment deleted', 'success');
    } catch (err: any) {
      setComments(backup);
      adjustCommentCount(post.id, 1);
      showToast(err.message || 'Failed to delete comment', 'error');
    }
  };

  return (
    <Dialog
      open={Boolean(activePostModalId)}
      onOpenChange={(open) => !open && setActivePostModalId(null)}
    >
      <DialogContent className='inset-x-0 bottom-0 md:inset-0 md:m-auto w-full md:max-w-4xl h-[88vh] md:h-[620px] rounded-t-3xl md:rounded-3xl overflow-hidden flex flex-col md:flex-row animate-slideUp'>
        <div className='hidden md:flex md:w-[54%] bg-black items-center justify-center relative border-r border-zinc-900'>
          <img
            src={post.imageUrl}
            alt={post.caption || 'Post'}
            className='w-full h-full object-contain'
          />
        </div>

        <div className='flex-1 flex flex-col h-full min-h-0 bg-[#0B0D13]'>
          <div className='px-5 py-4 border-b border-zinc-900 flex items-center justify-between shrink-0'>
            <div className='flex items-center gap-3'>
              <UserAvatar
                src={post.author?.avatarUrl}
                name={post.author?.name}
                size='sm'
              />
              <div>
                <h3 className='text-sm font-bold text-white'>Comments</h3>
                <p className='text-[11px] text-zinc-400'>
                  by @{post.author?.username}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActivePostModalId(null)}
              className='p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer'
            >
              <X className='w-5 h-5' />
            </button>
          </div>

          {post.caption && (
            <div className='px-5 py-3 bg-zinc-950/60 border-b border-zinc-900/80 text-xs text-zinc-300 leading-relaxed shrink-0'>
              <span className='font-bold text-white mr-2'>
                {post.author?.name}
              </span>
              {post.caption}
            </div>
          )}

          <div className='flex-1 overflow-y-auto px-5 py-4 space-y-4'>
            {loading ? (
              <div className='space-y-4'>
                {[1, 2, 3].map((i) => (
                  <div key={i} className='flex gap-3 animate-pulse'>
                    <div className='w-9 h-9 rounded-full bg-zinc-800 shrink-0' />
                    <div className='flex-1 space-y-2'>
                      <div className='h-3 w-28 bg-zinc-800 rounded' />
                      <div className='h-3 w-3/4 bg-zinc-900 rounded' />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <ErrorState
                message={error}
                onRetry={() => fetchComments(1, false)}
              />
            ) : comments.length === 0 ? (
              <div className='h-full flex flex-col items-center justify-center text-center py-12'>
                <p className='text-base font-bold text-white mb-1'>
                  No Comments yet
                </p>
                <p className='text-xs text-zinc-500'>Start the conversation</p>
              </div>
            ) : (
              <>
                {comments.map((comment) => {
                  const canDelete =
                    comment.isMine ||
                    (currentUser &&
                      (currentUser.id === comment.author?.id ||
                        currentUser.username === comment.author?.username));

                  return (
                    <div
                      key={comment.id}
                      className={`flex items-start justify-between gap-3 pb-3.5 border-b border-zinc-900/80 last:border-none ${
                        comment.optimistic ? 'opacity-65' : ''
                      }`}
                    >
                      <div className='flex items-start gap-3 min-w-0'>
                        <button
                          onClick={() => {
                            setActivePostModalId(null);
                            navigate('profile', {
                              username: comment.author?.username,
                            });
                          }}
                          className='shrink-0 cursor-pointer'
                        >
                          <UserAvatar
                            src={comment.author?.avatarUrl}
                            name={comment.author?.name}
                            size='sm'
                          />
                        </button>
                        <div className='min-w-0'>
                          <span className='text-xs font-bold text-white truncate block'>
                            {comment.author?.name || comment.author?.username}
                          </span>
                          <p className='text-[11px] text-zinc-500 mb-1'>
                            {formatRelativeTime(comment.createdAt)}
                          </p>
                          <p className='text-xs sm:text-sm text-zinc-200 break-words leading-relaxed'>
                            {comment.text}
                          </p>
                        </div>
                      </div>

                      {canDelete && !comment.optimistic && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className='p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer'
                          title='Delete comment'
                        >
                          <Trash2 className='w-3.5 h-3.5' />
                        </button>
                      )}
                    </div>
                  );
                })}

                {page < totalPages && (
                  <div className='pt-2 flex justify-center'>
                    <Button
                      variant='outline'
                      size='xs'
                      loading={loadingMore}
                      onClick={() => fetchComments(page + 1, true)}
                    >
                      Load more comments
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          <div className='px-5 py-2.5 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-300 shrink-0'>
            <div className='flex items-center gap-4'>
              <button
                onClick={() => toggleLike(post.id)}
                className={`flex items-center gap-1.5 font-semibold cursor-pointer ${
                  post.likedByMe ? 'text-rose-500' : 'hover:text-white'
                }`}
              >
                <Heart
                  className='w-4 h-4'
                  fill={post.likedByMe ? 'currentColor' : 'none'}
                />
                <span>{post.likeCount ?? 0}</span>
              </button>
              <div className='flex items-center gap-1.5 font-semibold text-zinc-400'>
                <MessageCircle className='w-4 h-4' />
                <span>{post.commentCount ?? 0}</span>
              </div>
            </div>
            <button
              onClick={() => toggleSave(post.id)}
              className='text-zinc-300 hover:text-white cursor-pointer'
            >
              <Bookmark
                className='w-4 h-4'
                fill={post.savedByMe ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          <div className='relative px-4 py-3 bg-[#090B10] border-t border-zinc-900 shrink-0'>
            {showEmojiPicker && (
              <div className='absolute bottom-16 left-4 z-30 p-3 rounded-2xl bg-[#131722] border border-zinc-800 shadow-2xl grid grid-cols-6 gap-2 animate-scaleIn'>
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type='button'
                    onClick={() => setCommentText((prev) => `${prev}${emoji}`)}
                    className='w-8 h-8 flex items-center justify-center text-lg hover:bg-white/10 rounded-lg transition-transform hover:scale-110 cursor-pointer'
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {token ? (
              <form
                onSubmit={handleAddComment}
                className='flex items-center gap-2.5'
              >
                <button
                  type='button'
                  onClick={() => setShowEmojiPicker((prev) => !prev)}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    showEmojiPicker
                      ? 'bg-[#7C3AED]/20 border-[#7C3AED] text-[#A78BFA]'
                      : 'bg-[#0F1219] border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Smile className='w-5 h-5' />
                </button>

                <div className='flex-1 flex items-center bg-[#0F1219] border border-zinc-800 focus-within:border-[#7C3AED] rounded-xl px-3.5 h-10 transition-colors'>
                  <input
                    type='text'
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder='Add Comment'
                    className='flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none'
                  />
                  <button
                    type='submit'
                    disabled={!commentText.trim() || submitting}
                    className={`ml-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      commentText.trim()
                        ? 'text-[#8B5CF6] hover:text-[#A78BFA]'
                        : 'text-zinc-600 cursor-not-allowed'
                    }`}
                  >
                    Post
                  </button>
                </div>
              </form>
            ) : (
              <div className='flex items-center justify-between py-1'>
                <span className='text-xs text-zinc-400'>
                  Sign in to join the conversation
                </span>
                <Button
                  size='xs'
                  onClick={() => {
                    setActivePostModalId(null);
                    navigate('login');
                  }}
                >
                  Login
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
