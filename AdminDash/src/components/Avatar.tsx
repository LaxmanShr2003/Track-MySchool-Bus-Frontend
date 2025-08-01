import React from "react";

type AvatarSize = "sm" | "md" | "lg";

interface AvatarProps {
  src: string;
  alt?: string;
  size?: AvatarSize;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: "w-6 h-6",
  md: "w-10 h-10",
  lg: "w-16 h-16",
};

const Avatar: React.FC<AvatarProps> = ({ src, alt = "Avatar", size = "md", className = "" }) => (
  <img
    src={src}
    alt={alt}
    className={`rounded-full border-2 border-blue-400 object-cover ${sizeClasses[size]} ${className}`}
  />
);

export default Avatar; 