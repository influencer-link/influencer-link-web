import { cn } from "@/lib/utils";
import {
  FacebookBrandIcon,
  YouTubeBrandIcon,
} from "@/components/icons/social-brand-icons";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export const Instagram = ({ size = 24, className, ...props }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("text-primary", className)}
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export const Youtube = ({ size = 24, className, ...props }: IconProps) => (
  <YouTubeBrandIcon
    className={cn("text-red-500", className)}
    style={{ width: size, height: size, ...(props.style ?? {}) }}
    {...props}
  />
);

export const Facebook = ({ size = 24, className, ...props }: IconProps) => (
  <FacebookBrandIcon
    className={cn("text-blue-600", className)}
    style={{ width: size, height: size, ...(props.style ?? {}) }}
    {...props}
  />
);

export const TikTok = ({ size = 24, className, ...props }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("text-foreground", className)}
    {...props}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

export const BrandIcons = {
  Instagram,
  Youtube,
  Facebook,
  TikTok,
};
