'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Heart, Send } from 'lucide-react';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { TopNavbar } from '../sociality/NavigationChrome';
import { UserAvatar } from '../sociality/UserAvatar';
import { GalleryTabIcon } from '../sociality/BrandIcons';
import { ProfilePostGrid } from '../sociality/ProfilePostGrid';
import { ErrorState } from '../sociality/FeedbackStates';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { PostItem, UserProfile } from '../../types/api';

export function PublicProfilePage({ username }: { username: string }) {
  const {
    usersByUsername,
    upsertUsers,
    upsertPosts,
    toggleFollow,
    currentUser,
    navigate,
    setUserListModal,
    showToast,
  } = useSociality();

  const [activeTab, setActiveTab] = useState<'gallery' | 'liked'>('gallery');
  const [galleryIds, setGalleryIds] = useState<number[]>([]);
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [postsError, setPostsError] = useState<string | null>(null);

  const profile = usersByUsername[username];

  useEffect(() => {
    if (currentUser?.username && currentUser.username === username) {
      navigate('me');
    }
  }, [currentUser?.username, navigate, username]);

  const fetchPublicProfile = useCallback(async () => {
    if (!username) return;
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const res = await apiRequest<UserProfile>(`/api/users/${encodeURIComponent(username)}`);
      if (res?.data) upsertUsers([res.data]);
    } catch (err: any) {
      setProfileError(err.message);
    } finally {
      setLoadingProfile(false);
    }
  }, [upsertUsers, username]);

  const fetchUserPostsTab = useCallback(
    async (tab: 'gallery' | 'liked') => {
      if (!username) return;
      setLoadingPosts(true);
      setPostsError(null);
      try {
        const endpoint =
          tab === 'gallery'
            ? `/api/users/${encodeURIComponent(username)}/posts?page=1&limit=30`
            : `/api/users/${encodeURIComponent(username)}/likes?page=1&limit=30`;

        const res = await apiRequest<{ posts?: PostItem[]; items?: PostItem[] }>(endpoint);
        const list = res?.data?.posts || res?.data?.items || [];
        upsertPosts(list);
        if (tab === 'gallery') setGalleryIds(list.map((p) => p.id));
        else setLikedIds(list.map((p) => p.id));
      } catch (err: any) {
        setPostsError(err.message);
      } finally {
        setLoadingPosts(false);
      }
    },
    [upsertPosts, username]
  );

  useEffect(() => {
    fetchPublicProfile();
  }, [fetchPublicProfile]);

  useEffect(() => {
    fetchUserPostsTab(activeTab);
  }, [activeTab, fetchUserPostsTab]);

  const isFollowing = Boolean(profile?.isFollowing || profile?.isFollowedByMe);
  const counts = profile?.counts || {
    post: galleryIds.length,
    followers: 0,
    following: 0,
    likes: 0,
  };

  return (
    <div className="min-h-screen bg-black text-white pb-28">
      <TopNavbar title={profile?.name || username} showBack onBack={() => navigate('feed')} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 animate-fadeIn">
        {loadingProfile && !profile ? (
          <div className="space-y-6 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-zinc-900" />
              <div className="space-y-2">
                <div className="w-36 h-5 bg-zinc-900 rounded" />
                <div className="w-24 h-3.5 bg-zinc-950 rounded" />
              </div>
            </div>
            <div className="h-10 w-full rounded-full bg-zinc-900" />
          </div>
        ) : profileError && !profile ? (
          <ErrorState message={profileError} onRetry={fetchPublicProfile} />
        ) : profile ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <UserAvatar src={profile.avatarUrl} name={profile.name} size="lg" />
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-white leading-tight">
                    {profile.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{profile.username}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <Button
                  variant={isFollowing ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => toggleFollow(profile.username)}
                  className="flex-1 sm:flex-initial sm:min-w-[130px]"
                >
                  {isFollowing ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Following
                    </>
                  ) : (
                    'Follow'
                  )}
                </Button>

                <button
                  onClick={() => showToast(`Shared @${profile.username}'s profile`, 'success')}
                  aria-label="Share user profile"
                  className="w-10 h-10 rounded-full bg-white/[0.03] border border-zinc-800 hover:border-zinc-600 hover:bg-white/[0.08] hover:backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {profile.bio && (
              <p className="text-xs sm:text-sm text-zinc-200 mt-4 leading-relaxed max-w-2xl">
                {profile.bio}
              </p>
            )}

            <div className="grid grid-cols-4 divide-x divide-zinc-900 my-6 py-2">
              <div className="text-center px-2">
                <p className="text-base sm:text-lg font-bold text-white">
                  {counts.post ?? galleryIds.length}
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Post</p>
              </div>

              <button
                onClick={() =>
                  setUserListModal({
                    type: 'followers',
                    targetIdOrUsername: profile.username,
                    title: 'Followers',
                  })
                }
                className="text-center px-2 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <p className="text-base sm:text-lg font-bold text-white">{counts.followers ?? 0}</p>
                <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Followers</p>
              </button>

              <button
                onClick={() =>
                  setUserListModal({
                    type: 'following',
                    targetIdOrUsername: profile.username,
                    title: 'Following',
                  })
                }
                className="text-center px-2 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <p className="text-base sm:text-lg font-bold text-white">{counts.following ?? 0}</p>
                <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Following</p>
              </button>

              <button
                onClick={() => setActiveTab('liked')}
                className="text-center px-2 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <p className="text-base sm:text-lg font-bold text-white">{counts.likes ?? 0}</p>
                <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Likes</p>
              </button>
            </div>

            <Tabs
              value={activeTab}
              onValueChange={(val) => setActiveTab(val as 'gallery' | 'liked')}
            >
              <TabsList>
                <TabsTrigger value="gallery">
                  <GalleryTabIcon active={activeTab === 'gallery'} className="w-4 h-4" />
                  Gallery
                </TabsTrigger>
                <TabsTrigger value="liked">
                  <Heart
                    className="w-4 h-4"
                    fill={activeTab === 'liked' ? 'currentColor' : 'none'}
                  />
                  Liked
                </TabsTrigger>
              </TabsList>

              <TabsContent value="gallery">
                <ProfilePostGrid
                  postIds={galleryIds}
                  loading={loadingPosts}
                  error={postsError}
                  onRetry={() => fetchUserPostsTab('gallery')}
                  emptyTitle="No posts yet"
                  emptyDesc={`${profile.name} hasn't shared any photos yet.`}
                />
              </TabsContent>

              <TabsContent value="liked">
                <ProfilePostGrid
                  postIds={likedIds}
                  loading={loadingPosts}
                  error={postsError}
                  onRetry={() => fetchUserPostsTab('liked')}
                  emptyTitle="No liked posts"
                  emptyDesc={`Posts liked by ${profile.name} will appear here.`}
                />
              </TabsContent>
            </Tabs>
          </>
        ) : null}
      </main>
    </div>
  );
}
