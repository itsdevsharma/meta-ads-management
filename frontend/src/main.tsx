import React from 'react'; import ReactDOM from 'react-dom/client'; import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'; import { AuthProvider, useAuth } from './state/auth'; import { AuthPage } from './pages/AuthPage'; import { Dashboard } from './layouts/Dashboard'; import './index.css';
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
function Protected() { const {user,loading}=useAuth(); if (loading) return <div className="p-6 text-sm text-slate-500">Loading session…</div>; return user?<Dashboard/>:<Navigate to="/login" replace/>; }
function ProtectedMeta() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<MetaPage/>:<Navigate to="/login" replace/>; }
function ProtectedAnalytics() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<AnalyticsPage/>:<Navigate to="/login" replace/>; }
function ProtectedBusinessProfile() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<BusinessProfilePage/>:<Navigate to="/login" replace/>; }
function ProtectedAi() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<AiAssistantPage/>:<Navigate to="/login" replace/>; }
function ProtectedCampaignDrafts() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<CampaignDraftsPage/>:<Navigate to="/login" replace/>; }
function ProtectedBrandKits() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<BrandKitsPage/>:<Navigate to="/login" replace/>; }
function ProtectedCreativeBriefs() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<CreativeBriefsPage/>:<Navigate to="/login" replace/>; }
function ProtectedLearning() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<LearningPage/>:<Navigate to="/login" replace/>; }
function ProtectedAutonomy() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<AutonomyPage/>:<Navigate to="/login" replace/>; }
function ProtectedResearch() { const {user,loading}=useAuth(); if(loading) return <div className="p-6">Loading session…</div>; return user?<ResearchPage/>:<Navigate to="/login" replace/>; }
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><AuthProvider><Routes><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage register/>}/><Route path="/meta" element={<ProtectedMeta/>}/><Route path="/analytics" element={<ProtectedAnalytics/>}/><Route path="/business-profile" element={<ProtectedBusinessProfile/>}/><Route path="/ai" element={<ProtectedAi/>}/><Route path="/campaign-drafts" element={<ProtectedCampaignDrafts/>}/><Route path="/brand-kits" element={<ProtectedBrandKits/>}/><Route path="/creative-briefs" element={<ProtectedCreativeBriefs/>}/><Route path="/learning" element={<ProtectedLearning/>}/><Route path="/autonomy" element={<ProtectedAutonomy/>}/><Route path="/research" element={<ProtectedResearch/>}/><Route path="/*" element={<Protected/>}/></Routes></AuthProvider></BrowserRouter></React.StrictMode>);
