import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import Characters from '../pages/Characters';
import Sessions from '../pages/Sessions';
import ForgotPassword from '../pages/ForgotPassword';
import Landing from '../pages/Landing';
import Campaign from '../pages/Campaign';
import CampaignOwner from '../pages/CampaignOwner';
import CharacterSheet from '../pages/CharacterSheet';
import Profile from '../pages/Profile';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  useEffect(() => {
    console.log("PrivateRoute: user =", user, "loading =", loading, "location =", location.pathname);
  }, [user, loading, location]);
  if (loading) { return <div>Carregando...</div>; }
  if (!user) { return <Navigate to="/login" state={{ from: location }} replace />; }
  return <>{children};</>; 
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Landing page pública */}
      <Route path="/" element={<Landing />} />
      {/* Rotas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      {/* Rotas protegidas */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/campaigns/:id" element={<PrivateRoute><Campaign /></PrivateRoute>} />
      <Route path="/campaigns/:id/manage" element={<PrivateRoute><CampaignOwner /></PrivateRoute>} />
      <Route path="/characters/new" element={<PrivateRoute><CharacterSheet /></PrivateRoute>} />
      <Route path="/characters/:id" element={<PrivateRoute><CharacterSheet /></PrivateRoute>} />
      <Route path="/characters" element={<PrivateRoute><Characters /></PrivateRoute>} />
      <Route path="/sessions" element={<PrivateRoute><Sessions /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      {/* Rota 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
} 