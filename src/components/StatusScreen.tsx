import type { ReactNode } from 'react';

type StatusScreenProps = {
  /** What is happening, or what went wrong. */
  title: string;
  /** Why, and what the person can do about it. */
  message?: string;
  /** `loading` shows a spinner and announces politely; `error` is a card with ways out. */
  tone?: 'loading' | 'error';
  /** Ways out: links or buttons, primary first. */
  children?: ReactNode;
};

/**
 * Whole-page state for a screen that cannot show its content yet: loading,
 * not found, no access or a failed load. Always says why and offers a way out.
 */
export default function StatusScreen({
  title,
  message,
  tone = 'error',
  children,
}: StatusScreenProps) {
  if (tone === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0D0B14] px-4">
        <div role="status" className="text-center">
          <div
            aria-hidden
            className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-lilac/30 border-t-gold motion-reduce:animate-none"
          />
          <p className="inter text-gray-300">{title}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0D0B14] px-4">
      <div className="w-full max-w-md rounded-2xl border border-lilac/20 bg-[#110E1B] p-6 text-center shadow-2xl sm:p-8">
        <h1 className="playfair-display text-2xl font-bold text-soft-white">{title}</h1>
        {message ? <p className="inter mt-3 text-gray-300">{message}</p> : null}
        {children ? (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">{children}</div>
        ) : null}
      </div>
    </main>
  );
}
