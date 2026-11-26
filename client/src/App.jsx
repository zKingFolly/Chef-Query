import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { PublicOnly, RequireAuth } from './components/RouteGuards';
import FullPageLoader from './components/FullPageLoader';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import NotFoundPage from './pages/NotFoundPage';
import DiscoverPage from './pages/DiscoverPage';
import ExplorePage from './pages/ExplorePage';
import RecipePage from './pages/RecipePage';
import CookingModePage from './pages/CookingModePage';
import KitchenPage from './pages/KitchenPage';
import BudgetPage from './pages/BudgetPage';
import RecipeFormPage from './pages/RecipeFormPage';
import FavouritesPage from './pages/FavouritesPage';
import CollectionsPage from './pages/CollectionsPage';
import CollectionDetailPage from './pages/CollectionDetailPage';
import MeLayout from './pages/me/MeLayout';
import ProfileTab from './pages/me/ProfileTab';
import MyRecipesTab from './pages/me/MyRecipesTab';
import HistoryTab from './pages/me/HistoryTab';
import SettingsTab from './pages/me/SettingsTab';

/** Decision: signed-in visitors to "/" go straight to Discover (spec recommendation). */
function LandingRoute() {
  const { status, isAuthenticated } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to="/discover" replace />;
  return <LandingPage />;
}

export default function App() {
  return (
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
  );
}
