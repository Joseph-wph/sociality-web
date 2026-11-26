'use client';

import React, { useState, useEffect } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { SocialityLogo } from '../sociality/BrandIcons';
import { useSociality } from '../SocialityProvider';
import { apiRequest } from '../../lib/api';
import { loginSchema, registerSchema } from '../../lib/schemas';
import { UserProfile } from '../../types/api';

export function AuthPage({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const { handleAuthSuccess, navigate } = useSociality();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  useEffect(() => {
    setErrors({});
    setServerError('');
  }, [mode]);

  const handleChange = (field: string, val: string) => {
    setForm((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = mode === 'register' ? registerSchema : loginSchema;
    const parsed = schema.safeParse(form);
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
    setServerError('');

    try {
      if (mode === 'register') {
        const res = await apiRequest<{ token: string; user: UserProfile }>(
          '/api/auth/register',
          {
            method: 'POST',
            body: JSON.stringify({
              name: form.name.trim(),
              username: form.username.trim(),
              email: form.email.trim(),
              phone: form.phone.trim(),
              password: form.password,
            }),
          }
        );
        handleAuthSuccess(res.data, `Welcome to Sociality, ${res.data.user.name}!`);
      } else {
        const res = await apiRequest<{ token: string; user: UserProfile }>(
          '/api/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({
              email: form.email.trim(),
              password: form.password,
            }),
          }
        );
        handleAuthSuccess(res.data, `Welcome back, ${res.data.user.name}!`);
      }
    } catch (err: any) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#f6f9fe] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55vh] bg-gradient-to-t from-[#6936f2] via-[#341684]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[125vw] h-[380px] rounded-full bg-[#7f51f9]/45 blur-[115px]"
      />

      <div className="w-full max-w-[420px] z-10 animate-slideUp">
        <div className="p-7 sm:p-9 rounded-2xl bg-[#07080D]/90 backdrop-blur-xl border border-white/[0.08] shadow-[0_24px_70px_rgba(0,0,0,0.88)]">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="flex items-center justify-center gap-2.5 mb-3.5">
              <SocialityLogo size={26} />
              <span className="text-xl font-bold tracking-tight text-[#f6f9fe]">Sociality</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f6f9fe]">
              {mode === 'login' ? 'Welcome Back!' : 'Register'}
            </h1>
          </div>

          {serverError && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#d9206e]/10 border border-[#d9206e]/35 text-xs sm:text-sm text-[#d9206e] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#f6f9fe] mb-1.5">Name</label>
                  <Input
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Enter your name"
                    className={errors.name ? 'border-[#d9206e]' : ''}
                  />
                  {errors.name && <p className="text-xs text-[#d9206e] mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#f6f9fe] mb-1.5">Username</label>
                  <Input
                    value={form.username}
                    onChange={(e) => handleChange('username', e.target.value)}
                    placeholder="Enter your username"
                    className={errors.username ? 'border-[#d9206e]' : ''}
                  />
                  {errors.username && (
                    <p className="text-xs text-[#d9206e] mt-1">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#f6f9fe] mb-1.5">
                    Number Phone
                  </label>
                  <Input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="Enter your number phone"
                    className={errors.phone ? 'border-[#d9206e]' : ''}
                  />
                  {errors.phone && <p className="text-xs text-[#d9206e] mt-1">{errors.phone}</p>}
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#f6f9fe] mb-1.5">Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="Enter your email"
                className={errors.email ? 'border-[#d9206e]' : ''}
              />
              {errors.email && <p className="text-xs text-[#d9206e] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#f6f9fe] mb-1.5">Password</label>
              <div className="relative">
                <Input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Enter your password"
                  className={`pr-11 ${errors.password ? 'border-[#d9206e]' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#d9206e] mt-1">{errors.password}</p>}
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#f6f9fe] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    placeholder="Enter your confirm password"
                    className={`pr-11 ${errors.confirmPassword ? 'border-[#d9206e]' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {showConfirmPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-[#d9206e] mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            <div className="pt-2">
              <Button type="submit" variant="primary" size="md" loading={submitting} className="w-full">
                {mode === 'login' ? 'Login' : 'Submit'}
              </Button>
            </div>
          </form>

          <p className="text-center text-xs sm:text-sm text-zinc-300 mt-5">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="text-[#7f51f9] hover:text-[#8b5cf6] font-semibold transition-colors cursor-pointer"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="text-[#7f51f9] hover:text-[#8b5cf6] font-semibold transition-colors cursor-pointer"
                >
                  Log in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
