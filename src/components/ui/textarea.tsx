'use client';

import * as React from 'react';
import { cn } from '../../lib/utils';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'w-full p-4 rounded-2xl bg-[#0B0D13] border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#7C3AED] resize-none transition-colors disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';
