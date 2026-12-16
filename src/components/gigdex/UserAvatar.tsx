import { useState } from "react";

export function getInitials(name?: string) {
  const parts = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "GD";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

type UserAvatarProps = {
  src?: string;
  name?: string;
  className?: string;
};

export function UserAvatar({ src, name, className = "" }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(src && src.trim() && !failed);

  if (hasImage) {
    return (
      <img
        src={src}
        alt=""
        className={className}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className={`user-avatar-fallback ${className}`.trim()} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
