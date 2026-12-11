"use client";

import { Link2 } from "lucide-react";

type IconProps = {
  className?: string;
  title?: string;
};

export function YouTubeBrandIcon({ className, title = "YouTube" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-label={title}
      role="img"
      fill="currentColor"
    >
      {/* Rounded rectangle (YouTube container) */}
      <path d="M23 12c0-2.5-.2-4.2-.6-5.3-.3-.9-1-1.6-1.9-1.9C19.4 4.2 12 4.2 12 4.2s-7.4 0-8.5.6c-.9.3-1.6 1-1.9 1.9C1.2 7.8 1 9.5 1 12s.2 4.2.6 5.3c.3.9 1 1.6 1.9 1.9 1.1.6 8.5.6 8.5.6s7.4 0 8.5-.6c.9-.3 1.6-1 1.9-1.9.4-1.1.6-2.8.6-5.3z" />

      {/* Play button */}
      <path d="M10 15.5V8.5L16 12l-6 3.5z" fill="white" />
    </svg>
  );
}

export function FacebookBrandIcon({
  className,
  title = "Facebook",
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-label={title}
      role="img"
      fill="currentColor"
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2V11H8v3h2.3v8h3.2z" />
    </svg>
  );
}

export function SocialPlatformIcon({
  platform,
  className,
}: {
  platform: string;
  className?: string;
}) {
  if (platform === "YOUTUBE") return <YouTubeBrandIcon className={className} />;
  if (platform === "META") return <FacebookBrandIcon className={className} />;
  return <Link2 className={className} />;
}
