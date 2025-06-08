import React, { Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// ---=== Page Imports ===---

// Core Pages
import Home from '../pages/Landing'; // Assuming Landing.tsx is the home page
import Login from '../pages/Login';
import Signup from '../pages/Register'; // Assuming Register.tsx is the signup page
import ForgotPassword from '../pages/ForgotPassword';
import Dashboard from '../pages/Dashboard';

// Campaign Pages
import Campaign from '../pages/Campaign';
import NewCampaign from '../pages/NewCampaign';
import NewCampaignManage from '../pages/NewCampaignManage';

// Character Pages
import CharactersList from '../pages/Characters';
import CharacterSheet from '../pages/CharacterSheet';
import NewCharacterSheet from '../pages/NewCharacterSheet';

// New Dashboard
import NewDashboard from '../pages/NewDashboard';

// New Pages
import NewLanding from '../pages/NewLanding';
import NewProfile from '../pages/NewProfile';

// Admin Pages
import AdminLogin from '../pages/AdminLogin';
import AdminDashboard from '../pages/AdminDashboard';


// ---=== Helper Components ===---

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center h-screen bg-[#0D0B14]">
      <div className="text-white text-xl">Carregando...</div>
    </div>
  );
}

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};


// ---=== Main Router ===---

const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/landing" element={<Home />} /> {/* Old landing page */}
        <Route path="/" element={<NewLanding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* --- Main App Routes --- */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/campaigns/:id" element={<ProtectedRoute><Campaign /></ProtectedRoute>} />
        <Route path="/characters" element={<ProtectedRoute><CharactersList /></ProtectedRoute>} />
        <Route path="/characters/:id" element={<ProtectedRoute><CharacterSheet /></ProtectedRoute>} />
        <Route path="/characters/new" element={<ProtectedRoute><CharacterSheet /></ProtectedRoute>} />
        
        {/* --- New Redesigned Routes --- */}
        <Route path="/new-dashboard" element={<ProtectedRoute><NewDashboard /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><NewProfile /></ProtectedRoute>} />
        <Route path="/new-characters/:characterId" element={<ProtectedRoute><NewCharacterSheet /></ProtectedRoute>} />
        <Route path="/new-campaigns/:campaignId" element={<ProtectedRoute><NewCampaign /></ProtectedRoute>} />
        <Route path="/new-campaigns/:campaignId/manage" element={<ProtectedRoute><NewCampaignManage /></ProtectedRoute>} />

        {/* --- Admin Routes --- */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        
        {/* Catch-all redirects to the new dashboard */}
        <Route path="*" element={<Navigate to="/new-dashboard" />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes; 