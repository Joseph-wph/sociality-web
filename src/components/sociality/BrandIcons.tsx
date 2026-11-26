'use client';

import React from 'react';

export function SocialityLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <g stroke="white" strokeWidth="2.3" strokeLinecap="round">
        <line x1="16" y1="2.5" x2="16" y2="10" />
        <line x1="16" y1="22" x2="16" y2="29.5" />
        <line x1="2.5" y1="16" x2="10" y2="16" />
        <line x1="22" y1="16" x2="29.5" y2="16" />
        <line x1="6.45" y1="6.45" x2="11.75" y2="11.75" />
        <line x1="20.25" y1="20.25" x2="25.55" y2="25.55" />
        <line x1="25.55" y1="6.45" x2="20.25" y2="11.75" />
        <line x1="11.75" y1="20.25" x2="6.45" y2="25.55" />
        <line x1="10.8" y1="3.5" x2="13.7" y2="10.5" />
        <line x1="18.3" y1="21.5" x2="21.2" y2="28.5" />
        <line x1="28.5" y1="10.8" x2="21.5" y2="13.7" />
        <line x1="10.5" y1="18.3" x2="3.5" y2="21.2" />
        <line x1="21.2" y1="3.5" x2="18.3" y2="10.5" />
        <line x1="13.7" y1="21.5" x2="10.8" y2="28.5" />
        <line x1="28.5" y1="21.2" x2="21.5" y2="18.3" />
        <line x1="10.5" y1="13.7" x2="3.5" y2="10.8" />
      </g>
    </svg>
  );
}

export function GalleryTabIcon({
  active = false,
  className = 'w-4 h-4',
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect
        x="2.5"
        y="2.5"
        width="6"
        height="6"
        rx="1.5"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="11.5"
        y="2.5"
        width="6"
        height="6"
        rx="1.5"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="2.5"
        y="11.5"
        width="6"
        height="6"
        rx="1.5"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M11.5 13C11.5 12.1716 12.1716 11.5 13 11.5H16C16.8284 11.5 17.5 12.1716 17.5 13V16C17.5 16.8284 16.8284 17.5 16 17.5H13.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
