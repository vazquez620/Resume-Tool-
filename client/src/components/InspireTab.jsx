import React, { useState } from 'react';
import { inspireApi } from '../api';

export default function InspireTab() {
  const [jobTitle, setJobTitle] = useState('');
  const [requirements, setRequirements] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!jobTitle.trim()) { setError('Please enter a job title'); return; }
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const data = await inspireApi.inspire(jobTitle, requirements);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Job title</label>
          <input
            type="text"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            maxLength={200}
            placeholder="e.g. Senior Software Engineer"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Optional requirements / context
          </label>
          <textarea
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="e.g. React, 5+ years, startup environment, remote-first…"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white rounded-xl py-3 font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Generating…' : 'Generate profile archetypes'}
        </button>
      </form>

      {result && <ArchetypeResults archetypes={result.archetypes} />}
    </div>
  );
}

function ArchetypeResults({ archetypes }) {
  if (!archetypes || archetypes.length === 0) return null;

  return (
    <div className="space-y-5 border-t border-gray-200 pt-6">
      <h3 className="font-bold text-gray-800">Candidate archetypes</h3>
      <div className="grid gap-5 sm:grid-cols-1">
        {archetypes.map((arch, i) => (
          <ArchetypeCard key={i} archetype={arch} index={i} />
        ))}
      </div>
    </div>
  );
}

function ArchetypeCard({ archetype, index }) {
  const [open, setOpen] = useState(true);
  const labels = ['The First', 'The Second', 'The Third'];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="text-left">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">
            Archetype {index + 1}
          </span>
          <h4 className="font-bold text-gray-900">{archetype.name}</h4>
        </div>
        <span className="text-gray-400">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="p-5 space-y-4">
          {/* Summary */}
          <p className="text-sm text-gray-600 leading-relaxed italic">{archetype.summary}</p>

          {/* Bullets */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Example bullet points
            </p>
            <ul className="space-y-1.5">
              {archetype.bullets.map((b, bi) => (
                <li key={bi} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Skills */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Key skills
            </p>
            <div className="flex flex-wrap gap-1.5">
              {archetype.skills.map((s) => (
                <span
                  key={s}
                  className="text-xs bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Tip */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">
              Resume tip
            </p>
            <p className="text-sm text-amber-900">{archetype.tip}</p>
          </div>
        </div>
      )}
    </div>
  );
}
