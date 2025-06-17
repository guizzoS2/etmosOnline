import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// ---=== Page Imports ===---

// New Authentication Pages
import NewLogin from '../pages/NewLogin';
import NewRegister from '../pages/NewRegister';
import NewForgotPassword from '../pages/NewForgotPassword';

// New Main Pages
import NewLanding from '../pages/NewLanding';
import NewDashboard from '../pages/NewDashboard';
import NewProfile from '../pages/NewProfile';

// Campaign Pages
import NewCampaign from '../pages/NewCampaign';
import NewCampaignManage from '../pages/NewCampaignManage';

// Character Pages
import NewCharacterSheet from '../pages/NewCharacterSheet';

// Bestiary Pages
import NewBestiary from '../pages/NewBestiary';
import NewCreatureSheet from '../pages/NewCreatureSheet';
import NewCreatureForm from '../pages/NewCreatureForm';
import CampaignCreatureSheet from '../pages/CampaignCreatureSheet';

// Admin Pages
import NewAdminDashboard from '../pages/NewAdminDashboard';

// ---=== Helper Components ===---

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center h-screen bg-[#0D0B14]">
      <div className="text-white text-xl">Carregando...</div>
    </div>
  );
}

const AdminOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!(user as any).isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const RegularUserRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if ((user as any).isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

const SmartRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Smart redirect based on user type
  if ((user as any).isAdmin) {
    return <Navigate to="/admin" replace />;
  } else {
    return <Navigate to="/dashboard" replace />;
  }
};

// ---=== Main Router ===---

const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<NewLanding />} />
        <Route path="/login" element={<NewLogin />} />
        <Route path="/register" element={<NewRegister />} />
        <Route path="/forgot-password" element={<NewForgotPassword />} />

        {/* Admin Routes (Admin Only) */}
        <Route path="/admin" element={<AdminOnlyRoute><NewAdminDashboard /></AdminOnlyRoute>} />

        {/* Main App Routes (Regular Users Only) */}
        <Route path="/dashboard" element={<RegularUserRoute><NewDashboard /></RegularUserRoute>} />
        <Route path="/profile" element={<RegularUserRoute><NewProfile /></RegularUserRoute>} />
        <Route path="/characters/:characterId" element={<RegularUserRoute><NewCharacterSheet /></RegularUserRoute>} />
        <Route path="/characters/new" element={<RegularUserRoute><NewCharacterSheet /></RegularUserRoute>} />
        <Route path="/campaigns/:campaignId" element={<RegularUserRoute><NewCampaign /></RegularUserRoute>} />
        <Route path="/campaigns/:campaignId/manage" element={<RegularUserRoute><NewCampaignManage /></RegularUserRoute>} />
        
        {/* Bestiary Routes */}
        <Route path="/bestiary" element={<RegularUserRoute><NewBestiary /></RegularUserRoute>} />
        <Route path="/bestiary/new" element={<RegularUserRoute><NewCreatureForm /></RegularUserRoute>} />
        <Route path="/bestiary/:id" element={<RegularUserRoute><NewCreatureSheet /></RegularUserRoute>} />
        <Route path="/bestiary/:id/edit" element={<RegularUserRoute><NewCreatureForm /></RegularUserRoute>} />

        {/* Campaign Creature Sheet */}
        <Route path="/campaigns/:campaignId/creatures/:creatureId" element={<RegularUserRoute><CampaignCreatureSheet /></RegularUserRoute>} />

        {/* Catch-all redirects based on user type */}
        <Route path="*" element={<SmartRedirect />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes; 