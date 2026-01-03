import { Phone, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';

// Define interfaces locally for the footer component
interface SocialLink {
  id?: string;
  name: string;
  iconUrl?: string;
  url: string;
}

interface FooterData {
  siteName?: string;
  logoUrl?: string;
  socialLinks?: string; // Raw JSON string from DB
  copyright?: string;
  icp?: string;
  police?: string;
  phone?: string;
  email?: string;
  address?: string;
  qrCodeUrl?: string;
}

/**
 * Fetch footer data from API
 */
async function getFooterData(): Promise<FooterData | null> {
  try {
    // Use internal API route for server-side fetching
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/footer`, {
      next: { revalidate: 60 } // Cache for 60 seconds (ISR)
    });

    if (!res.ok) {
      console.warn('Footer API request failed:', res.status, res.statusText);
      return null;
    }

    const json = await res.json();
    return json.success ? json.data : null;
  } catch (error) {
    console.error('Failed to fetch footer data:', error);
    return null;
  }
}

/**
 * Dynamic Footer Component - Server Component
 * Fetches footer configuration from admin panel and displays it
 */
export default async function DynamicFooter() {
  const data = await getFooterData();

  // Safe parse social links from JSON string
  let socialLinks: SocialLink[] = [];
  if (data?.socialLinks) {
    try {
      socialLinks = typeof data.socialLinks === 'string'
        ? JSON.parse(data.socialLinks)
        : data.socialLinks;
    } catch (error) {
      console.error('Failed to parse socialLinks JSON:', error);
      socialLinks = [];
    }
  }

  return (
      <footer className="bg-white text-slate-600 pt-6 pb-28 md:pt-10 md:pb-10 border-t border-slate-100">
      <div className="container mx-auto px-4">
        {/* === MOBILE LAYOUT (Larger & Safe Padding) === */}
        <div className="grid grid-cols-12 gap-1 items-start md:hidden">
          {/* Left: Site Name (Cols 1-4) */}
          <div className="col-span-4 flex flex-col gap-0.5">
            <span className="text-base font-bold text-slate-900 leading-none mt-1.5 truncate">
              {data?.siteName || 'AZC Tea'}
            </span>
            <span className="text-[11px] text-slate-400 scale-95 origin-top-left truncate">
              源于自然，归于真味
            </span>
          </div>

          {/* Center: Logo (Cols 5-8) */}
          <div className="col-span-4 flex justify-center">
            {data?.logoUrl && (
              <img
                src={data.logoUrl}
                alt="Logo"
                className="h-16 w-auto object-contain"
              />
            )}
          </div>

          {/* Right: Contact (Cols 9-12) */}
          <div className="col-span-4 flex flex-col items-end gap-1">
            <div className="flex flex-col items-end gap-0.5 w-full">
              {/* Phone */}
              {data?.phone && (
                <span className="text-xs text-slate-600 font-medium truncate w-full text-right">
                  {data.phone}
                </span>
              )}
              {/* Address */}
              {data?.address && (
                <span className="text-xs text-slate-500 truncate w-full text-right">
                  {data.address}
                </span>
              )}
            </div>

            {/* Social Icons */}
            <div className="flex gap-2 mt-1 justify-end flex-wrap">
              {socialLinks.length > 0 && socialLinks.map((link, index) => (
                <a
                  key={link.id || index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:opacity-90 transition-opacity"
                  title={link.name}
                >
                  {link.iconUrl ? (
                    <img
                      src={link.iconUrl}
                      alt={link.name}
                      className="w-5 h-5 object-contain opacity-90"
                    />
                  ) : (
                    <div className="w-5 h-5 bg-slate-200 rounded flex items-center justify-center text-xs text-slate-600">
                      {link.name.charAt(0)}
                    </div>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* === DESKTOP LAYOUT (3 Columns) === */}
        <div className="hidden md:grid grid-cols-12 gap-8 mb-12 items-start">
          {/* Col 1: Brand (Span 4) */}
          <div className="col-span-4 flex flex-col gap-4 pr-8">
            <div className="flex items-center gap-3">
              {data?.logoUrl && (
                <img
                  src={data.logoUrl}
                  alt="Logo"
                  className="h-12 w-auto"
                />
              )}
              <span className="text-xl font-bold text-slate-900">
                {data?.siteName || 'AZC Tea'}
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              源于自然，归于真味。我们致力于为您提供生态健康的优质茶饮体验，每一片茶叶都可溯源。
            </p>
          </div>

          {/* Col 2: Navigation & Social (Span 4) */}
          <div className="col-span-4 flex flex-col gap-6 pl-4 border-l border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">
                快速导航
              </h3>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600">
                <Link href="/" className="hover:text-green-600 transition-colors">
                  首页
                </Link>
                <Link href="/growth" className="hover:text-green-600 transition-colors">
                  生长
                </Link>
                <Link href="/trace" className="hover:text-green-600 transition-colors">
                  溯源
                </Link>
                <Link href="/adopt" className="hover:text-green-600 transition-colors">
                  认养
                </Link>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">
                关注我们
              </h3>
              <div className="flex gap-4">
                {socialLinks.length > 0 && socialLinks.map((link, index) => (
                  <a
                    key={link.id || index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="opacity-80 hover:opacity-100 transition"
                    title={link.name}
                  >
                    {link.iconUrl ? (
                      <img
                        src={link.iconUrl}
                        alt={link.name}
                        className="w-6 h-6"
                      />
                    ) : (
                      <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center text-xs text-slate-600">
                        {link.name.charAt(0)}
                      </div>
                    )}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Col 3: Contact (Span 4) */}
          <div className="col-span-4 flex flex-col gap-6 pl-4 border-l border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">
                联系方式
              </h3>
              <div className="flex flex-col gap-3 text-sm text-slate-600">
                {data?.phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                      <Phone size={14} className="text-slate-500" />
                    </div>
                    <span>{data.phone}</span>
                  </div>
                )}
                {data?.email && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                      <Mail size={14} className="text-slate-500" />
                    </div>
                    <span>{data.email}</span>
                  </div>
                )}
                {data?.address && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0 mt-[-4px]">
                      <MapPin size={14} className="text-slate-500" />
                    </div>
                    <span className="leading-relaxed">{data.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Filing - Compact on Mobile */}
        <div className="border-t border-slate-100 pt-3 mt-2 md:pt-8">
          <div className="text-center space-y-1 md:space-y-2">
            <p className="text-[10px] md:text-sm text-slate-500 leading-tight">
              {data?.copyright || `© ${new Date().getFullYear()} ${data?.siteName || 'AZCTEA'}. All rights reserved.`}
            </p>
            {(data?.icp || data?.police) && (
              <div className="flex justify-center gap-4 md:gap-6 text-[10px] md:text-xs text-slate-400 leading-tight">
                {data?.icp && (
                  <a
                    href="https://beian.miit.gov.cn/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-400 transition-colors"
                  >
                    {data.icp}
                  </a>
                )}
                {data?.police && (
                  <span>{data.police}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
