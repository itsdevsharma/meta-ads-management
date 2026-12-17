import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './state/auth';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './layouts/Dashboard';
import { WorkspaceShell } from './layouts/WorkspaceShell';
import { MetaPage } from './pages/MetaPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BusinessProfilePage } from './pages/BusinessProfilePage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { CampaignDraftsPage } from './pages/CampaignDraftsPage';
import { BrandKitsPage } from './pages/BrandKitsPage';
import { CreativeBriefsPage } from './pages/CreativeBriefsPage';
import { LearningPage } from './pages/LearningPage';
import { AutonomyPage } from './pages/AutonomyPage';
import { ResearchPage } from './pages/ResearchPage';
import { ShadowPage } from './pages/ShadowPage';
import './index.css';

function Protected() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <p role="status" className="session-loading">
        Loading workspace…
      </p>
    );
  return user ? <WorkspaceShell /> : <Navigate to="/login" replace />;
}
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage key="login" />} />
          <Route
            path="/register"
            element={<AuthPage key="register" register />}
          />
          <Route element={<Protected />}>
            <Route index element={<Dashboard />} />
            <Route path="meta" element={<MetaPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="business-profile" element={<BusinessProfilePage />} />
            <Route path="ai" element={<AiAssistantPage />} />
            <Route path="campaign-drafts" element={<CampaignDraftsPage />} />
            <Route path="brand-kits" element={<BrandKitsPage />} />
            <Route path="creative-briefs" element={<CreativeBriefsPage />} />
            <Route path="learning" element={<LearningPage />} />
            <Route path="autonomy" element={<AutonomyPage />} />
            <Route path="research" element={<ResearchPage />} />
            <Route path="shadow" element={<ShadowPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
