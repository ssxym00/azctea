'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf } from 'lucide-react';

// Define Interface for Site Config
interface SiteConfig {
  siteName?: string;
  logoUrl?: string;
}

// Define API Base URL (Backend, consistent with api-client.ts)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export function SiteNavbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch site configuration from footer API
  useEffect(() => {
    fetch(`${API_BASE_URL}/footer`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        if (data.success && data.data) {
          setSiteConfig(data.data);
        }
      })
      .catch(err => {
        // Silently fail or log debug info, keeping the fallback logo visible
        console.debug('Navbar config fetch failed:', err);
      });
  }, []);

  const navItems = [
    { href: '/', label: '首页' },
    { href: '/growth', label: '生长' },
    { href: '/trace', label: '溯源' },
    { href: '/adopt', label: '认养' },
  ];

  return (
    <header
      className={`
        hidden md:block fixed top-0 w-full z-40 transition-all duration-300
        ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100' : 'bg-white border-b border-transparent'}
      `}
    >
      {/* Container: Max width 1280px, Height 72px, Padding 24px */}
      <div className="max-w-7xl mx-auto px-6 h-[72px] flex items-center justify-between">

        {/* Left: Brand Area */}
        <Link href="/" className="flex items-center gap-2 group">
          {/* Dynamic Logo */}
          {siteConfig?.logoUrl ? (
            <img
              src={siteConfig.logoUrl}
              alt="Logo"
              className="h-10 md:h-12 w-auto"
            />
          ) : (
            // Fallback Logo
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-600 text-white font-bold group-hover:bg-green-700 transition-colors">
              <Leaf className="h-4 w-4" />
            </div>
          )}

          {/* Dynamic Site Name */}
          <span className="text-xl font-bold tracking-tight text-slate-900 font-serif">
            {siteConfig?.siteName || 'AZCTEA'}
          </span>
        </Link>

        {/* Right: Nav Items (New Specs) */}
        <nav className="flex items-center gap-8">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative group py-2" // Added padding for click area
              >
                {/* Text Layer */}
                <span className={`
                  text-base font-medium tracking-[0.02em] transition-colors duration-200
                  ${isActive ? 'text-green-600' : 'text-slate-600 group-hover:text-slate-900'}
                `}>
                  {item.label}
                </span>

                {/* Underline Layer (Absolute & Centered) */}
                <span className={`
                  absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-green-600 rounded-full transition-all duration-300 ease-out
                  ${isActive ? 'w-[80%]' : 'w-0 group-hover:w-[80%]'}
                `} />
              </Link>
            );
          })}
        </nav>

      </div>
    </header>
  );
}
