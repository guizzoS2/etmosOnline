
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AdminProvider } from './contexts/AdminContext';
import AppRoutes from './routes';
import SessionWarningModal from './components/SessionWarningModal';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminProvider>
          <AppRoutes />
          <SessionWarningModal />
        </AdminProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
