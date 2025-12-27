import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AZCTEA',
  description: 'AZCTEA 全栈应用',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
