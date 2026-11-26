'use client';

import * as React from 'react';
import { cn } from '../../lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'w-full h-11 px-4 rounded-xl bg-[#0D1017] border border-zinc-800/90 text-sm text-[#f6f9fe] placeholder:text-zinc-500 focus:outline-none focus:border-[#7f51f9] transition-colors disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
