'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {
  apiRequest,
  SAVED_IDS_CACHE_KEY,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../lib/api';
import { PostItem, UserProfile } from '../types/api';

export interface RouteState {
  page:
    | 'login'
    | 'register'
    | 'feed'
    | 'create-post'
    | 'me'
    | 'edit-profile'
    | 'profile'
    | 'search';
  params: Record<string, any>;
  returnTo: { page: RouteState['page']; params: Record<string, any> } | null;
}

export interface UserListModalState {
  type: 'likes' | 'followers' | 'following';
  targetIdOrUsername: string | number;
  title: string;
}

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface SocialityContextValue {
  token: string | null;
  currentUser: UserProfile | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  route: RouteState;
  navigate: (
    page: RouteState['page'],
    params?: Record<string, any>,
    options?: { returnTo?: RouteState['returnTo'] }
  ) => void;
  requireAuth: (intendedPage?: RouteState['page'], intendedParams?: Record<string, any>) => boolean;
  handleAuthSuccess: (authData: { token: string; user: UserProfile }, welcomeMessage: string) => void;
  logout: () => void;
  hydrateSessionData: () => Promise<void>;
  postsById: Record<number, PostItem>;
  upsertPosts: (postsArray: PostItem[], markAsSaved?: boolean) => void;
  usersByUsername: Record<string, UserProfile>;
  upsertUsers: (usersArray: UserProfile[]) => void;
  savedPostIds: Set<number>;
  toggleLike: (postId: number) => Promise<void>;
  toggleSave: (postId: number) => Promise<void>;
  toggleFollow: (username: string) => Promise<void>;
  deletePost: (postId: number) => Promise<boolean>;
  adjustCommentCount: (postId: number, delta: number) => void;
  activePostModalId: number | null;
  setActivePostModalId: React.Dispatch<React.SetStateAction<number | null>>;
  userListModal: UserListModalState | null;
  setUserListModal: React.Dispatch<React.SetStateAction<UserListModalState | null>>;
  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error') => void;
  dismissToast: (id: string) => void;
  feedVersion: number;
  triggerFeedRefresh: () => void;
}

const SocialityContext = createContext<SocialityContextValue | null>(null);

