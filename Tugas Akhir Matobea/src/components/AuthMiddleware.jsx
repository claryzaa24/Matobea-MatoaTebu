'use client'

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/src/contexts/AuthContext';

const AuthMiddleware = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const publicRoutes = ['/login', '/register', '/welcome'];
  const protectedRoutes = ['/checkout', '/my-orders', '/order-success'];

  useEffect(() => {
    if (loading) return;

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (!user && isProtectedRoute) {
      router.push('/login');
      return;
    }

    if (user && (pathname === '/login' || pathname === '/register')) {
      router.push('/');
      return;
    }

    if (!user && typeof window !== 'undefined' && pathname === '/') {
      const hasSeenWelcome = localStorage.getItem('has_seen_welcome');
      if (!hasSeenWelcome) {
        router.push('/welcome');
      }
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '4px solid rgba(255,255,255,0.3)',
            borderTop: '4px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ fontSize: '1.2rem' }}>Loading...</p>
          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return children;
};

export default AuthMiddleware;