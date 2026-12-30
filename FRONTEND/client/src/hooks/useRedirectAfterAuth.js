import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const isSafeInternalPath = (path) => {
  if (!path || typeof path !== 'string') return false;
  if (!path.startsWith('/') || path.startsWith('//')) return false;
  if (path === '/login' || path.startsWith('/login?') || path === '/register' || path.startsWith('/register?')) {
    return false;
  }
  return true;
};

/**
 * Hook personalizzato per gestire i redirect intelligenti dopo l'autenticazione
 * Supporta sia query param `?next=/meals/123` (resiste ai refresh) sia `location.state.from`.
 */
export const useRedirectAfterAuth = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const nextParam = searchParams.get('next');
  const stateFrom = location.state?.from;
  const statePath = stateFrom?.pathname
    ? `${stateFrom.pathname}${stateFrom.search || ''}`
    : null;

  const savedPath = isSafeInternalPath(nextParam)
    ? nextParam
    : isSafeInternalPath(statePath)
    ? statePath
    : null;

  /**
   * Ottiene il percorso di redirect dal parametro ?next= o dalla location state, oppure fallback
   * @param {string} fallbackPath - Percorso di fallback (default: '/meals')
   * @returns {string} Percorso di redirect
   */
  const getRedirectPath = useCallback(
    (fallbackPath = '/meals') => {
      if (savedPath) {
        console.log(`[useRedirectAfterAuth] Redirect intelligente verso: ${savedPath}`);
        return savedPath;
      }
      console.log(`[useRedirectAfterAuth] Fallback verso: ${fallbackPath}`);
      return fallbackPath;
    },
    [savedPath]
  );

  /**
   * Esegue il redirect dopo l'autenticazione
   * @param {string} fallbackPath - Percorso di fallback (default: '/meals')
   * @param {boolean} replace - Se true, sostituisce la voce nella cronologia
   */
  const redirectAfterAuth = useCallback(
    (fallbackPath = '/meals', replace = true) => {
      const redirectPath = getRedirectPath(fallbackPath);

      // Usa requestAnimationFrame per assicurarsi che il DOM sia aggiornato
      requestAnimationFrame(() => {
        navigate(redirectPath, { replace });
        console.log(`[useRedirectAfterAuth] Redirect completato verso: ${redirectPath}`);
      });
    },
    [getRedirectPath, navigate]
  );

  /**
   * Pulisce il percorso di redirect salvato
   */
  const clearRedirectPath = useCallback(() => {
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.pathname, navigate]);

  return {
    getRedirectPath,
    redirectAfterAuth,
    clearRedirectPath,
    savedPath,
  };
};
