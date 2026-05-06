import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ScanLine, CheckCircle, XCircle, AlertCircle,
  Bus, Clock, User, Zap, History, WifiOff
} from 'lucide-react';
import API from '../api/axios';

/* ── Scan step config ──────────────────────────────────────────── */
const SCAN_STEPS = [
  { status: 'IN_MORNING',  label: 'Boarded Van',     icon: '🌅', color: 'bg-emerald-500',   light: 'bg-emerald-50 border-emerald-200',  text: 'text-emerald-700'  },
  { status: 'OUT_SCHOOL',  label: 'Reached School',  icon: '🏫', color: 'bg-orange-500',    light: 'bg-orange-50  border-orange-200',   text: 'text-orange-700'   },
  { status: 'IN_EVENING',  label: 'Boarded Van Home',icon: '🌆', color: 'bg-blue-500',      light: 'bg-blue-50    border-blue-200',     text: 'text-blue-700'     },
  { status: 'OUT_HOME',    label: 'Reached Home',    icon: '🏠', color: 'bg-violet-500',    light: 'bg-violet-50  border-violet-200',   text: 'text-violet-700'   },
];

const stepFor = (status) => SCAN_STEPS.find(s => s.status === status) || SCAN_STEPS[0];

const fmt = (ts) => {
  if (!ts) return '—';
  return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

/* ── Component ─────────────────────────────────────────────────── */
export default function Attendance() {
  const [buffer, setBuffer]         = useState('');      // accumulates keystrokes from scanner
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState(null);    // latest success
  const [error, setError]           = useState('');
  const [scanning, setScanning]     = useState(false);   // flash animation
  const [recentScans, setRecentScans] = useState([]);    // last-5 log
  const [lastRaw, setLastRaw]       = useState('');      // raw id shown briefly

  const hiddenRef = useRef(null);   // invisible input always focused
  const timerRef  = useRef(null);   // auto-clear buffer timer

  /* Keep hidden input always focused so scanner keystrokes are captured */
  const refocus = useCallback(() => {
    if (hiddenRef.current) hiddenRef.current.focus();
  }, []);

  useEffect(() => {
    refocus();
    window.addEventListener('click', refocus);
    window.addEventListener('touchend', refocus);
    return () => {
      window.removeEventListener('click', refocus);
      window.removeEventListener('touchend', refocus);
    };
  }, [refocus]);

  /* Submit attendance to backend */
  const submit = useCallback(async (studentId) => {
    if (!studentId.trim() || loading) return;
    setLoading(true);
    setScanning(true);
    setResult(null);
    setError('');
    setLastRaw(studentId.trim());

    setTimeout(() => setScanning(false), 900);

    try {
      const res = await API.post('/attendance', { studentId: studentId.trim() });
      if (res.data.success) {
        const data = res.data.data;
        setResult(data);
        setRecentScans(prev => [
          { ...data, scannedAt: new Date() },
          ...prev.slice(0, 4),
        ]);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Something went wrong';
      setError(msg);
    } finally {
      setLoading(false);
      setBuffer('');
      refocus();
    }
  }, [loading, refocus]);

  /* Listen for barcode scanner keystrokes on the hidden input */
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      // Barcode scanners always send Enter at the end
      clearTimeout(timerRef.current);
      const id = buffer.trim();
      setBuffer('');
      if (id) submit(id);
      return;
    }
    // Accumulate printable characters
    if (e.key.length === 1) {
      setBuffer(prev => {
        const next = prev + e.key;
        // Auto-submit safety: if we get a long string quickly (scanner), submit
        return next;
      });
      // Reset idle timer — if no Enter comes in 300ms, try submitting anyway
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setBuffer(prev => {
          if (prev.trim().length > 2) submit(prev.trim());
          return '';
        });
      }, 350);
    }
  }, [buffer, submit]);

  const handleReset = () => {
    setResult(null);
    setError('');
    setBuffer('');
    refocus();
  };

  const currentStep = result ? stepFor(result.status) : null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 animate-fade-in" onClick={refocus}>

      {/* ── Invisible capture input ─────────────────────────────── */}
      <input
        ref={hiddenRef}
        id="barcode-capture"
        type="text"
        value={buffer}
        onChange={() => {}} // controlled via keydown
        onKeyDown={handleKeyDown}
        onBlur={refocus}
        aria-hidden="true"
        tabIndex={-1}
        style={{
          position: 'fixed', top: '-9999px', left: '-9999px',
          width: 1, height: 1, opacity: 0, pointerEvents: 'none',
        }}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="page-title flex items-center gap-2">
          <ScanLine className="w-7 h-7 text-blue-500" />
          Barcode Attendance
        </h1>
        <p className="page-subtitle">
          Point the barcode scanner at any student ID card — attendance is recorded instantly.
        </p>
      </div>

      {/* ── Scanner Ready Card ──────────────────────────────────── */}
      <div className={`card mb-6 transition-all duration-300 ${scanning ? 'ring-4 ring-blue-400 ring-offset-2 shadow-lg' : ''}`}>
        <div className="flex flex-col items-center py-6 gap-4">

          {/* Animated scan zone */}
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Outer pulse ring */}
            {!loading && (
              <span className="absolute inset-0 rounded-full border-2 border-blue-300 animate-ping opacity-40" />
            )}
            {/* Icon circle */}
            <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${
              loading   ? 'bg-amber-100'
              : scanning ? 'bg-blue-500'
              : 'bg-blue-50'
            }`}>
              {loading ? (
                <span style={{
                display: 'inline-block', width: 36, height: 36, borderRadius: '50%',
                border: '3px solid rgba(245,158,11,0.3)', borderTopColor: '#d97706',
                animation: 'spin 0.7s linear infinite',
              }} />
              ) : (
                <ScanLine className={`w-12 h-12 transition-colors ${scanning ? 'text-white' : 'text-blue-500'}`} />
              )}
            </div>
          </div>

          <div className="text-center">
            <p className={`text-lg font-bold ${loading ? 'text-amber-600' : 'text-slate-700'}`}>
              {loading ? 'Processing scan…' : '📷 Ready to Scan'}
            </p>
            <p className="text-slate-400 text-sm mt-1">
              {loading
                ? `Reading card: ${lastRaw}`
                : 'Scan any student barcode card using Barcode to PC (HID Keyboard mode)'}
            </p>
          </div>

          {/* Live buffer preview (shows while typing) */}
          {buffer && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-2 flex items-center gap-2">
              <span className="inline-block w-2 h-4 bg-blue-500 animate-pulse rounded-sm" />
              <span className="font-mono text-slate-700 text-sm tracking-widest">{buffer}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Scan step legend ────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        {SCAN_STEPS.map(({ status, label, icon, color }) => (
          <div key={status} className={`${color} rounded-xl p-3 text-white text-center shadow-sm`}>
            <div className="text-xl">{icon}</div>
            <p className="text-xs font-bold mt-1 leading-tight opacity-90">{label}</p>
          </div>
        ))}
      </div>

      {/* ── Success Result ──────────────────────────────────────── */}
      {result && currentStep && (
        <div className={`card border-2 ${currentStep.light} animate-fade-in mb-5`}>
          {/* Top: Name + badge */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className={`${currentStep.color} p-2.5 rounded-xl shadow`}>
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-lg leading-tight">{result.studentName}</p>
                <p className="text-slate-500 text-xs font-mono">{result.studentId}</p>
              </div>
            </div>
            <button onClick={handleReset} className="text-slate-400 hover:text-slate-600 text-xs transition shrink-0 mt-1">
              Clear
            </button>
          </div>

          {/* Status badge */}
          <div className="mb-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold ${currentStep.light} border ${currentStep.text}`}>
              {currentStep.icon} {currentStep.label}
              <span className="opacity-60 font-normal text-xs ml-1">· Scan {result.scanNumber}/4</span>
            </span>
          </div>

          {/* Info grid: Bus + In-Time */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Bus Number */}
            <div className="bg-white border border-slate-100 rounded-xl p-3 flex items-center gap-3 shadow-sm">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Bus className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Bus No.</p>
                <p className="text-xl font-bold text-slate-800">{result.busNumber || '—'}</p>
              </div>
            </div>

            {/* In Time (morning board time) */}
            <div className="bg-white border border-slate-100 rounded-xl p-3 flex items-center gap-3 shadow-sm">
              <div className="bg-emerald-100 p-2 rounded-lg">
                <Clock className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">In Time</p>
                <p className="text-xl font-bold text-slate-800">{fmt(result.inTime)}</p>
              </div>
            </div>
          </div>

          {/* SMS status */}
          <div className="flex items-center gap-2">
            {result.smsSent
              ? <><CheckCircle className="w-4 h-4 text-emerald-500" /><span className="text-emerald-600 text-sm font-medium">SMS sent to parent</span></>
              : <><XCircle   className="w-4 h-4 text-red-400"    /><span className="text-red-500 text-sm">SMS failed — attendance saved</span></>
            }
          </div>

          {/* All 4 scans done */}
          {result.scanNumber === 4 && (
            <div className="mt-3 bg-violet-50 border border-violet-200 rounded-xl px-4 py-2.5">
              <p className="text-violet-700 text-sm font-semibold">🎉 All 4 scans completed for today!</p>
            </div>
          )}
        </div>
      )}

      {/* ── Error ───────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-4 animate-fade-in mb-5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm">Scan Failed</p>
            <p className="text-sm mt-0.5 opacity-90 break-words">{error}</p>
            <button onClick={handleReset} className="text-xs underline mt-2 opacity-75 hover:opacity-100">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* ── Recent Scans Log ─────────────────────────────────────── */}
      {recentScans.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
            <History className="w-4 h-4 text-slate-400" />
            Recent Scans (this session)
          </h2>
          <div className="space-y-2">
            {recentScans.map((s, i) => {
              const step = stepFor(s.status);
              return (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                  <span className="text-base">{step.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{s.studentName}</p>
                    <p className="text-xs text-slate-400 font-mono">{s.studentId}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 mb-0.5 justify-end">
                      <Bus className="w-3 h-3 text-slate-400" />
                      <span className="text-xs font-bold text-slate-600">{s.busNumber || '—'}</span>
                    </div>
                    <p className="text-xs text-slate-400">{fmt(s.scannedAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
