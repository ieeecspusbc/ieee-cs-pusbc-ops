import React, { useState } from 'react';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { OpsProvider, useOps } from './context/OpsContext';
import { CommitteePage } from './pages/CommitteePage';
import { CreativeSocialPage } from './pages/CreativeSocialPage';
import { DeskPage } from './pages/DeskPage';
import { EventsPage } from './pages/EventsPage';
import { FinancePage } from './pages/FinancePage';
import { IssuesNotesPage } from './pages/IssuesNotesPage';
import { LoginPage } from './pages/LoginPage';
import { MeetingsPage } from './pages/MeetingsPage';
import type { AppTab } from './types';

const WorkspaceRouter: React.FC = () => {
  const { mode, loading, currentUser } = useOps();
  const [activeTab, setActiveTab] = useState<AppTab>('desk');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fb]">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full border-4 border-[#f39c12] border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading IEEE CS PUSBC Ops Hub...</p>
        </div>
      </div>
    );
  }

  if (mode === 'live' && (!currentUser || currentUser.status === 'pending')) {
    return <LoginPage />;
  }

  return (
    <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'desk' && <DeskPage onNavigate={setActiveTab} />}
      {activeTab === 'meetings' && <MeetingsPage />}
      {activeTab === 'events' && <EventsPage />}
      {activeTab === 'creative' && <CreativeSocialPage />}
      {activeTab === 'finance' && <FinancePage />}
      {activeTab === 'issues' && <IssuesNotesPage />}
      {activeTab === 'committee' && <CommitteePage />}
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <OpsProvider>
        <WorkspaceRouter />
      </OpsProvider>
    </ErrorBoundary>
  );
}
