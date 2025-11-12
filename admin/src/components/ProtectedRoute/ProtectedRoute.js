'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getProfile } from '@/services/authentication';
import { useDispatch, useSelector } from 'react-redux';
import { loginSuccess } from '@/store/authSlice';
import { routePermissionMap } from './routePermissions';
import { toast } from '../Tost/Tost';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated);
  const [loading, setLoading] = useState(true);

  const publicRoutes = ['/',"/forgot-password","/reset-password"];



  const checkPermission = (user ) =>{
      const requiredPermission = routePermissionMap[pathname];

      if (!requiredPermission) return;

      if (!user?.permission?.includes(requiredPermission)) {
        toast.warning(`you don't have the permission of ${requiredPermission}`)
      router.replace('/admin/profile');
    }
  }

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await getProfile();

        if (!res.success) {
          if (!publicRoutes.includes(pathname)) {
            router.replace('/');
            return;
          }
        } else {
          if (res.user?.role == 'employee'){
            checkPermission(res.user , pathname)
          }
          dispatch(loginSuccess(res.user));
        }
      } catch (error) {
        if (!publicRoutes.includes(pathname)) {
          router.replace('/');
          return;
        }
      }finally{
        setLoading(false);
      }
    };

    checkAuth();
  }, [pathname, dispatch, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return <>{children}</>;
}
