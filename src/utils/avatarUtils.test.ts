import { expect, it } from 'vitest';
import { migrateAvatarPath } from './avatarUtils';

it('moves old /img/ avatars into /img/avatar/', () => {
  expect(migrateAvatarPath('/img/mago.png')).toBe('/img/avatar/mago.png');
});

it('leaves new paths, external URLs and empty values alone', () => {
  expect(migrateAvatarPath('/img/avatar/mago.png')).toBe('/img/avatar/mago.png');
  expect(migrateAvatarPath('https://x.com/a.png')).toBe('https://x.com/a.png');
  expect(migrateAvatarPath(null)).toBeUndefined();
});
