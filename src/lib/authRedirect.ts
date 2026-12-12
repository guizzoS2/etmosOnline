import type { AuthUser } from '../types';

/** Where a signed-in user lands: admins go to the panel, players to the dashboard. */
export function getHomePath(user: Pick<AuthUser, 'isAdmin'> | null | undefined): string {
  return user?.isAdmin ? '/admin/overview' : '/dashboard';
}
