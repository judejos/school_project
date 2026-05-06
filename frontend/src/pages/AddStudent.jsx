import { useState } from 'react';
import { UserPlus, User, Hash, Bus, GraduationCap, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import API from '../api/axios';

const BUS_OPTIONS  = ['Bus 1', 'Bus 2', 'Bus 3', 'Bus 4', 'Bus 5'];
const CLASS_OPTIONS = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);

const INITIAL = { name: '', studentId: '', busNumber: '', class: '', parentNumber: '' };

export default function AddStudent() {
  const [form, setForm]       = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError]     = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const res = await API.post('/add-student', form);
      if (res.data.success) {
        setSuccess(`✅ Student "${form.name}" added successfully!`);
        setForm(INITIAL);
      }
    } catch (err) {
      setError(err.message || 'Failed to add student');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="page-title flex items-center gap-2">
          <UserPlus className="w-7 h-7 text-blue-500" />
          Add New Student
        </h1>
        <p className="page-subtitle">Register a student here. Student ID will become the NFC UID in Phase 2.</p>
      </div>

      <div className="card">
        {/* Success */}
        {success && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 mb-6 text-sm animate-fade-in">
            <CheckCircle className="w-4 h-4 shrink-0" />
            {success}
          </div>
        )}
        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Arjun Kumar"
                required
                className="form-input pl-10"
              />
            </div>
          </div>

          {/* Student ID */}
          <div>
            <label htmlFor="studentId" className="block text-sm font-medium text-slate-700 mb-1">
              Student ID
              <span className="ml-2 text-xs text-blue-500 font-normal bg-blue-50 px-2 py-0.5 rounded-full">
                Phase 2 → NFC Card UID
              </span>
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="studentId"
                name="studentId"
                type="text"
                value={form.studentId}
                onChange={handleChange}
                placeholder="e.g. STU001 (or NFC UID in Phase 2)"
                required
                className="form-input pl-10"
              />
            </div>
          </div>

          {/* Bus Number & Class — side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="busNumber" className="block text-sm font-medium text-slate-700 mb-1.5">Bus Number</label>
              <div className="relative">
                <Bus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  id="busNumber"
                  name="busNumber"
                  value={form.busNumber}
                  onChange={handleChange}
                  required
                  className="form-input pl-10 appearance-none"
                >
                  <option value="">Select bus</option>
                  {BUS_OPTIONS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="class" className="block text-sm font-medium text-slate-700 mb-1.5">Class</label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  id="class"
                  name="class"
                  value={form.class}
                  onChange={handleChange}
                  required
                  className="form-input pl-10 appearance-none"
                >
                  <option value="">Select class</option>
                  {CLASS_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Parent Number */}
          <div>
            <label htmlFor="parentNumber" className="block text-sm font-medium text-slate-700 mb-1.5">
              Parent WhatsApp Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="parentNumber"
                name="parentNumber"
                type="tel"
                maxLength={10}
                value={form.parentNumber}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                required
                className="form-input pl-10"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1 ml-1">SMS alerts will be sent to this number</p>
          </div>

          <button
            id="add-student-btn"
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 text-base mt-2"
          >
            {loading ? <span className="spinner" /> : <UserPlus className="w-5 h-5" />}
            {loading ? 'Adding Student…' : 'Add Student'}
          </button>
        </form>
      </div>
    </div>
  );
}
