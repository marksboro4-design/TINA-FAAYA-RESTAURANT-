/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from '@/src/context/StoreContext';
import { Header } from '@/src/components/site/Header';
import { BagDrawer } from '@/src/components/site/BagDrawer';
import { Footer } from '@/src/components/site/HomeExtras';
import { HomePage } from '@/src/pages/HomePage';
import { MenuPage } from '@/src/pages/MenuPage';
import { OrderPage } from '@/src/pages/OrderPage';
import { AdminLoginPage } from '@/src/pages/AdminLoginPage';
import { AdminDashboardPage } from '@/src/pages/AdminDashboardPage';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center text-foreground">
          <h1 className="font-display text-4xl font-semibold text-gold">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Please refresh the page to continue ordering from Tina Faaya Restaurant.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { route, toast, openBag, cartCount } = useStore();
  const isAdminView = route === 'admin' || route === 'admin-login';

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {!isAdminView && <Header />}

      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'menu' && <MenuPage />}
        {route === 'order' && <OrderPage />}
        {route === 'admin-login' && <AdminLoginPage />}
        {route === 'admin' && <AdminDashboardPage />}
      </main>

      {!isAdminView && <Footer />}
      {!isAdminView && <BagDrawer />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-4 rounded-full border border-gold bg-brown px-5 py-3 text-sm font-medium text-background shadow-card-hover"
        >
          <span>{toast}</span>
          {!isAdminView && cartCount > 0 && toast.includes('cart') && (
            <button
              type="button"
              onClick={openBag}
              className="whitespace-nowrap font-semibold text-gold hover:underline"
            >
              View cart
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