export function SocialityProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null
  );

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [route, setRoute] = useState<RouteState>({
    page: 'feed',
    params: {},
    returnTo: null,
  });

  const [postsById, setPostsById] = useState<Record<number, PostItem>>({});
  const [usersByUsername, setUsersByUsername] = useState<Record<string, UserProfile>>({});
  const [savedPostIds, setSavedPostIds] = useState<Set<number>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(SAVED_IDS_CACHE_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  const pendingLikesRef = useRef<Set<number>>(new Set());
  const pendingSavesRef = useRef<Set<number>>(new Set());
  const pendingFollowsRef = useRef<Set<string>>(new Set());

  const [activePostModalId, setActivePostModalId] = useState<number | null>(null);
  const [userListModal, setUserListModal] = useState<UserListModalState | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [feedVersion, setFeedVersion] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_IDS_CACHE_KEY, JSON.stringify(Array.from(savedPostIds)));
    } catch {
      // Ignore storage quota error
    }
  }, [savedPostIds]);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback(
    (
      page: RouteState['page'],
      params: Record<string, any> = {},
      options: { returnTo?: RouteState['returnTo'] } = {}
    ) => {
      setActivePostModalId(null);
      setUserListModal(null);
      setRoute((prev) => ({
        page,
        params,
        returnTo: options.returnTo !== undefined ? options.returnTo : prev.returnTo,
      }));
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const requireAuth = useCallback(
    (intendedPage: RouteState['page'] = 'feed', intendedParams: Record<string, any> = {}) => {
      if (token) return true;
      showToast('Please sign in to continue', 'error');
      navigate('login', {}, { returnTo: { page: intendedPage, params: intendedParams } });
      return false;
    },
    [token, navigate, showToast]
  );

  const savedPostIdsRef = useRef(savedPostIds);
  useEffect(() => {
    savedPostIdsRef.current = savedPostIds;
  }, [savedPostIds]);

  const upsertPosts = useCallback((postsArray: PostItem[], markAsSaved = false) => {
    if (!Array.isArray(postsArray) || postsArray.length === 0) return;

    setPostsById((prev) => {
      const next = { ...prev };
      for (const rawPost of postsArray) {
        if (!rawPost || rawPost.id === undefined) continue;
        const existing = next[rawPost.id] || ({} as PostItem);
        const resolvedSaved =
          markAsSaved ||
          Boolean(rawPost.savedByMe) ||
          Boolean(rawPost.isSaved) ||
          savedPostIdsRef.current.has(rawPost.id) ||
          Boolean(existing.savedByMe);

        next[rawPost.id] = {
          ...existing,
          ...rawPost,
          likeCount:
            typeof rawPost.likeCount === 'number' ? rawPost.likeCount : existing.likeCount ?? 0,
          commentCount:
            typeof rawPost.commentCount === 'number'
              ? rawPost.commentCount
              : existing.commentCount ?? 0,
          likedByMe:
            typeof rawPost.likedByMe === 'boolean'
              ? rawPost.likedByMe
              : existing.likedByMe ?? false,
          savedByMe: resolvedSaved,
        };
      }
      return next;
    });

    if (markAsSaved) {
      setSavedPostIds((prev) => {
        let changed = false;
        const next = new Set(prev);
        postsArray.forEach((p) => {
          if (p?.id && !next.has(p.id)) {
            next.add(p.id);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }
  }, []);

  const upsertUsers = useCallback((usersArray: UserProfile[]) => {
    if (!Array.isArray(usersArray) || usersArray.length === 0) return;
    setUsersByUsername((prev) => {
      const next = { ...prev };
      for (const u of usersArray) {
        if (!u || !u.username) continue;
        const existing = next[u.username] || ({} as UserProfile);
        const isFollowing =
          typeof u.isFollowing === 'boolean'
            ? u.isFollowing
            : typeof u.isFollowedByMe === 'boolean'
            ? u.isFollowedByMe
            : existing.isFollowing ?? false;

        next[u.username] = {
          ...existing,
          ...u,
          isFollowing,
          isFollowedByMe: isFollowing,
        };
      }
      return next;
    });
  }, []);

  const hydrateSessionData = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_STORAGE_KEY)) return;
    try {
      const [meRes, savedRes, followingRes, followersRes] = await Promise.allSettled([
        apiRequest<{ user?: UserProfile } & UserProfile>('/api/me'),
        apiRequest<{ posts?: PostItem[] }>('/api/me/saved?page=1&limit=50'),
        apiRequest<{ pagination?: { total?: number }; users?: UserProfile[] }>(
          '/api/me/following?page=1&limit=1'
        ),
        apiRequest<{ pagination?: { total?: number }; users?: UserProfile[] }>(
          '/api/me/followers?page=1&limit=1'
        ),
      ]);

      if (meRes.status === 'fulfilled' && meRes.value?.data) {
        const rawData = meRes.value.data;
        const profile = (rawData.user || rawData) as UserProfile;
        const followingTotal =
          followingRes.status === 'fulfilled'
            ? followingRes.value?.data?.pagination?.total ??
              followingRes.value?.data?.users?.length
            : undefined;
        const followersTotal =
          followersRes.status === 'fulfilled'
            ? followersRes.value?.data?.pagination?.total ??
              followersRes.value?.data?.users?.length
            : undefined;

        setCurrentUser((prev) => {
          const prevCounts = prev?.counts || { post: 0, followers: 0, following: 0, likes: 0 };
          const serverCounts = profile.counts || ({} as any);
          const merged: UserProfile = {
            ...(prev || ({} as UserProfile)),
            ...profile,
            counts: {
              post: serverCounts.post ?? prevCounts.post ?? 0,
              followers:
                typeof followersTotal === 'number'
                  ? followersTotal
                  : serverCounts.followers ?? prevCounts.followers ?? 0,
              following:
                typeof followingTotal === 'number'
                  ? followingTotal
                  : serverCounts.following ?? prevCounts.following ?? 0,
              likes: serverCounts.likes ?? prevCounts.likes ?? 0,
            },
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
        if (profile.username) upsertUsers([profile]);
      } else if (meRes.status === 'rejected' && (meRes.reason as any)?.status === 401) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        setToken(null);
        setCurrentUser(null);
        setRoute({ page: 'login', params: {}, returnTo: null });
      }

      if (savedRes.status === 'fulfilled' && savedRes.value?.data?.posts) {
        const posts = savedRes.value.data.posts;
        setSavedPostIds(new Set(posts.map((p) => p.id)));
        upsertPosts(posts, true);
      }
    } catch {
      // Silent background sync
    }
  }, [upsertPosts, upsertUsers]);

  useEffect(() => {
    if (token) hydrateSessionData();
  }, [token, hydrateSessionData]);

  const handleAuthSuccess = useCallback(
    (authData: { token: string; user: UserProfile }, welcomeMessage: string) => {
      const { token: newToken, user } = authData;
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      setToken(newToken);
      setCurrentUser(user);
      if (user?.username) upsertUsers([user]);
      showToast(welcomeMessage, 'success');

      setRoute((prev) => {
        if (prev.returnTo && prev.returnTo.page) {
          return {
            page: prev.returnTo.page,
            params: prev.returnTo.params || {},
            returnTo: null,
          };
        }
        return { page: 'feed', params: {}, returnTo: null };
      });
    },
    [showToast, upsertUsers]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(SAVED_IDS_CACHE_KEY);
    setToken(null);
    setCurrentUser(null);
    setPostsById({});
    setUsersByUsername({});
    setSavedPostIds(new Set());
    setActivePostModalId(null);
    setUserListModal(null);
    showToast('Signed out successfully', 'success');
    setRoute({ page: 'feed', params: {}, returnTo: null });
  }, [showToast]);

  const toggleLike = useCallback(
    async (postId: number) => {
      if (!requireAuth(route.page, route.params)) return;
      if (pendingLikesRef.current.has(postId)) return;

      const currentPost = postsById[postId];
      if (!currentPost) return;

      const prevLiked = Boolean(currentPost.likedByMe);
      const prevCount = currentPost.likeCount ?? 0;
      const nextLiked = !prevLiked;
      const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

      pendingLikesRef.current.add(postId);
      setPostsById((prev) => ({
        ...prev,
        [postId]: { ...prev[postId], likedByMe: nextLiked, likeCount: nextCount },
      }));

      try {
        const res = await apiRequest<{ likeCount?: number; likedByMe?: boolean }>(
          `/api/posts/${postId}/like`,
          { method: nextLiked ? 'POST' : 'DELETE' }
        );
        if (res?.data && typeof res.data.likeCount === 'number') {
          setPostsById((prev) => ({
            ...prev,
            [postId]: {
              ...prev[postId],
              likedByMe:
                typeof res.data?.likedByMe === 'boolean' ? res.data.likedByMe : nextLiked,
              likeCount: res.data.likeCount!,
            },
          }));
        }
      } catch (err: any) {
        setPostsById((prev) => ({
          ...prev,
          [postId]: { ...prev[postId], likedByMe: prevLiked, likeCount: prevCount },
        }));
        showToast(err.message || 'Failed to update like', 'error');
      } finally {
        pendingLikesRef.current.delete(postId);
      }
    },
    [postsById, requireAuth, route, showToast]
  );

  const toggleSave = useCallback(
    async (postId: number) => {
      if (!requireAuth(route.page, route.params)) return;
      if (pendingSavesRef.current.has(postId)) return;

      const currentPost = postsById[postId];
      const prevSaved = Boolean(currentPost?.savedByMe || savedPostIds.has(postId));
      const nextSaved = !prevSaved;

      pendingSavesRef.current.add(postId);
      setSavedPostIds((prev) => {
        const next = new Set(prev);
        if (nextSaved) next.add(postId);
        else next.delete(postId);
        return next;
      });
      if (currentPost) {
        setPostsById((prev) => ({
          ...prev,
          [postId]: { ...prev[postId], savedByMe: nextSaved },
        }));
      }

      try {
        await apiRequest(`/api/posts/${postId}/save`, {
          method: nextSaved ? 'POST' : 'DELETE',
        });
        showToast(
          nextSaved ? 'Post saved to your collection' : 'Removed from saved',
          'success'
        );
      } catch (err: any) {
        setSavedPostIds((prev) => {
          const next = new Set(prev);
          if (prevSaved) next.add(postId);
          else next.delete(postId);
          return next;
        });
        if (currentPost) {
          setPostsById((prev) => ({
            ...prev,
            [postId]: { ...prev[postId], savedByMe: prevSaved },
          }));
        }
        showToast(err.message || 'Failed to save post', 'error');
      } finally {
        pendingSavesRef.current.delete(postId);
      }
    },
    [postsById, requireAuth, route, savedPostIds, showToast]
  );

  const toggleFollow = useCallback(
    async (username: string) => {
      if (!username || !requireAuth(route.page, route.params)) return;
      if (currentUser?.username === username) return;
      if (pendingFollowsRef.current.has(username)) return;

      const targetUser = usersByUsername[username] || ({ username } as UserProfile);
      const prevFollowing = Boolean(targetUser.isFollowing || targetUser.isFollowedByMe);
      const nextFollowing = !prevFollowing;
      const prevFollowersCount = targetUser.counts?.followers ?? 0;
      const nextFollowersCount = Math.max(0, prevFollowersCount + (nextFollowing ? 1 : -1));

      pendingFollowsRef.current.add(username);
      setUsersByUsername((prev) => ({
        ...prev,
        [username]: {
          ...targetUser,
          isFollowing: nextFollowing,
          isFollowedByMe: nextFollowing,
          counts: targetUser.counts
            ? { ...targetUser.counts, followers: nextFollowersCount }
            : undefined,
        },
      }));

      setCurrentUser((prev) => {
        if (!prev) return prev;
        const prevCounts = prev.counts || { post: 0, followers: 0, following: 0, likes: 0 };
        const updated = {
          ...prev,
          counts: {
            ...prevCounts,
            following: Math.max(0, (prevCounts.following ?? 0) + (nextFollowing ? 1 : -1)),
          },
        };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });

      try {
        await apiRequest(`/api/follow/${encodeURIComponent(username)}`, {
          method: nextFollowing ? 'POST' : 'DELETE',
        });
        setFeedVersion((v) => v + 1);
        hydrateSessionData();
      } catch (err: any) {
        setUsersByUsername((prev) => ({
          ...prev,
          [username]: {
            ...targetUser,
            isFollowing: prevFollowing,
            isFollowedByMe: prevFollowing,
            counts: targetUser.counts
              ? { ...targetUser.counts, followers: prevFollowersCount }
              : undefined,
          },
        }));
        setCurrentUser((prev) => {
          if (!prev?.counts) return prev;
          const reverted = {
            ...prev,
            counts: {
              ...prev.counts,
              following: Math.max(0, (prev.counts.following ?? 0) + (prevFollowing ? 1 : -1)),
            },
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(reverted));
          return reverted;
        });
        showToast(err.message || 'Failed to update follow status', 'error');
      } finally {
        pendingFollowsRef.current.delete(username);
      }
    },
    [currentUser, hydrateSessionData, requireAuth, route, showToast, usersByUsername]
  );

  const deletePost = useCallback(
    async (postId: number) => {
      if (!token) return false;
      try {
        await apiRequest(`/api/posts/${postId}`, { method: 'DELETE' });
        setPostsById((prev) => {
          const next = { ...prev };
          delete next[postId];
          return next;
        });
        setSavedPostIds((prev) => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
        setCurrentUser((prev) => {
          if (!prev?.counts) return prev;
          const updated = {
            ...prev,
            counts: { ...prev.counts, post: Math.max(0, (prev.counts.post ?? 1) - 1) },
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
        if (activePostModalId === postId) setActivePostModalId(null);
        setFeedVersion((v) => v + 1);
        showToast('Post deleted', 'success');
        return true;
      } catch (err: any) {
        showToast(err.message || 'Failed to delete post', 'error');
        return false;
      }
    },
    [activePostModalId, showToast, token]
  );

  const adjustCommentCount = useCallback((postId: number, delta: number) => {
    setPostsById((prev) => {
      const post = prev[postId];
      if (!post) return prev;
      return {
        ...prev,
        [postId]: { ...post, commentCount: Math.max(0, (post.commentCount ?? 0) + delta) },
      };
    });
  }, []);

  const value = useMemo(
    () => ({
      token,
      currentUser,
      setCurrentUser,
      route,
      navigate,
      requireAuth,
      handleAuthSuccess,
      logout,
      hydrateSessionData,
      postsById,
      upsertPosts,
      usersByUsername,
      upsertUsers,
      savedPostIds,
      toggleLike,
      toggleSave,
      toggleFollow,
      deletePost,
      adjustCommentCount,
      activePostModalId,
      setActivePostModalId,
      userListModal,
      setUserListModal,
      toasts,
      showToast,
      dismissToast,
      feedVersion,
      triggerFeedRefresh: () => setFeedVersion((v) => v + 1),
    }),
    [
      token,
      currentUser,
      route,
      navigate,
      requireAuth,
      handleAuthSuccess,
      logout,
      hydrateSessionData,
      postsById,
      upsertPosts,
      usersByUsername,
      upsertUsers,
      savedPostIds,
      toggleLike,
      toggleSave,
      toggleFollow,
      deletePost,
      adjustCommentCount,
      activePostModalId,
      userListModal,
      toasts,
      showToast,
      dismissToast,
      feedVersion,
    ]
  );

  return <SocialityContext.Provider value={value}>{children}</SocialityContext.Provider>;
}

export function useSociality() {
  const ctx = useContext(SocialityContext);
  if (!ctx) throw new Error('useSociality must be used within SocialityProvider');
  return ctx;
}
