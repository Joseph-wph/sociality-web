'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bookmark, Send } from 'lucide-react';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { TopNavbar } from '../sociality/NavigationChrome';
import { UserAvatar } from '../sociality/UserAvatar';
import { GalleryTabIcon } from '../sociality/BrandIcons';
import { ProfilePostGrid } from '../sociality/ProfilePostGrid';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { PostItem } from '../../types/api';

export function MyProfilePage() {
  const {
    currentUser,
    token,
    requireAuth,
    navigate,
    upsertPosts,
    setUserListModal,
    showToast,
    hydrateSessionData,
  } = useSociality();

  const [activeTab, setActiveTab] = useState<'gallery' | 'saved' | 'likes'>('gallery');
  const [galleryIds, setGalleryIds] = useState<number[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [loadingTab, setLoadingTab] = useState(false);
  const [tabError, setTabError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      requireAuth('me');
      return;
    }
    hydrateSessionData();
  }, [token, requireAuth, hydrateSessionData]);

  const fetchTabPosts = useCallback(
    async (tab: 'gallery' | 'saved' | 'likes') => {
      if (!currentUser?.username) return;
      setLoadingTab(true);
      setTabError(null);

      try {
        if (tab === 'gallery') {
          const res = await apiRequest<{ posts?: PostItem[]; items?: PostItem[] }>(
            `/api/users/${encodeURIComponent(currentUser.username)}/posts?page=1&limit=30`
          );
          const list = res?.data?.posts || res?.data?.items || [];
          upsertPosts(list);
          setGalleryIds(list.map((p) => p.id));
        } else if (tab === 'saved') {
          const res = await apiRequest<{ posts?: PostItem[]; items?: PostItem[] }>(
            '/api/me/saved?page=1&limit=30'
          );
          const list = res?.data?.posts || res?.data?.items || [];
          upsertPosts(list, true);
          setSavedIds(list.map((p) => p.id));
        } else {
          const res = await apiRequest<{ posts?: PostItem[]; items?: PostItem[] }>(
            '/api/me/likes?page=1&limit=30'
          );
          const list = res?.data?.posts || res?.data?.items || [];
          upsertPosts(list);
          setLikedIds(list.map((p) => p.id));
        }
      } catch (err: any) {
        setTabError(err.message);
      } finally {
        setLoadingTab(false);
      }
    },
    [currentUser?.username, upsertPosts]
  );

  useEffect(() => {
    fetchTabPosts(activeTab);
  }, [activeTab, fetchTabPosts]);

  if (!currentUser) return null;

  const counts = currentUser.counts || {
    post: galleryIds.length,
    followers: 0,
    following: 0,
    likes: 0,
  };

  const handleShareProfile = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${window.location.origin}/#profile-${currentUser.username}`);
      }
      showToast('Profile link copied to clipboard', 'success');
    } catch {
      showToast('Profile link copied', 'success');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-28">
      <TopNavbar title={currentUser.name} showBack onBack={() => navigate('feed')} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 animate-fadeIn">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <UserAvatar src={currentUser.avatarUrl} name={currentUser.name} size="lg" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white leading-tight">
                {currentUser.name}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{currentUser.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('edit-profile')}
              className="flex-1 sm:flex-initial"
            >
              Edit Profile
            </Button>
            <button
              onClick={handleShareProfile}
              aria-label="Share profile"
              className="w-10 h-10 rounded-full bg-white/[0.03] border border-zinc-800 hover:border-zinc-600 hover:bg-white/[0.08] hover:backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {currentUser.bio && (
          <p className="text-xs sm:text-sm text-zinc-200 mt-4 leading-relaxed max-w-2xl">
            {currentUser.bio}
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
              setUserListModal({ type: 'followers', targetIdOrUsername: 'me', title: 'Followers' })
            }
            className="text-center px-2 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <p className="text-base sm:text-lg font-bold text-white">{counts.followers ?? 0}</p>
            <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Followers</p>
          </button>

          <button
            onClick={() =>
              setUserListModal({ type: 'following', targetIdOrUsername: 'me', title: 'Following' })
            }
            className="text-center px-2 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <p className="text-base sm:text-lg font-bold text-white">{counts.following ?? 0}</p>
            <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Following</p>
          </button>

          <button
            onClick={() => setActiveTab('likes')}
            className="text-center px-2 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <p className="text-base sm:text-lg font-bold text-white">{counts.likes ?? 0}</p>
            <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">Likes</p>
          </button>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as 'gallery' | 'saved' | 'likes')}
        >
          <TabsList>
            <TabsTrigger value="gallery">
              <GalleryTabIcon active={activeTab === 'gallery'} className="w-4 h-4" />
              Gallery
            </TabsTrigger>
            <TabsTrigger value="saved">
              <Bookmark className="w-4 h-4" />
              Saved
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gallery">
            <ProfilePostGrid
              postIds={galleryIds}
              loading={loadingTab}
              error={tabError}
              onRetry={() => fetchTabPosts('gallery')}
              emptyTitle="Your story starts here"
              emptyDesc="Share your first post and let the world see your moments, passions, and memories. Make this space truly yours."
              emptyAction={
                <Button variant="primary" size="md" onClick={() => navigate('create-post')}>
                  Upload My First Post
                </Button>
              }
            />
          </TabsContent>

          <TabsContent value="saved">
            <ProfilePostGrid
              postIds={savedIds}
              loading={loadingTab}
              error={tabError}
              onRetry={() => fetchTabPosts('saved')}
              emptyTitle="No saved posts yet"
              emptyDesc="Tap the bookmark icon on any post you love to save it here for later."
            />
          </TabsContent>

          <TabsContent value="likes">
            <ProfilePostGrid
              postIds={likedIds}
              loading={loadingTab}
              error={tabError}
              onRetry={() => fetchTabPosts('likes')}
              emptyTitle="No liked posts yet"
              emptyDesc="Posts you heart across Sociality will appear in this collection."
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
