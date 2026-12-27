import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { FOOD_IMAGES } from '@/src/data/tinaFaaya';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '@/src/lib/firebase';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from '@/src/components/site/FoodPlateVisual';
import firebaseConfig from '../../firebase-applet-config.json';

interface AuthErrorInfo {
  title: string;
  detail: string;
  code?: string;
  action?: 'open-new-tab' | 'firebase-providers' | 'firebase-domains';
}

const FIREBASE_PROVIDERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;
const FIREBASE_DOMAINS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

function mapAuthError(err: unknown): AuthErrorInfo {
  const code = (err as { code?: string })?.code ?? '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return {
        title: 'Sign-in popup was blocked by your browser',
        detail:
          'Allow popups for this site or open the app in a separate browser tab to sign in with Google.',
        code,
        action: 'open-new-tab',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        title: 'Google sign-in window was closed',
        detail: 'Click "Sign in with Google" again and choose your owner Google account.',
        code,
      };
    case 'auth/unauthorized-domain':
      return {
        title: 'This domain is not authorized for sign-in',
        detail: `Add "${hostname}" under Firebase Console → Authentication → Settings → Authorized domains.`,
        code,
        action: 'firebase-domains',
      };
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return {
        title: 'Email/Password sign-in is not enabled yet',
        detail:
          'Only Google Sign-In is enabled by default. Use "Sign in with Google" above, or enable Email/Password inside Firebase Console → Authentication → Sign-in method.',
        code,
        action: 'firebase-providers',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        title: 'Incorrect email or password',
        detail:
          'No matching password account was found. If you normally sign in with Gmail, click "Sign in with Google" above instead.',
        code,
      };
    case 'auth/invalid-email':
      return {
        title: 'Invalid email address',
        detail: 'Please enter a valid admin email address.',
        code,
      };
    case 'auth/too-many-requests':
      return {
        title: 'Too many failed attempts',
        detail: 'Please wait a moment and try again, or sign in with Google above.',
        code,
      };
    case 'auth/network-request-failed':
      return {
        title: 'Network error during sign-in',
        detail: 'Check your internet connection and try again.',
        code,
      };
    case 'auth/user-disabled':
      return {
        title: 'This account has been disabled',
        detail: 'Please check your Firebase Console Authentication users list.',
        code,
      };
    default:
      return {
        title: 'Sign-in could not be completed',
        detail:
          (err as { message?: string })?.message ||
          'Please try "Sign in with Google" or open the app in a new tab.',
        code: code || undefined,
      };
  }
}

