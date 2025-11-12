'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, LayoutDashboard, ShoppingBag, ClipboardList, MessageSquareQuote, FileText, ChevronRight, User, LogOut, Settings, HelpCircle, Bell, ChevronLeft, ReceiptIndianRupee, FileQuestion, NotebookPen, User2, Users, MessageSquareText, Star, Settings2 } from 'lucide-react';
import Navbar from '../nav/Navbar';
import { useSelector } from 'react-redux';
import { routePermissionMap } from '../ProtectedRoute/routePermissions';


const navigationItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: ShoppingBag },
  { name: 'Coupons', href: '/admin/coupons', icon: ReceiptIndianRupee },
  { name: 'Orders', href: '/admin/orders', icon: ClipboardList },
  { name: 'Queries', href: '/admin/queries', icon: FileQuestion },
  { name: 'Blogs', href: '/admin/blogs', icon: NotebookPen },
  { name: 'Team Management', href: '/admin/team', icon: User2 },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Reviews', href: '/admin/reviews', icon: MessageSquareText },
  { name: 'Testimonial', href: '/admin/testimonial', icon: Star },
  { name: 'RFQs', href: '/admin/rfq', icon: MessageSquareQuote },
  { name: 'Profile Settings', href: '/admin/company', icon: Settings2 },
  // { name: 'Generate Invoices', href: '/admin/generateinvoice', icon: FileText },
];

export default function SidebarLayout({ children }) {
  // const user = useSelector(state => state.auth.user);
  const user = useSelector(state => state.auth.user);
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);


  const checkPermission = (routePath) => {
  const requiredPermission = routePermissionMap[routePath];
  
  // If no specific permission is needed, allow
  if (!requiredPermission) return true;
  if (user?.role !== 'employee') return true;

  return user?.permission?.includes(requiredPermission);
};

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    function handleClickOutside(event) {
      const sidebar = document.getElementById('sidebar');
      if (sidebarOpen && sidebar && !sidebar.contains(event.target) && window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [sidebarOpen]);

  // Handle viewport resize
  useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    }

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavigation = (href) => {
    router.push(href);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile overlay - only show on mobile when sidebar is open */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar"
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 flex flex-col h-full 
        ${collapsed ? 'w-20' : 'w-72'} 
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        transition-all duration-300 ease-in-out bg-white shadow-lg`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-100">
          {!collapsed ? (
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center p-5 ">
                {/* <LayoutDashboard size={22} className="text-white" /> */}
                <img src="https://dilbahars.com/wp-content/uploads/2024/09/Dilbahars-e1726221534608.png" className='w-24' alt="" />
              </div>
              {/* <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-transparent">Admin Panel</h2> */}
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="flex items-center justify-center p-2 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 shadow-md">
                <LayoutDashboard size={20} className="text-white" />
              </div>
            </div>
          )}

          <div className="flex items-center">
            {/* Toggle collapse button (only visible on desktop) */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex items-center justify-center p-1 rounded-md text-slate-500 hover:bg-slate-100 transition-colors"
            >
              {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>

            {/* Mobile close button */}
            <button
              className="flex md:hidden items-center justify-center p-1 text-slate-500 hover:text-slate-700"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex-grow px-3 py-2 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300">
          <div className="space-y-1.5">
            {navigationItems.map((item) => { 
              
              const isActive = pathname === item.href;
              const Icon = item.icon;
              if (!checkPermission(item.href)) return null;
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className={`w-full text-left flex items-center ${collapsed ? 'justify-center' : ''} 
                  px-3 py-2.5 rounded-xl group transition-all duration-200 
                  ${isActive
                      ? 'bg-gradient-to-r from-indigo-50 to-blue-50 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  <div className={`flex items-center justify-center min-w-10 h-10 rounded-lg 
                  ${isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-md'
                      : 'bg-slate-200 text-slate-600 group-hover:bg-slate-300'} 
                  transition-all duration-200`}>
                    <Icon size={18} />
                  </div>

                  {!collapsed && (
                    <div className="ml-3 flex-grow">
                      <span className={`font-medium text-sm ${isActive ? 'text-indigo-800' : 'text-slate-700'}`}>
                        {item.name}
                      </span>
                    </div>
                  )}

                  {!collapsed && isActive && (
                    <ChevronRight size={16} className="text-indigo-500" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 w-full overflow-x-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}