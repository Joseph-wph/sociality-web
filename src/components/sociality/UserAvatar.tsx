'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '../../lib/utils';

interface UserAvatarProps {
  src?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function UserAvatar({ src, name, size = 'md', className }: UserAvatarProps) {
  const sizeMap: Record<string, string> = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 md:w-20 md:h-20 text-xl',
    xl: 'w-24 h-24 text-2xl',
  };

  const initials = (name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Avatar className={cn(sizeMap[size] || sizeMap.md, className)}>
      {src ? <AvatarImage src={src} alt={name || 'User avatar'} /> : null}
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
}
