'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, Sprout, ScanLine, HeartHandshake } from 'lucide-react';

const NAV_ITEMS = [
  { label: '首页', href: '/', icon: Home },
  { label: '生长', href: '/growth', icon: Sprout },
  { label: '溯源', href: '/trace', icon: ScanLine },
  { label: '认养', href: '/adopt', icon: HeartHandshake },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 pb-safe md:hidden">
      <div className="flex justify-around items-center h-14">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full gap-0.5 ${
                isActive ? 'text-green-600' : 'text-slate-400'
              }`}
            >
              <Icon
                className={`w-6 h-6 ${isActive ? 'fill-current/10' : ''}`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
