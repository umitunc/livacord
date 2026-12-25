import { useCallback } from 'react';
import type { UserSession } from '@domain/entities/UserSession';
import { AuthGuard } from '@presentation/features/auth/components/AuthGuard';
import { useAuthSession } from '@presentation/features/auth/hooks/useAuthSession';
import { useAppRoute } from '@presentation/hooks/useAppRoute';
import { ForbiddenPage } from '@presentation/pages/ForbiddenPage';
import { LoginPage } from '@presentation/pages/LoginPage';
import { RegisterPage } from '@presentation/pages/RegisterPage';
import { WorkspacePage } from '@presentation/pages/WorkspacePage';
import { requiresAuthentication } from '@presentation/routing/appRoutes';

export function App() {
  const { route, navigate } = useAppRoute();
  const { isAuthenticated, startSession } = useAuthSession();

  const enterWorkspace = useCallback(
    (session: UserSession) => {
      startSession(session);
      navigate('workspace');
    },
    [navigate, startSession],
  );
  const goToLogin = useCallback(() => navigate('login'), [navigate]);
  const goToRegister = useCallback(() => navigate('register'), [navigate]);
  const goToWorkspace = useCallback(() => navigate('workspace'), [navigate]);

  if (requiresAuthentication(route)) {
    return (
      <AuthGuard isAuthenticated={isAuthenticated} onUnauthenticated={goToLogin}>
        {route === 'forbidden' ? (
          <ForbiddenPage onReturnToWorkspace={goToWorkspace} />
        ) : (
          <WorkspacePage />
        )}
      </AuthGuard>
    );
  }

  if (route === 'register') {
    return <RegisterPage onRegistered={enterWorkspace} onRequestLogin={goToLogin} />;
  }

  return <LoginPage onSignedIn={enterWorkspace} onRequestRegister={goToRegister} />;
}
