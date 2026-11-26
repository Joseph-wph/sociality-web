'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { TopNavbar } from '../sociality/NavigationChrome';
import { UserAvatar } from '../sociality/UserAvatar';
import { useSociality } from '../SocialityProvider';
import { apiRequest, USER_STORAGE_KEY } from '../../lib/api';
import { editProfileSchema } from '../../lib/schemas';
import { UserProfile } from '../../types/api';

export function EditProfilePage() {
  const {
    currentUser,
    setCurrentUser,
    upsertUsers,
    navigate,
    showToast,
    token,
    requireAuth,
  } = useSociality();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    username: currentUser?.username || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    bio: currentUser?.bio || '',
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    currentUser?.avatarUrl || null
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!token) requireAuth('edit-profile');
  }, [token, requireAuth]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Avatar image max size is 5MB', 'error');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = editProfileSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('username', form.username.trim());
      formData.append('phone', form.phone.trim());
      formData.append('bio', form.bio.trim());
      if (avatarFile) formData.append('avatar', avatarFile);

      const res = await apiRequest<{ user?: UserProfile } & UserProfile>('/api/me', {
        method: 'PATCH',
        body: formData,
      });

      const updatedUser = res?.data?.user || res?.data || {};
      setCurrentUser((prev) => {
        const merged = {
          ...(prev || {}),
          ...updatedUser,
          name: updatedUser.name || form.name.trim(),
          username: updatedUser.username || form.username.trim(),
          phone: updatedUser.phone ?? form.phone.trim(),
          bio: updatedUser.bio ?? form.bio.trim(),
        } as UserProfile;
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
        if (merged.username) upsertUsers([merged]);
        return merged;
      });

      showToast('Profile Success Update', 'success');
      navigate('me');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-28">
      <TopNavbar title="Edit Profile" showBack onBack={() => navigate('me')} />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 animate-slideUp">
        <div className="hidden md:flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate('me')}
            className="p-2 -ml-2 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-white">Edit Profile</h1>
        </div>

        <form onSubmit={handleSave} className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="flex flex-col items-center gap-3 shrink-0">
            <UserAvatar src={avatarPreview} name={form.name || currentUser?.name} size="xl" />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => fileInputRef.current?.click()}
            >
              Change Photo
            </Button>
          </div>

          <div className="w-full flex-1 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Name</label>
              <Input
                value={form.name}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  setErrors((p) => ({ ...p, name: '' }));
                }}
                className={errors.name ? 'border-rose-500' : ''}
              />
              {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Username</label>
              <Input
                value={form.username}
                onChange={(e) => {
                  setForm((p) => ({ ...p, username: e.target.value }));
                  setErrors((p) => ({ ...p, username: '' }));
                }}
                className={errors.username ? 'border-rose-500' : ''}
              />
              {errors.username && (
                <p className="text-xs text-rose-500 mt-1">{errors.username}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email</label>
              <Input
                type="email"
                value={form.email}
                disabled
                className="bg-[#090B10] border-zinc-900 text-zinc-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Number Phone
              </label>
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  setForm((p) => ({ ...p, phone: e.target.value }));
                  setErrors((p) => ({ ...p, phone: '' }));
                }}
                className={errors.phone ? 'border-rose-500' : ''}
              />
              {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Bio</label>
              <Textarea
                rows={3}
                value={form.bio}
                onChange={(e) => {
                  setForm((p) => ({ ...p, bio: e.target.value }));
                  setErrors((p) => ({ ...p, bio: '' }));
                }}
                placeholder="Create your bio"
                className={errors.bio ? 'border-rose-500' : ''}
              />
              {errors.bio && <p className="text-xs text-rose-500 mt-1">{errors.bio}</p>}
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" size="md" loading={submitting} className="w-full">
                Save Changes
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
