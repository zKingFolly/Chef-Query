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
import PageStub from './pages/PageStub';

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
      <Route
        path="recipes/:slug/cook"
        element={<PageStub eyebrow="Cooking Mode" title="Cooking Mode" description="One step at a time, with a checklist and timers." />}
      />

      <Route element={<AppLayout />}>
        {/* Public */}
        <Route
          path="discover"
          element={<PageStub eyebrow="Discover" title="What are we cooking today?" description="Search, cook with what you have, or cook on a budget." />}
        />
        <Route path="explore" element={<PageStub eyebrow="Explore" title="Search recipes" description="Filter by cuisine, category, time, difficulty and ingredients." />} />
        <Route path="kitchen" element={<PageStub eyebrow="Feature A" title="What's In My Kitchen?" description="Add what you have and see what you can cook." />} />
        <Route path="budget" element={<PageStub eyebrow="Feature C" title="Budget Meals" description="Meals that fit what you want to spend, in naira." />} />
        <Route path="recipes/:slug" element={<PageStub eyebrow="Recipe" title="Recipe details" />} />

        {/* Account only */}
        <Route element={<RequireAuth />}>
          <Route path="recipes/new" element={<PageStub eyebrow="Share" title="Add a recipe" />} />
          <Route path="recipes/:slug/edit" element={<PageStub eyebrow="Share" title="Edit recipe" />} />
          <Route path="favourites" element={<PageStub eyebrow="Saved" title="Favourites" />} />
          <Route path="collections" element={<PageStub eyebrow="Feature H" title="Collections" />} />
          <Route path="collections/:collectionId" element={<PageStub eyebrow="Collection" title="Collection" />} />
          <Route path="me" element={<PageStub eyebrow="Me" title="Your kitchen" description="Profile, My Recipes, history and settings." />} />
          <Route path="me/:tab" element={<PageStub eyebrow="Me" title="Your kitchen" />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
