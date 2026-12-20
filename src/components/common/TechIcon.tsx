import { BookOpen, Code2, Database, Globe, Server } from 'lucide-react';

interface TechIconProps {
  tag: string;
  size?: number;
  className?: string;
}

export function TechIcon({ tag, size = 13, className = '' }: TechIconProps) {
  const key = tag.trim().toLowerCase();

  if (key === 'fastapi') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="-2 -2 28 28"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 0C5.375 0 0 5.375 0 12c0 6.627 5.375 12 12 12 6.626 0 12-5.373 12-12 0-6.625-5.373-12-12-12zm-.624 21.62v-7.528H7.19L13.203 2.38v7.528h4.029L11.376 21.62z"
        />
      </svg>
    );
  }

  if (key === 'react' || key === 'react native') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="2.1" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="10" ry="3.9" stroke="currentColor" strokeWidth="1.6" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="3.9"
          stroke="currentColor"
          strokeWidth="1.6"
          transform="rotate(60 12 12)"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="3.9"
          stroke="currentColor"
          strokeWidth="1.6"
          transform="rotate(120 12 12)"
        />
      </svg>
    );
  }

  if (key === 'expo' || key === 'react native (expo)') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 3.2c-.86 0-1.52.52-2.06 1.48L1.64 19.35c-.52.93-.14 1.98.66 2.32.78.33 1.72-.04 2.3-.94l6.28-10.37c.35-.58.74-.88 1.12-.88s.77.3 1.12.88l6.28 10.37c.58.9 1.52 1.27 2.3.94.8-.34 1.18-1.39.66-2.32L14.06 4.68C13.52 3.72 12.86 3.2 12 3.2z" />
      </svg>
    );
  }

  if (key === 'supabase') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path
          opacity="0.68"
          d="M11.6 2.2c.6-.8 1.9-.3 1.9.7v8.6H4.1c-1 0-1.6-1.2-.9-2l8.4-7.3z"
        />
        <path d="M12.4 21.8c-.6.8-1.9.3-1.9-.7v-8.6h9.4c1 0 1.6 1.2.9 2l-8.4 7.3z" />
      </svg>
    );
  }

  if (key === 'python') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8l.01 1.9h3.9v.6H6.5S3 5.9 3 10.1c0 4.1 3 4 3 4h1.8v-1.9s-.1-3 3-3h5.1s2.9.05 2.9-2.8V4.8S19.2 2 11.9 2zm-1.6 1.6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"
        />
        <path
          opacity="0.7"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8l-.01-1.9h-3.9v-.6h5.5s3.5.4 3.5-3.8c0-4.1-3-4-3-4h-1.8v1.9s.1 3-3 3H7.1s-2.9-.05-2.9 2.8v1.6S4.8 22 12.1 22zm1.6-1.6a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"
        />
      </svg>
    );
  }

  if (key === 'postgresql' || key === 'postgres' || key === 'sqlite') {
    return <Database size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
  }

  if (key === 'mozilla readability' || key === 'readability') {
    return <BookOpen size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
  }

  if (key === 'full-stack web' || key === 'web') {
    return <Globe size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
  }

  if (key === 'self-hosted') {
    return <Server size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
  }

  return <Code2 size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
}
