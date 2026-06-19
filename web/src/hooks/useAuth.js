import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore.js';
import { me } from '../api/auth.js';

export function useAuth() {
  const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(!isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) { setIsLoading(false); return; }
    me()
      .then(({ user: fetchedUser, accessToken }) => setAuth(fetchedUser, accessToken))
      .catch(() => clearAuth())
      .finally(() => setIsLoading(false));
  }, []);

  return { user, isLoading, isAuthenticated };
}
