// Image placeholder utility
export const IMAGE_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial, sans-serif' font-size='16' fill='%239ca3af' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";

export const AVATAR_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23e5e7eb'/%3E%3Ccircle cx='50' cy='35' r='12' fill='%239ca3af'/%3E%3Cpath d='M50 50c-8 0-15 4-18 10h36c-3-6-10-10-18-10z' fill='%239ca3af'/%3E%3C/svg%3E";

/**
 * Get a placeholder image URL if the provided URL is null or empty
 */
export const getSafeImageUrl = (url: string | null | undefined): string => {
  if (!url || url.trim() === '') {
    return IMAGE_PLACEHOLDER;
  }
  return url;
};

/**
 * Get a placeholder avatar URL if the provided URL is null or empty
 */
export const getSafeAvatarUrl = (url: string | null | undefined): string => {
  if (!url || url.trim() === '') {
    return AVATAR_PLACEHOLDER;
  }
  return url;
};

/**
 * Handle image error by setting a placeholder
 */
export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.target as HTMLImageElement;
  target.src = IMAGE_PLACEHOLDER;
};
