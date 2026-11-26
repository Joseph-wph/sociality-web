'use client';

import React from 'react';
import { SocialityProvider, useSociality } from './SocialityProvider';
import { ToastContainer } from './sociality/FeedbackStates';
import { FloatingBottomDock } from './sociality/NavigationChrome';
import { PostDetailCommentModal } from './sociality/PostDetailCommentModal';
import { UserListModal } from './sociality/UserListModal';
import { AuthPage } from './views/AuthPage';
import { FeedPage } from './views/FeedPage';
import { CreatePostPage } from './views/CreatePostPage';
import { MyProfilePage } from './views/MyProfilePage';
import { EditProfilePage } from './views/EditProfilePage';
import { PublicProfilePage } from './views/PublicProfilePage';
import { SearchUsersPage } from './views/SearchUsersPage';

function SocialityRouter() {
  const { route } = useSociality();

  const renderCurrentView = () => {
    switch (route.page) {
      case 'login':
        return <AuthPage mode="login" />;
      case 'register':
        return <AuthPage mode="register" />;
      case 'feed':
        return <FeedPage />;
      case 'create-post':
        return <CreatePostPage />;
      case 'me':
        return <MyProfilePage />;
      case 'edit-profile':
        return <EditProfilePage />;
      case 'profile':
        return <PublicProfilePage username={route.params?.username} />;
      case 'search':
        return <SearchUsersPage initialQuery={route.params?.q || ''} />;
      default:
        return <FeedPage />;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#7C3AED] selection:text-white">
      <ToastContainer />
      {renderCurrentView()}
      <FloatingBottomDock />
      <PostDetailCommentModal />
      <UserListModal />
    </div>
  );
}

export default function App() {
  return (
    <SocialityProvider>
      <SocialityRouter />
    </SocialityProvider>
  );
}
