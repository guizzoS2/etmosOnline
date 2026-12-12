
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MessengerProvider } from './contexts/MessengerContext';
import AppRoutes from './routes';
import SessionWarningModal from './components/SessionWarningModal';
import MessengerDrawer, { MessengerFab } from './components/messenger/MessengerDrawer';

function MessengerShell() {
  const { user } = useAuth();
  const isAdmin = Boolean((user as { isAdmin?: boolean } | null)?.isAdmin);
  if (!user || isAdmin) return null;
  return (
    <>
      <MessengerFab />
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
