'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { TopNavbar } from '../sociality/NavigationChrome';
import { useSociality } from '../SocialityProvider';
import { apiRequest, USER_STORAGE_KEY } from '../../lib/api';
import { PostItem } from '../../types/api';

export function CreatePostPage() {
  const {
    upsertPosts,
    setCurrentUser,
    navigate,
    showToast,
    triggerFeedRefresh,
    requireAuth,
    token,
  } = useSociality();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [errors, setErrors] = useState<{ image?: string; caption?: string }>({});
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!token) requireAuth('create-post');
  }, [token, requireAuth]);

  const handleFileSelect = (selectedFile?: File) => {
    if (!selectedFile) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(selectedFile.type)) {
      setErrors((prev) => ({ ...prev, image: 'Format must be PNG, JPG, or WEBP' }));
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Maximum image size is 5MB' }));
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleRemoveImage = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { image?: string; caption?: string } = {};
    if (!file) nextErrors.image = 'Please upload an image before sharing';
    if (!caption.trim()) nextErrors.caption = 'Please write a caption for your post';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('image', file!);
      formData.append('caption', caption.trim());

      const res = await apiRequest<PostItem>('/api/posts', {
        method: 'POST',
        body: formData,
      });

      if (res?.data) {
        upsertPosts([res.data]);
        setCurrentUser((prev) => {
          if (!prev?.counts) return prev;
          const updated = {
            ...prev,
            counts: { ...prev.counts, post: (prev.counts.post ?? 0) + 1 },
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
      }

      triggerFeedRefresh();
      showToast('Success Post', 'success');
      navigate('feed');
    } catch (err: any) {
      showToast(err.message || 'Failed to publish post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-28">
      <TopNavbar title="Add Post" showBack onBack={() => navigate('feed')} />

      <main className="max-w-[520px] mx-auto px-4 pt-6 sm:pt-10 animate-slideUp">
        <div className="hidden md:flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate('feed')}
            className="p-2 -ml-2 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-white">Add Post</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-white mb-2">Photo</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
              className="hidden"
            />

            {!previewUrl ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileSelect(e.dataTransfer.files?.[0]);
                }}
                className={`w-full py-10 px-4 rounded-2xl border border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  errors.image
                    ? 'border-rose-500 bg-rose-500/5'
                    : isDragging
                    ? 'border-[#8B5CF6] bg-[#7C3AED]/10'
                    : 'border-zinc-800 bg-[#0B0D13] hover:border-zinc-700'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 mb-3">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm text-zinc-300">
                  <span className="text-[#8B5CF6] font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-[11px] text-zinc-500 mt-1">PNG or JPG (max. 5mb)</p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#0B0D13] border border-zinc-800/90 space-y-4">
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-black">
                  <img src={previewUrl} alt="Upload preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-white border border-zinc-800 transition-colors cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    Change Image
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs font-medium text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Image
                  </button>
                </div>
              </div>
            )}

            {errors.image && <p className="text-xs text-rose-500 mt-1.5">{errors.image}</p>}
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-white mb-2">
              Caption
            </label>
            <Textarea
              rows={4}
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value);
                if (errors.caption) setErrors((prev) => ({ ...prev, caption: undefined }));
              }}
              placeholder="Create your caption"
              className={errors.caption ? 'border-rose-500' : ''}
            />
            {errors.caption && <p className="text-xs text-rose-500 mt-1.5">{errors.caption}</p>}
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="md" loading={submitting} className="w-full">
              Share
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
