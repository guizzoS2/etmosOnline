import { expect, it } from 'vitest';
import { getHomePath } from './authRedirect';

it('sends admins to the panel and everyone else to the dashboard', () => {
  expect(getHomePath({ isAdmin: true })).toBe('/admin/overview');
  expect(getHomePath({ isAdmin: false })).toBe('/dashboard');
  expect(getHomePath(null)).toBe('/dashboard');
});
