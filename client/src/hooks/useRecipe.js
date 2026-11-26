import { useAuth } from '../context/AuthContext';
import { getRecipeBySlug } from '../services/recipeService';
import useAsync from './useAsync';

const PENDING = new Promise(() => {});

/**
 * Loads a recipe by slug as the current viewer. Waits for auth to settle first, so an
 * owner's draft never flashes "not found" while the session is still loading.
 */
export default function useRecipe(slug) {
  const { user, status } = useAuth();
  const viewerId = user?.id ?? null;
  return useAsync(() => (status === 'ready' ? getRecipeBySlug(slug, { viewerId }) : PENDING), [slug, status, viewerId]);
}
