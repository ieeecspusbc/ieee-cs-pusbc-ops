import React, { useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { OpsProvider, useOps } from './context/OpsContext';
import { EventsPage } from './pages/EventsPage';
import { LedgerPage } from './pages/LedgerPage';
import { LoginPage } from './pages/LoginPage';
import { MailStudioPage } from './pages/MailStudioPage';
import { MinutesPage } from './pages/MinutesPage';
import { ReportsPadPage } from './pages/ReportsPadPage';
import { TodayPage } from './pages/TodayPage';
import type { AppTab, PadReport } from './types';

type DraftPad = Omit<PadReport, 'id' | 'created_at' | 'updated_at'>;

const WorkspaceRouter: React.FC = () => {
  const { mode, loading, session } = useOps();
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [padDraft, setPadDraft] = useState<DraftPad | null>(null);
  const lastAccountKey = useRef<string | null>(null);

  // Land Treasurer straight on Ledger ONLY when account changes (never on tab focus)
  useEffect(() => {
    const key = session ? `${session.email}:${session.accountType}` : null;
    if (!key || lastAccountKey.current === key) return;
    lastAccountKey.current = key;
    setActiveTab(session?.accountType === 'treasurer' ? 'ledger' : 'today');
  }, [session]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf8]">
        <div className="text-center space-y-2">
          <div className="w-9 h-9 mx-auto rounded-full border-4 border-[#f39c12] border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading IEEE CS PUSBC Studio...</p>
        </div>
      </div>
    );
  }

  if (mode === 'live' && !session) {
    return <LoginPage />;
  }

  const handleSendToPad = (draft: DraftPad) => {
    setPadDraft(draft);
    setActiveTab('reports');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'today' && <TodayPage onNavigate={setActiveTab} />}
      {activeTab === 'events' && <EventsPage onSendToPad={handleSendToPad} />}
      {activeTab === 'minutes' && <MinutesPage onSendToPad={handleSendToPad} />}
      {activeTab === 'mail' && <MailStudioPage onSendToPad={handleSendToPad} />}
      {activeTab === 'reports' && (
        <ReportsPadPage incomingDraft={padDraft} onConsumeDraft={() => setPadDraft(null)} />
      )}
      {activeTab === 'ledger' && <LedgerPage onSendToPad={handleSendToPad} />}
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
