import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { PublicOnly, RequireAuth } from './components/RouteGuards';
import FullPageLoader from './components/FullPageLoader';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import LandingPage from './pages/LandingPage';
import NotFoundPage from './pages/NotFoundPage';

// Code splitting: the landing page (first visit) and layouts are in the main bundle; every
// other screen downloads when first opened. Suspense boundaries live in AppLayout, AuthLayout
// and MeLayout so navigation stays visible while a page loads.
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const SignupPage = lazy(() => import('./pages/auth/SignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const RecipePage = lazy(() => import('./pages/RecipePage'));
const CookingModePage = lazy(() => import('./pages/CookingModePage'));
const KitchenPage = lazy(() => import('./pages/KitchenPage'));
const BudgetPage = lazy(() => import('./pages/BudgetPage'));
const RecipeFormPage = lazy(() => import('./pages/RecipeFormPage'));
const FavouritesPage = lazy(() => import('./pages/FavouritesPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const CollectionDetailPage = lazy(() => import('./pages/CollectionDetailPage'));
const MeLayout = lazy(() => import('./pages/me/MeLayout'));
const ProfileTab = lazy(() => import('./pages/me/ProfileTab'));
const MyRecipesTab = lazy(() => import('./pages/me/MyRecipesTab'));
const HistoryTab = lazy(() => import('./pages/me/HistoryTab'));
const SettingsTab = lazy(() => import('./pages/me/SettingsTab'));

/** Decision: signed-in visitors to "/" go straight to Discover (spec recommendation). */
function LandingRoute() {
  const { status, isAuthenticated } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to="/discover" replace />;
  return <LandingPage />;
}

export default function App() {
  return (
    // Outer boundary: covers full-screen routes without a layout of their own (Cooking Mode).
    <Suspense fallback={<FullPageLoader />}>
      <Routes>
        <Route path="/" element={<LandingRoute />} />

        <Route element={<PublicOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
          </Route>
        </Route>

        {/* Cooking Mode is full-screen: no app navigation (spec: "no unrelated navigation"). */}
        <Route path="recipes/:slug/cook" element={<CookingModePage />} />

        <Route element={<AppLayout />}>
          {/* Public */}
          <Route path="discover" element={<DiscoverPage />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="kitchen" element={<KitchenPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="recipes/:slug" element={<RecipePage />} />

          {/* Account only */}
          <Route element={<RequireAuth />}>
            <Route path="recipes/new" element={<RecipeFormPage mode="create" />} />
            <Route path="recipes/:slug/edit" element={<RecipeFormPage mode="edit" />} />
            <Route path="favourites" element={<FavouritesPage />} />
            <Route path="collections" element={<CollectionsPage />} />
            <Route path="collections/:collectionId" element={<CollectionDetailPage />} />
            <Route path="me" element={<MeLayout />}>
              <Route index element={<ProfileTab />} />
              <Route path="recipes" element={<MyRecipesTab />} />
              <Route path="history" element={<HistoryTab />} />
              <Route path="settings" element={<SettingsTab />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
