'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Loader2, User, X } from 'lucide-react';
import { Dialog, DialogContent } from '../ui/dialog';
import { Button } from '../ui/button';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { UserAvatar } from './UserAvatar';
import { EmptyState, ErrorState } from './FeedbackStates';
import { UserProfile } from '../../types/api';

export function UserListModal() {
  const {
    userListModal,
    setUserListModal,
    usersByUsername,
    upsertUsers,
    toggleFollow,
    currentUser,
    navigate,
  } = useSociality();

  const [usernames, setUsernames] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsersList = useCallback(
    async (targetPage = 1, append = false) => {
      if (!userListModal) return;
      setLoading(true);
      setError(null);

      let endpoint = '';
      if (userListModal.type === 'likes') {
        endpoint = `/api/posts/${userListModal.targetIdOrUsername}/likes?page=${targetPage}&limit=20`;
      } else if (userListModal.type === 'followers') {
        endpoint =
          userListModal.targetIdOrUsername === 'me'
            ? `/api/me/followers?page=${targetPage}&limit=20`
            : `/api/users/${encodeURIComponent(
                String(userListModal.targetIdOrUsername)
              )}/followers?page=${targetPage}&limit=20`;
      } else if (userListModal.type === 'following') {
        endpoint =
          userListModal.targetIdOrUsername === 'me'
            ? `/api/me/following?page=${targetPage}&limit=20`
            : `/api/users/${encodeURIComponent(
                String(userListModal.targetIdOrUsername)
              )}/following?page=${targetPage}&limit=20`;
      }

      try {
        const res = await apiRequest<{
          users?: UserProfile[];
          items?: UserProfile[];
          pagination?: { page?: number; totalPages?: number };
        }>(endpoint);
        const list = res?.data?.users || res?.data?.items || [];
        const pagination = res?.data?.pagination || { page: targetPage, totalPages: 1 };

        upsertUsers(list);
        const newNames = list.map((u) => u.username).filter(Boolean);
        setUsernames((prev) =>
          append ? Array.from(new Set([...prev, ...newNames])) : newNames
        );
        setPage(pagination.page || targetPage);
        setTotalPages(pagination.totalPages || 1);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [upsertUsers, userListModal]
  );

  useEffect(() => {
    if (userListModal) {
      setUsernames([]);
      fetchUsersList(1, false);
    }
  }, [fetchUsersList, userListModal]);

  if (!userListModal) return null;

  return (
    <Dialog open={Boolean(userListModal)} onOpenChange={(open) => !open && setUserListModal(null)}>
      <DialogContent className="inset-x-0 bottom-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-full sm:max-w-md max-h-[80vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-slideUp">
        <div className="px-5 py-4 border-b border-zinc-900 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">{userListModal.title}</h3>
          <button
            onClick={() => setUserListModal(null)}
            className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && usernames.length === 0 ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 text-[#8B5CF6] animate-spin" />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={() => fetchUsersList(1, false)} />
          ) : usernames.length === 0 ? (
            <EmptyState
              icon={User}
              title="No users found"
              description="There is no one to show in this list yet."
            />
          ) : (
            <>
              {usernames.map((uname) => {
                const user = usersByUsername[uname];
                if (!user) return null;
                const isMe = currentUser?.username === user.username;
                const isFollowing = Boolean(user.isFollowing || user.isFollowedByMe);

                return (
                  <div
                    key={uname}
                    className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-white/[0.03] transition-colors"
                  >
                    <button
                      onClick={() => {
                        setUserListModal(null);
                        navigate(isMe ? 'me' : 'profile', { username: user.username });
                      }}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                    >
                      <UserAvatar src={user.avatarUrl} name={user.name} size="md" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
                      </div>
                    </button>

                    {!isMe && (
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
                    )}
                  </div>
                );
              })}

              {page < totalPages && (
                <div className="pt-3 flex justify-center">
                  <Button
                    variant="outline"
                    size="xs"
                    loading={loading}
                    onClick={() => fetchUsersList(page + 1, true)}
                  >
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
