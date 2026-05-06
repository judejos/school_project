import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Activity, Zap, ScanLine, UserPlus,
  CheckCircle, XCircle, Clock, TrendingUp
} from 'lucide-react';
import API from '../api/axios';

const STATUS_META = {
  IN_MORNING:  { label: 'IN Morning',  cls: 'badge-morning',  icon: '🌅' },
  OUT_SCHOOL:  { label: 'OUT School',  cls: 'badge-school',   icon: '🏫' },
  IN_EVENING:  { label: 'IN Evening',  cls: 'badge-evening',  icon: '🌆' },
  OUT_HOME:    { label: 'OUT Home',    cls: 'badge-home',     icon: '🏠' },
};

const formatTime = (ts) =>
  new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData]       = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [dashRes, stdRes] = await Promise.all([
        API.get('/dashboard'),
        API.get('/students')
      ]);
      setData(dashRes.data.data);
      setStudents(stdRes.data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="spinner !border-blue-200 !border-t-blue-500 !w-8 !h-8" style={{ width: 32, height: 32, borderWidth: 3 }} />
          <p className="text-slate-500 text-sm">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <TrendingUp className="w-7 h-7 text-blue-500" />
            Dashboard
          </h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button onClick={fetchDashboard} className="btn-secondary text-sm py-2 px-4">
          <Activity className="w-4 h-4" /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {/* Total Students */}
        <div className="stat-card bg-gradient-to-br from-blue-500 to-blue-600">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-100 text-xs font-medium uppercase tracking-wider">Total Students</p>
              <p className="text-4xl font-bold mt-2 font-display">{data?.totalStudents ?? '—'}</p>
              <p className="text-blue-200 text-xs mt-1">Registered in system</p>
            </div>
            <div className="bg-white/20 p-3 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
        </div>

        {/* Today's Scans */}
        <div className="stat-card bg-gradient-to-br from-emerald-500 to-green-600">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-emerald-100 text-xs font-medium uppercase tracking-wider">Today's Scans</p>
              <p className="text-4xl font-bold mt-2 font-display">{data?.todayAttendance ?? '—'}</p>
              <p className="text-emerald-200 text-xs mt-1">Attendance records today</p>
            </div>
            <div className="bg-white/20 p-3 rounded-xl">
              <ScanLine className="w-6 h-6" />
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
        </div>

        {/* Active System */}
        <div className="stat-card bg-gradient-to-br from-violet-500 to-purple-600">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-violet-100 text-xs font-medium uppercase tracking-wider">System Status</p>
              <p className="text-4xl font-bold mt-2 font-display">Active</p>
              <p className="text-violet-200 text-xs mt-1">SMS alerts enabled</p>
            </div>
            <div className="bg-white/20 p-3 rounded-xl">
              <Zap className="w-6 h-6" />
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <button
          id="quick-attendance"
          onClick={() => navigate('/attendance')}
          className="btn-primary py-4 text-base justify-start px-6"
        >
          <ScanLine className="w-5 h-5" />
          Mark Attendance
        </button>
        <button
          id="quick-add-student"
          onClick={() => navigate('/add-student')}
          className="btn-secondary py-4 text-base justify-start px-6"
        >
          <UserPlus className="w-5 h-5" />
          Add New Student
        </button>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-lg font-bold text-slate-800 font-display mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-500" />
          Recent Activity
          <span className="ml-auto text-xs font-normal text-slate-400">Last 10 scans today</span>
        </h2>

        {!data?.recentLogs?.length ? (
          <div className="text-center py-12 text-slate-400">
            <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No attendance records today yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Student</th>
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Status</th>
                  <th className="text-center py-3 px-2 text-slate-500 font-medium">Scan</th>
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Time</th>
                  <th className="text-center py-3 px-2 text-slate-500 font-medium">SMS</th>
                </tr>
              </thead>
              <tbody>
                {data.recentLogs.map((log) => {
                  const meta = STATUS_META[log.status] || {};
                  return (
                    <tr key={log._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-2 font-medium text-slate-700">{log.studentName}</td>
                      <td className="py-3 px-2">
                        <span className={`badge ${meta.cls}`}>
                          {meta.icon} {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center text-slate-500">
                        {log.scanNumber}/4
                      </td>
                      <td className="py-3 px-2 text-slate-500">{formatTime(log.timestamp)}</td>
                      <td className="py-3 px-2 text-center">
                        {log.smsSent
                          ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" />
                          : <XCircle className="w-4 h-4 text-red-400 mx-auto" />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Registered Students */}
      <div className="card mt-8">
        <h2 className="text-lg font-bold text-slate-800 font-display mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-500" />
          All Registered Students
          <span className="ml-auto text-xs font-normal text-slate-400">Total: {students.length}</span>
        </h2>

        {!students?.length ? (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No students registered yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Name</th>
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">ID / NFC</th>
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Class</th>
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Bus</th>
                  <th className="text-left py-3 px-2 text-slate-500 font-medium">Parent No.</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-2 font-medium text-slate-700">{student.name}</td>
                    <td className="py-3 px-2"><span className="font-mono text-xs text-slate-500 bg-slate-100 rounded px-2 py-1">{student.studentId}</span></td>
                    <td className="py-3 px-2 text-slate-600">{student.class}</td>
                    <td className="py-3 px-2 text-slate-600">{student.busNumber}</td>
                    <td className="py-3 px-2 text-slate-600">{student.parentNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
