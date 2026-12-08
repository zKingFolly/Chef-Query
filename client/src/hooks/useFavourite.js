import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { addFavourite, getFavouriteIds, removeFavourite } from '../services/favouriteService';

// Remembers "save this after I sign in" across the Login/Sign Up detour (spec flow:
// press Save -> sign up -> back on the recipe -> it is saved). Expires after 30 minutes.
const PENDING_KEY = 'cq-pending-favourite';
const PENDING_TTL_MS = 30 * 60 * 1000;

function takePending(recipeId) {
  try {
    const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? 'null');
    if (!pending || pending.recipeId !== recipeId) return false;
    sessionStorage.removeItem(PENDING_KEY);
    return Date.now() - pending.at < PENDING_TTL_MS;
  } catch {
    return false;
  }
}

/** Save/unsave state for one recipe, with optimistic updates and the sign-in prompt for visitors. */
export default function useFavourite(recipeId) {
  const { user, status } = useAuth();
  const toast = useToast();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  // Set once the person presses Save, so a slower initial load can't overwrite their choice.
  const touched = useRef(false);

  useEffect(() => {
    if (status !== 'ready' || !recipeId) return undefined;
    if (!user) {
      setSaved(false);
      return undefined;
    }
    let active = true;
    touched.current = false;
    (async () => {
      try {
        let ids = await getFavouriteIds();
        if (takePending(recipeId) && !ids.includes(recipeId)) {
          await addFavourite(recipeId);
          ids = [...ids, recipeId];
          toast('Saved to Favourites');
        }
        if (active && !touched.current) setSaved(ids.includes(recipeId));
      } catch {
        // Leave the button in its unsaved state; pressing it again surfaces any error.
      }
    })();
    return () => {
      active = false;
    };
  }, [user, status, recipeId, toast]);

  const toggle = async () => {
    if (!user) {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({ recipeId, at: Date.now() }));
      setPromptOpen(true);
      return;
    }
    touched.current = true;
    const next = !saved;
    setSaved(next);
    setBusy(true);
    try {
      if (next) await addFavourite(recipeId);
      else await removeFavourite(recipeId);
      toast(next ? 'Saved to Favourites' : 'Removed from Favourites');
    } catch (error) {
      setSaved(!next);
      toast(error.message || 'Could not update Favourites. Try again.', { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return {
    saved,
    busy,
    toggle,
    promptOpen,
    closePrompt: () => setPromptOpen(false),
    markSaved: () => {
      touched.current = true;
      setSaved(true);
    }, // adding to a collection also saves to Favourites
  };
}
