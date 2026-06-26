import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ProposalGen — Beautiful Proposals, Effortlessly',
  description:
    'Generate stunning, Apple-style event proposals with AI. Share with clients for signature and payment.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-apple-bg text-apple-text-primary font-body">
        {children}
      </body>
    </html>
  );
}
