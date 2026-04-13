import React, { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import AuthPage from './components/AuthPage';
import AnalyzerTab from './components/AnalyzerTab';
import InspireTab from './components/InspireTab';
import HistoryPage from './components/HistoryPage';

const TABS = [
  { id: 'analyzer', label: 'Resume Analyzer' },
  { id: 'inspire', label: 'Resume Inspiration' },
];

function Main() {
  const { isLoggedIn, email, logout } = useAuth();
  const [tab, setTab] = useState('analyzer');
  const [showHistory, setShowHistory] = useState(false);

  if (!isLoggedIn) return <AuthPage />;

  if (showHistory) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header email={email} logout={logout} onHistory={() => setShowHistory(true)} showHistoryBtn={false} />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <HistoryPage onBack={() => setShowHistory(false)} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header email={email} logout={logout} onHistory={() => setShowHistory(true)} showHistoryBtn={true} />

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Tab navigation */}
        <div className="flex rounded-xl bg-white border border-gray-200 p-1 mb-6 shadow-sm">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6">
          {tab === 'analyzer' && <AnalyzerTab />}
          {tab === 'inspire' && <InspireTab />}
        </div>
      </main>
    </div>
  );
}

function Header({ email, logout, onHistory, showHistoryBtn }) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900 text-base">Resume Fit Analyzer</span>
        </div>
        <div className="flex items-center gap-2">
          {showHistoryBtn && (
            <button
              onClick={onHistory}
              className="text-sm text-gray-500 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              History
            </button>
          )}
          <div className="hidden sm:block text-xs text-gray-400 truncate max-w-[140px]">{email}</div>
          <button
            onClick={logout}
            className="text-sm text-gray-500 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Main />
    </AuthProvider>
  );
}
