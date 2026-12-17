
import { BrowserRouter, matchPath, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MessengerProvider } from './contexts/MessengerContext';
import AppRoutes from './routes';
import SessionWarningModal from './components/SessionWarningModal';
import MessengerDrawer, { MessengerFab } from './components/messenger/MessengerDrawer';

/** Screens used mid-session, where a floating button would cover chat and sheet controls. */
const IN_GAME_ROUTES = ['/campaigns/:campaignId', '/characters/:characterId'];

function MessengerShell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isAdmin = Boolean(user?.isAdmin);
  if (!user || isAdmin) return null;
  const inGame = IN_GAME_ROUTES.some((pattern) => matchPath(pattern, pathname));
  return (
    <>
      {inGame ? null : <MessengerFab />}
      <MessengerDrawer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MessengerProvider>
          <AppRoutes />
          <SessionWarningModal />
          <MessengerShell />
        </MessengerProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
