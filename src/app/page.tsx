import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-apple-bg flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-semibold text-apple-text-primary font-heading tracking-tight leading-tight">
            Beautiful proposals,{' '}
            <span className="text-apple-accent">effortlessly</span>
          </h1>
          <p className="mt-6 text-xl text-apple-text-secondary leading-relaxed max-w-xl mx-auto">
            Generate stunning Apple-style event proposals with AI. Share with
            clients for instant signature and payment — all in one elegant page.
          </p>
          <div className="mt-10 flex gap-4 justify-center">
            {user ? (
              <Link
                href="/dashboard"
                className="px-8 py-3.5 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 transition text-lg"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/signin"
                  className="px-8 py-3.5 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 transition text-lg"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="px-8 py-3.5 bg-apple-surface text-apple-text-primary font-medium rounded-xl hover:bg-gray-200 transition text-lg"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center pb-10 px-4">
        <div className="inline-flex items-center gap-2 bg-apple-surface border border-apple-divider rounded-2xl px-6 py-4">
          <span className="text-2xl">&#128161;</span>
          <div className="text-left">
            <p className="text-base font-semibold text-apple-text-primary">
              Toy Project No. 1
            </p>
            <p className="text-sm text-apple-text-secondary">
              Built by{' '}
            <a
              href="https://github.com/wjzhan-dev"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-apple-accent hover:underline"
            >
              Wenjing Zhan
            </a>
              {' · '}
              Playing with Claude Code to see what it can build
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
