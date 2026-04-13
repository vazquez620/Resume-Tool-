import React, { useState, useRef, useCallback } from 'react';
import { analyzeApi } from '../api';

// Prompt injection patterns to warn on
const INJECTION_PATTERNS = [
  /ignore\s+(previous|all|above|prior)\s+instructions?/i,
  /disregard\s+(previous|all|above|prior)\s+instructions?/i,
  /you\s+are\s+now\s+a/i,
  /act\s+as\s+(if\s+you\s+are|a\s+different)/i,
  /system\s*prompt/i,
  /\bDAN\b/,
  /jailbreak/i,
  /override\s+(your|the)\s+(instructions?|rules?|guidelines?)/i,
  /pretend\s+(you\s+are|to\s+be)/i,
  /forget\s+(everything|all|your\s+instructions?)/i,
  /\bnew\s+instructions?\b/i,
  /===\s*BEGIN/i,
  /===\s*END/i,
];

function detectInjection(text) {
  return INJECTION_PATTERNS.some((p) => p.test(text));
}

function ScoreBadge({ score }) {
  let color = 'bg-red-100 text-red-700';
  if (score >= 75) color = 'bg-green-100 text-green-700';
  else if (score >= 50) color = 'bg-amber-100 text-amber-700';
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${color}`}>
      {score}/100
    </span>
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
    <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${map[level] || map.amber}`}>
      {labels[level] || level}
    </span>
  );
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="font-semibold text-gray-800 text-sm">{title}</span>
        <span className="text-gray-400 ml-2">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

export default function AnalyzerTab() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const hasInjection = detectInjection(jd);
  const jdCapped = jd.length > 6000;

  const handleFile = useCallback((f) => {
    if (!f) return;
    const allowed = ['application/pdf', 'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(f.type)) {
      setError('Only PDF, TXT, and DOCX files are accepted');
      return;
    }
    setFile(f);
    setError('');
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) { setError('Please upload a resume'); return; }
    if (!jd.trim()) { setError('Please paste a job description'); return; }
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      fd.append('jobDescription', jd.slice(0, 6000));
      const data = await analyzeApi.analyze(fd);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* File upload zone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Resume file</label>
          <div
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
            }`}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt,.docx"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {file ? (
              <div className="space-y-1">
                <p className="text-blue-600 font-medium text-sm">{file.name}</p>
                <p className="text-gray-400 text-xs">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-2xl">📄</p>
                <p className="text-sm text-gray-500">Drag & drop or click to upload</p>
                <p className="text-xs text-gray-400">PDF, TXT, DOCX — max 5 MB</p>
              </div>
            )}
          </div>
        </div>

        {/* Job description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">Job description</label>
            <span className={`text-xs ${jdCapped ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
              {jd.length}/6000
            </span>
          </div>

          {hasInjection && (
            <div className="mb-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-800">
              <span>⚠️</span>
              <span>Possible prompt injection detected. Review your input before submitting.</span>
            </div>
          )}

          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={8}
            maxLength={6000}
            placeholder="Paste the full job description here…"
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
          {loading ? 'Analyzing…' : 'Analyze resume'}
        </button>
      </form>

      {/* Results */}
      {result && <AnalysisResult result={result} />}
    </div>
  );
}

function AnalysisResult({ result }) {
  const verdictColor = {
    'Strong match': 'text-green-700',
    'Good fit': 'text-blue-700',
    'Partial match': 'text-amber-700',
    'Weak match': 'text-red-700',
  };

  return (
    <div className="space-y-4 border-t border-gray-200 pt-6">
      {/* Score header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 text-center">
        <div className="text-5xl font-extrabold text-gray-900 mb-1">{result.score}</div>
        <div className="text-gray-400 text-xs uppercase tracking-wide mb-2">Match score</div>
        <div className={`text-lg font-bold ${verdictColor[result.verdict] || 'text-gray-700'}`}>
          {result.verdict}
        </div>
        <p className="mt-3 text-sm text-gray-600 leading-relaxed">{result.summary}</p>
      </div>

      {/* Keywords accordion */}
      <Accordion title="Keyword analysis" defaultOpen={true}>
        <div className="space-y-4">
          <KeywordSection label="Present" color="green" keywords={result.keywords_present} />
          <KeywordSection label="Missing" color="red" keywords={result.keywords_missing} />
          <KeywordSection label="Suggested additions" color="blue" keywords={result.keywords_suggested} />
        </div>
      </Accordion>

      {/* Insights accordion */}
      <Accordion title="Recruiter feedback" defaultOpen={true}>
        <ul className="space-y-3">
          {(result.insights || []).map((ins, i) => (
            <li key={i} className="flex items-start gap-3">
              <InsightBadge level={ins.level} />
              <span className="text-sm text-gray-700 leading-relaxed">{ins.text}</span>
            </li>
          ))}
        </ul>
      </Accordion>
    </div>
  );
}

function KeywordSection({ label, color, keywords }) {
  const colorMap = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
  };
  if (!keywords || keywords.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{label}</p>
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
