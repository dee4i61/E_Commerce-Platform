'use client';

import { Menu, User } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

export default function Navbar({ onMenuClick }) {
  const pathname = usePathname();
  const router = useRouter();

  const getTitle = () => {
    if (pathname === '/') return 'Dashboard';
    return pathname
      .replace('/', '')
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <nav className="flex items-center justify-between px-4 py-4 bg-white shadow-md sticky top-0 z-30 w-full">
      {/* Left - Mobile Menu & Title */}
      <div className="flex items-center space-x-4">
        <button
          className="md:hidden text-gray-700"
          onClick={onMenuClick}
          aria-label="Toggle Menu"
        >
          <Menu size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800">{getTitle()}</h1>
      </div>

      {/* Right - Profile */}
      <div>
        <button
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
          onClick={() => router.push('/admin/profile')}
        >
          <User size={22} />
        </button>
      </div>
    </nav>
  );
}
