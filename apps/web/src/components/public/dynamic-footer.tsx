import { FooterConfig } from '@azctea/shared';
import Link from 'next/link';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

interface DynamicFooterProps {
  footerData: FooterConfig | null;
}

export function DynamicFooter({ footerData }: DynamicFooterProps) {

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-500">
          <p>© 2025 AZCTEA. 保留所有权利</p>
        </div>
      </div>
    </footer>
  );
}
