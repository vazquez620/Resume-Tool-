import React, { useState, useEffect } from 'react';
import { historyApi } from '../api';

function ScoreBadge({ score }) {
  let color = 'bg-red-100 text-red-700';
  if (score >= 75) color = 'bg-green-100 text-green-700';
  else if (score >= 50) color = 'bg-amber-100 text-amber-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${color}`}>
      {score}
    </span>
  );
}

export default function HistoryPage({ onBack }) {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    historyApi.list()
      .then((data) => setAnalyses(data.analyses))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function loadDetail(id) {
    setDetailLoading(true);
    try {
      const data = await historyApi.get(id);
      setSelected(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailLoading(false);
    }
  }

  if (selected) {
    return <HistoryDetail item={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1"
        >
          ← Back
        </button>
        <h2 className="text-lg font-bold text-gray-900">Analysis history</h2>
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-400">Loading history…</div>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {!loading && analyses.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-3">📋</p>
          <p>No analyses yet. Analyze a resume to get started.</p>
        </div>
      )}

      <ul className="space-y-3">
        {analyses.map((a) => (
          <li key={a.id}>
            <button
              onClick={() => loadDetail(a.id)}
              disabled={detailLoading}
              className="w-full text-left bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ScoreBadge score={a.score} />
                  <span className="text-sm font-medium text-gray-700 truncate">
                    {a.verdict}
                  </span>
                </div>
                <span className="text-xs text-gray-400 shrink-0">
                  {new Date(a.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-gray-500 truncate">{a.job_description_snippet}</p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HistoryDetail({ item, onBack }) {
  const r = item.full_result;
  const verdictColor = {
    'Strong match': 'text-green-700',
    'Good fit': 'text-blue-700',
    'Partial match': 'text-amber-700',
    'Weak match': 'text-red-700',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1"
        >
          ← History
        </button>
        <span className="text-xs text-gray-400">
          {new Date(item.created_at).toLocaleString()}
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 text-center">
        <div className="text-5xl font-extrabold text-gray-900 mb-1">{r.score}</div>
        <div className="text-gray-400 text-xs uppercase tracking-wide mb-2">Match score</div>
        <div className={`text-lg font-bold ${verdictColor[r.verdict] || 'text-gray-700'}`}>
          {r.verdict}
        </div>
        <p className="mt-3 text-sm text-gray-600 leading-relaxed">{r.summary}</p>
      </div>

      {/* Keywords */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
        <h3 className="font-semibold text-gray-800">Keywords</h3>
        <KeySection label="Present" color="green" keywords={r.keywords_present} />
        <KeySection label="Missing" color="red" keywords={r.keywords_missing} />
        <KeySection label="Suggested" color="blue" keywords={r.keywords_suggested} />
      </div>

      {/* Insights */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="font-semibold text-gray-800">Recruiter feedback</h3>
        {(r.insights || []).map((ins, i) => (
          <div key={i} className="flex items-start gap-3">
            <InsightBadge level={ins.level} />
            <span className="text-sm text-gray-700">{ins.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InsightBadge({ level }) {
  const map = {
    red: 'bg-red-100 text-red-700 border-red-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    green: 'bg-green-100 text-green-700 border-green-200',
  };
  const labels = { red: 'Critical', amber: 'Improve', green: 'Great' };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${map[level] || map.amber} shrink-0`}>
      {labels[level] || level}
    </span>
  );
}

function KeySection({ label, color, keywords }) {
  const colorMap = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
  };
  if (!keywords || keywords.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {keywords.map((kw) => (
          <span key={kw} className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorMap[color]}`}>
            {kw}
          </span>
        ))}
      </div>
    </div>
  );
}
