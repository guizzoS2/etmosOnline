import { FirebaseError } from 'firebase/app';

export function isRequiresRecentLogin(error: unknown): boolean {
  return error instanceof FirebaseError && error.code === 'auth/requires-recent-login';
}
