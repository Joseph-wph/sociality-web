'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'group relative inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-300 ease-out active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-[#6936f2] text-[#f6f9fe] hover:bg-[#7f51f9] border border-[#8b5cf6]/40',
        outline:
          'bg-white/[0.03] text-[#f6f9fe] border border-zinc-800 hover:border-zinc-600 hover:bg-white/[0.08] hover:backdrop-blur-md',
        navAuth:
          'bg-white/[0.03] text-[#f6f9fe] border border-zinc-800 hover:bg-[#6936f2] hover:border-[#8b5cf6]/50',
        ghost:
          'bg-transparent text-zinc-300 hover:text-[#f6f9fe] hover:bg-white/[0.07] hover:backdrop-blur-md',
        danger:
          'bg-[#d9206e]/15 text-[#d9206e] border border-[#d9206e]/30 hover:bg-[#d9206e]/25 hover:backdrop-blur-md',
      },
      size: {
        xs: 'px-3.5 py-1.5 text-xs',
        sm: 'px-5 py-2 text-xs sm:text-sm',
        md: 'px-6 py-3 text-sm',
        lg: 'px-8 py-3.5 text-sm sm:text-base',
        icon: 'w-10 h-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    const hasPurpleHalo = variant === 'primary' || variant === 'navAuth';

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {hasPurpleHalo ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-0.5 rounded-full bg-gradient-to-r from-[#6936f2]/85 via-[#7f51f9]/85 to-[#8b5cf6]/85 opacity-0 blur-md transition-all duration-300 ease-out group-hover:opacity-75"
          />
        ) : (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px rounded-full bg-white/10 opacity-0 blur-sm transition-opacity duration-300 ease-out group-hover:opacity-80"
          />
        )}
        {loading && (
          <Loader2 className="relative z-10 w-4 h-4 animate-spin shrink-0" />
        )}
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </button>
    );
  }
);
Button.displayName = 'Button';
