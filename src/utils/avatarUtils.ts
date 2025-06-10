/**
 * Migrates old avatar paths to new avatar folder structure
 * Converts /img/[avatar].png to /img/avatar/[avatar].png
 */
export function migrateAvatarPath(photoURL: string | undefined | null): string | undefined {
  if (!photoURL) return undefined;
  
  // If it's already in the correct format, return as is
  if (photoURL.includes('/img/avatar/')) {
    return photoURL;
  }
  
  // If it's in the old format /img/[avatar].png, migrate to /img/avatar/[avatar].png
  if (photoURL.startsWith('/img/') && !photoURL.includes('/avatar/')) {
    return photoURL.replace('/img/', '/img/avatar/');
  }
  
  // If it's an external URL or other format, return as is
  return photoURL;
} 