export function AdminLoginPage() {
  const {
    user,
    isAdmin,
    authReady,
    signInAdminEmail,
    signInAdminGoogle,
    sendAdminPasswordReset,
    sendAdminVerificationEmail,
    refreshAdminAccess,
    signOutAdmin,
    navigate,
  } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<'google' | 'email' | 'reset' | 'verify' | 'refresh' | null>(
    null
  );
  const [error, setError] = useState<AuthErrorInfo | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && isAdmin) {
      navigate('admin');
    }
  }, [authReady, isAdmin, navigate]);

  const handleGoogleLogin = async () => {
    setError(null);
    setNotice(null);
    setLoading('google');
    try {
      const allowed = await signInAdminGoogle();
      if (allowed) {
        navigate('admin');
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading('email');
    try {
      const allowed = await signInAdminEmail(email, password);
      if (allowed) {
        navigate('admin');
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setError({
        title: 'Enter your email address first',
        detail: 'Type your admin email above, then click "Forgot password?".',
      });
      return;
    }
    setError(null);
    setNotice(null);
    setLoading('reset');
    try {
      await sendAdminPasswordReset(email);
      setNotice(`If an account exists for ${email.trim()}, a password reset link has been sent.`);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  const handleSendVerification = async () => {
    setError(null);
    setNotice(null);
    setLoading('verify');
    try {
      await sendAdminVerificationEmail();
      setNotice(`Verification email sent to ${user?.email}. Verify it, then click Refresh Access.`);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  const handleRefreshAccess = async () => {
    setError(null);
    setNotice(null);
    setLoading('refresh');
    try {
      const allowed = await refreshAdminAccess();
      if (allowed) {
        navigate('admin');
      } else {
        setNotice(
          user?.emailVerified
            ? `No admin role is assigned to ${user.email} yet.`
            : 'Email is still not verified. Please click the link in your inbox and try again.'
        );
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  const isBusy = loading !== null;
  const isOwnerUnverified =
    Boolean(user) &&
    !isAdmin &&
    !user?.emailVerified &&
    user?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <FoodPlateVisual
          src={FOOD_IMAGES.heroFeast}
          alt="Tina Faaya Restaurant dining table feast"
          title="Tina Faaya Restaurant"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brown-deep/85 via-brown-deep/35 to-brown-deep/15" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-background">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-soft">
            Management Portal
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold text-white">
            Tina Faaya Restaurant
          </h2>
          <p className="mt-2 max-w-md text-sm text-background/90">
            Confirm Telebirr and CBE Birr payments, manage incoming pickup and delivery orders,
            update menu photos and prices, and monitor daily revenue.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md rounded-3xl border border-line-gold bg-surface p-8 shadow-card">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brown"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to website</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brown text-gold">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-brown">Admin Login</h1>
              <p className="text-xs text-muted-foreground">Restaurant owner &amp; manager access</p>
            </div>
          </div>

          {user && !isAdmin && (
            <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-sm text-brown">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div className="space-y-2">
                  <p className="font-semibold">
                    {isOwnerUnverified
                      ? `Verify ${user.email} to unlock Owner Access`
                      : `No admin access for ${user.email}`}
                  </p>
                  <p className="text-xs text-brown/80">
                    {isOwnerUnverified
                      ? 'Your email matches the owner account, but Firebase requires email verification first. Or sign in with Google below for instant verified access.'
                      : 'Sign out and sign in with your authorized restaurant owner account.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {isOwnerUnverified && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={handleSendVerification}
                          className="rounded-full bg-brown px-3.5 py-1.5 text-xs font-semibold text-background hover:bg-brown-light disabled:opacity-50"
                        >
                          {loading === 'verify' ? 'Sending...' : 'Send Verification Email'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={handleRefreshAccess}
                          className="inline-flex items-center gap-1 rounded-full border border-brown/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-brown hover:bg-surface-soft disabled:opacity-50"
                        >
                          <RefreshCw className="h-3 w-3" />
                          {loading === 'refresh' ? 'Checking...' : 'Refresh Access'}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={signOutAdmin}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brown underline"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out and switch account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {notice && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-crimson/35 bg-crimson/10 px-4 py-3 text-sm text-crimson">
              <p className="font-semibold">{error.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-crimson/90">{error.detail}</p>
              {error.code && (
                <p className="mt-1.5 font-mono text-[11px] text-crimson/70">Code: {error.code}</p>
              )}
              {error.action === 'open-new-tab' && typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brown underline"
                >
                  Open in new tab
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {error.action === 'firebase-providers' && (
                <a
                  href={FIREBASE_PROVIDERS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brown underline"
                >
                  Open Firebase Sign-in Method Settings
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {error.action === 'firebase-domains' && (
                <a
                  href={FIREBASE_DOMAINS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brown underline"
                >
                  Open Firebase Authorized Domains
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleGoogleLogin}
              className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full bg-gold px-6 py-3 text-sm font-bold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover disabled:opacity-50"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#1F1B16"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#1F1B16"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#1F1B16"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#1F1B16"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>{loading === 'google' ? 'Opening Google...' : 'Sign in with Google'}</span>
            </button>
            <p className="mt-2.5 text-center text-xs text-muted-foreground">
              Recommended for owner access (instant verified login)
            </p>
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-line" />
            <span>or email &amp; password</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-foreground">
                Admin email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tinafaaya.com"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-4 text-sm text-foreground focus:border-brown focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-foreground"
                >
                  Password
                </label>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handlePasswordReset}
                  className="text-xs font-medium text-brown hover:underline disabled:opacity-50"
                >
                  {loading === 'reset' ? 'Sending...' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-4 pr-11 text-sm text-foreground focus:border-brown focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-brown"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="mt-1 flex min-h-[46px] w-full items-center justify-center rounded-full border border-brown bg-brown px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-brown-light disabled:opacity-50"
            >
              {loading === 'email' ? 'Signing in...' : 'Sign In with Email'}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
            Using email &amp; password requires enabling the Email/Password provider in Firebase
            Console.
          </p>
        </div>
      </div>
    </div>
  );
}
