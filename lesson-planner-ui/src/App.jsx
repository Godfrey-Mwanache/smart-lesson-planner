import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Sparkles, History, AlertCircle, Printer, Trash2, LogOut, UserCheck } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const EMBLEM_URL = 'https://licdn.com';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('tcpt_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    full_name: '',
    email: '',
    school: '',
    password: '',
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const getInitialFormState = (user = currentUser) => ({
    teacher_name: user?.full_name || '',
    school: user?.school || '',
    date: new Date().toISOString().split('T')[0],
    subject: '',
    main_competence: '',
    specific_competence: '',
    main_activity: '',
    specific_activity: '',
    level: '',
    duration: '40 min',
    teaching_activities: '',
  });
  const [formData, setFormData] = useState(() => getInitialFormState());
  const [generatedLesson, setGeneratedLesson] = useState(null);
  const [savedLessons, setSavedLessons] = useState([]);
  const [showHistory, setShowHistory] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const historySectionRef = useRef(null);

  useEffect(() => {
    if (currentUser?.id) {
      fetchSavedLessons(currentUser.id);
      setFormData((prev) => ({
        ...prev,
        teacher_name: prev.teacher_name || currentUser.full_name || '',
        school: prev.school || currentUser.school || '',
      }));
    }
  }, [currentUser]);

  const fetchSavedLessons = async (userId = currentUser?.id) => {
    if (!userId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/lessons/?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setSavedLessons(Array.isArray(data) ? [...data].reverse() : []);
      }
    } catch (err) {
      console.error('Could not load saved lessons:', err);
    }
  };
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    const endpoint = authMode === 'login' ? '/login/' : '/register/';
    const payload =
      authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm;

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }

      localStorage.setItem('tcpt_user', JSON.stringify(data));
      setCurrentUser(data);
      setFormData(getInitialFormState(data));
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tcpt_user');
    setCurrentUser(null);
    setGeneratedLesson(null);
    setSavedLessons([]);
    setSuccess(false);
    setAuthForm({ full_name: '', email: '', school: '', password: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/generate-lesson/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, user_id: currentUser.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = Array.isArray(data.detail)
          ? data.detail.map((err) => `${err.loc[err.loc.length - 1]}: ${err.msg}`).join(' | ')
          : data.detail || 'Failed to generate lesson plan';
        throw new Error(errorMessage);
      }

      setGeneratedLesson(data);
      setSuccess(true);
      fetchSavedLessons(currentUser.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setGeneratedLesson(null);
    setSuccess(false);
    setError('');
    setFormData(getInitialFormState(currentUser));
  };

  const handleViewHistory = () => {
    fetchSavedLessons(currentUser.id);
    setShowHistory(true);
    setTimeout(() => {
      historySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleDeleteLesson = async (e, lessonId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this saved lesson plan?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/lessons/${lessonId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSavedLessons((prev) => prev.filter((item) => item.id !== lessonId));
        if (generatedLesson?.id === lessonId) {
          setGeneratedLesson(null);
          setSuccess(false);
        }
      } else {
        setError('Failed to delete the lesson plan from the server.');
      }
    } catch (err) {
      console.error('Error deleting lesson:', err);
      setError('Could not connect to server to delete lesson.');
    }
  };
  const renderColorBalls = (size = 11) => (
    <span className="google-dots" aria-label="Loading">
      <span className="google-dot dot-1" style={{ width: size, height: size }} />
      <span className="google-dot dot-2" style={{ width: size, height: size }} />
      <span className="google-dot dot-3" style={{ width: size, height: size }} />
      <span className="google-dot dot-4" style={{ width: size, height: size }} />
    </span>
  );

  const inputStyle = {
    width: '100%',
    padding: '9px 11px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '13.5px',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12.5px',
    fontWeight: '600',
    color: '#334155',
    marginBottom: '4px',
  };

  const cellStyle = {
    border: '1px solid #1e293b',
    padding: '10px 8px',
    verticalAlign: 'top',
    fontSize: '13px',
    lineHeight: '1.5',
  };

  if (!currentUser) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif', display: 'flex', flexDirection: 'column' }}>
        <header style={{ backgroundColor: '#6462e9', color: '#ffffff', padding: '20px 28px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
            <BookOpen size={28} />
            <h1
              style={{
                margin: 0,
                fontSize: '28px',
                fontWeight: '700',
                color: '#ffffff',
                lineHeight: '1.25',
                letterSpacing: '0.2px',
              }}
            >
              Tanzanian CBC Intelligent Lesson Planner
            </h1>
          </div>
        </header>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ width: '100%', maxWidth: '420px', backgroundColor: '#ffffff', padding: '28px', borderRadius: '14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <img
                src="https://media.licdn.com/dms/image/v2/D4D0BAQEIJ6blFU8xlQ/company-logo_200_200/B4DaBXLAvhJEAI-/0/1788168899760?e=2147483647&v=beta&t=3b9cQ28U79HRTa0n5WJWRCCllkylDfN6WL8vwEuyFog"
                alt="emblem"
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #e0e7ff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  marginBottom: '10px',
                }}
              />
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>
                {authMode === 'login' ? 'Teacher Sign In' : 'Create Teacher Account'}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
                {authMode === 'login'
                  ? 'Log in to generate and manage your CBC lesson plans'
                  : 'Register once to save your TIE-aligned lesson history'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {authMode === 'register' && (
                <>
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., J. Mwamba"
                      value={authForm.full_name}
                      onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>School Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Iyumbu Sec. School"
                      value={authForm.school}
                      onChange={(e) => setAuthForm({ ...authForm, school: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </>
              )}

              <div>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="teacher@school.ac.tz"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  style={inputStyle}
                />
              </div>

              {authError && (
                <div style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '12.5px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                style={{
                  marginTop: '6px',
                  width: '100%',
                  padding: '11px',
                  backgroundColor: '#6462e9',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14.5px',
                  fontWeight: '600',
                  cursor: authLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '13px', color: '#475569' }}>
              {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                }}
                style={{ background: 'none', border: 'none', color: '#6462e9', fontWeight: '700', cursor: 'pointer', padding: 0 }}
              >
                {authMode === 'login' ? 'Register here' : 'Sign In'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' }}>
      <style>{`
        .google-dots {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .google-dot {
          border-radius: 50%;
          display: inline-block;
          animation: googleBounce 1.2s infinite ease-in-out both, googleColorShift 2.4s infinite linear;
        }
        .dot-1 { background-color: #4285F4; animation-delay: -0.32s, 0s; }
        .dot-2 { background-color: #EA4335; animation-delay: -0.16s, -0.6s; }
        .dot-3 { background-color: #FBBC05; animation-delay: 0s, -1.2s; }
        .dot-4 { background-color: #34A853; animation-delay: 0.16s, -1.8s; }

        @keyframes googleBounce {
          0%, 80%, 100% { transform: scale(0.65) translateY(0); opacity: 0.85; }
          40% { transform: scale(1.15) translateY(-5px); opacity: 1; }
        }
        @keyframes googleColorShift {
          0%, 100% { background-color: #4285F4; }
          25% { background-color: #EA4335; }
          50% { background-color: #FBBC05; }
          75% { background-color: #34A853; }
        }
        @media (max-width: 860px) {
          .main-layout { grid-template-columns: 1fr !important; }
          .header-grid { grid-template-columns: 1fr !important; text-align: center !important; }
          .header-actions { justify-self: center !important; }
        }
        @media print {
          .no-print { display: none !important; }
          .main-layout { display: block !important; margin: 0 !important; padding: 0 !important; max-width: 100% !important; }
          .lesson-sheet { box-shadow: none !important; border: none !important; padding: 0 !important; }
          body { background: #ffffff !important; }
        }
      `}</style>

      <header
        className="no-print"
        style={{
          backgroundColor: '#6462e9',
          color: '#ffffff',
          padding: '20px 32px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        }}
      >
        <div
          className="header-grid"
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#e0e7ff' }}>
            <UserCheck size={17} />
            <span>{currentUser.full_name}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', textAlign: 'center' }}>
            <BookOpen size={30} style={{ flexShrink: 0 }} />
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: '28px',
                  fontWeight: '700',
                  color: '#ffffff',
                  lineHeight: '1.25',
                  letterSpacing: '0.2px',
                }}
              >
                Tanzanian CBC Intelligent Lesson Planner
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: '#dbeafe' }}>
                Generate TIE-aligned, TPACK-integrated competence-based lesson plans
              </p>
            </div>
          </div>

          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px', justifySelf: 'end' }}>
            <img
              src="https://media.licdn.com/dms/image/v2/D4D0BAQEIJ6blFU8xlQ/company-logo_200_200/B4DaBXLAvhJEAI-/0/1788168899760?e=2147483647&v=beta&t=3b9cQ28U79HRTa0n5WJWRCCllkylDfN6WL8vwEuyFog"
              alt="tcpt-emblem"
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(255, 255, 255, 0.85)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            />
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                padding: '7px 12px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
      <main className="main-layout" style={{ maxWidth: '1320px', margin: '24px auto', padding: '0 20px', display: 'grid', gridTemplateColumns: '380px 1fr', gap: '24px', alignItems: 'start' }}>
        <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
            <h2 style={{ margin: '0 0 14px', fontSize: '17px', fontWeight: '700', color: '#f0110a' }}>Lesson Details</h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Teacher's Name</label>
                  <input type="text" name="teacher_name" placeholder="e.g., J. Mwamba" value={formData.teacher_name} onChange={handleChange} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>School</label>
                  <input type="text" name="school" placeholder="e.g., Iyumbu Sec." value={formData.school} onChange={handleChange} required style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Level</label>
                  <input type="text" name="level" placeholder="e.g., Form II" value={formData.level} onChange={handleChange} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Date</label>
                  <input type="date" name="date" value={formData.date} onChange={handleChange} required style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Subject</label>
                  <input type="text" name="subject" placeholder="e.g., Mathematics" value={formData.subject} onChange={handleChange} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Duration</label>
                  <input type="text" name="duration" placeholder="e.g., 40 min" value={formData.duration} onChange={handleChange} required style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Main Competence</label>
                <input type="text" name="main_competence" placeholder="e.g., Demonstrate mastery of algebraic concepts..." value={formData.main_competence} onChange={handleChange} required style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Specific Competence</label>
                <input type="text" name="specific_competence" placeholder="e.g., Apply quadratic equations in real life..." value={formData.specific_competence} onChange={handleChange} required style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Main Activity</label>
                <input type="text" name="main_activity" placeholder="e.g., Quadratic Equations" value={formData.main_activity} onChange={handleChange} required style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Specific Activity</label>
                <input type="text" name="specific_activity" placeholder="e.g., Solving by factorization" value={formData.specific_activity} onChange={handleChange} required style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Teacher's Initial Notes / Activities</label>
                <textarea
                  name="teaching_activities"
                  rows="2"
                  placeholder="Optional notes or preferred ICT tool..."
                  value={formData.teaching_activities}
                  onChange={handleChange}
                  required
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: '4px',
                  width: '100%',
                  padding: '12px',
                  backgroundColor: loading ? '#f8fafc' : success ? '#16a34a' : '#1d4ed8',
                  color: loading ? '#1e293b' : '#ffffff',
                  border: loading ? '1px solid #cbd5e1' : 'none',
                  borderRadius: '8px',
                  fontSize: '14.5px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.25s ease',
                }}
              >
                {loading ? (
                  <>
                    {renderColorBalls(9)}
                    <span>Generating CBC Plan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    <span>{success ? 'Lesson Plan Generated ✓' : 'Generate Lesson Plan'}</span>
                  </>
                )}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={handleViewHistory}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    backgroundColor: '#6462e9',
                    color: '#ffffff',
                    border: 'none',
                    padding: '9px 14px',
                    borderRadius: '8px',
                    fontSize: '13.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  <History size={16} />
                  <span>View History ({savedLessons.length})</span>
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    padding: '9px 14px',
                    borderRadius: '8px',
                    fontSize: '13.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={16} />
                  <span>Clear</span>
                </button>
              </div>
            </form>

            {error && (
              <div style={{ marginTop: '12px', padding: '10px', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '12.5px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {showHistory && (
            <div
              ref={historySectionRef}
              style={{ backgroundColor: '#ffffff', padding: '18px', borderRadius: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <History size={17} />
                  <span>My Saved Lessons ({savedLessons.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}
                >
                  Hide
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', maxHeight: '220px', overflowY: 'auto' }}>
                {savedLessons.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>No saved lesson plans yet.</p>
                ) : (
                  savedLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      onClick={() => setGeneratedLesson(lesson)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '9px 11px',
                        borderRadius: '8px',
                        border: generatedLesson?.id === lesson.id ? '1px solid #1d4ed8' : '1px solid #e2e8f0',
                        backgroundColor: generatedLesson?.id === lesson.id ? '#eff6ff' : '#f8fafc',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: '600', fontSize: '13.5px', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {lesson.main_activity}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                          {lesson.subject} • {lesson.level} • {lesson.date}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteLesson(e, lesson.id)}
                        title="Delete lesson plan"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          padding: '6px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <div>
          {loading ? (
            <div style={{ backgroundColor: '#ffffff', padding: '80px 24px', borderRadius: '14px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <div style={{ marginBottom: '18px' }}>{renderColorBalls(15)}</div>
              <h2 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '20px' }}>Designing Your TIE-Aligned CBC Lesson Plan...</h2>
              <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>Integrating competence stages, teaching activities, and TPACK ICT tools.</p>
            </div>
          ) : !generatedLesson ? (
            <div style={{ backgroundColor: '#ffffff', padding: '70px 24px', borderRadius: '14px', textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
              <Sparkles size={42} color="#1d4ed8" style={{ marginBottom: '12px' }} />
              <h2 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '20px' }}>Ready to Generate Your CBC Lesson Plan</h2>
              <p style={{ margin: 0, fontSize: '14px' }}>Fill in your school and competence details on the left to generate the formatted sheet.</p>
            </div>
          ) : (
            <div className="lesson-sheet" style={{ backgroundColor: '#ffffff', padding: '32px', borderRadius: '12px', boxShadow: '0 1px 6px rgba(0,0,0,0.08)', border: '1px solid #cbd5e1' }}>
              <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px dashed #cbd5e1' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>Official Tanzanian CBC Lesson Plan Format</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleClear}
                    style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#dc2626', fontWeight: '600', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Trash2 size={15} />
                    <span>Clear Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#1d4ed8', color: '#ffffff', fontWeight: '600', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Printer size={15} />
                    <span>Print / Save as PDF</span>
                  </button>
                </div>
              </div>

              <h2 style={{ textAlign: 'center', margin: '0 0 20px', fontSize: '18px', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                LESSON PLAN
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px 24px', marginBottom: '14px', fontSize: '13.5px' }}>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>TEACHER'S NAME:</strong> <span>{generatedLesson.teacher_name}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>SCHOOL:</strong> <span>{generatedLesson.school}</span>
                </div>

                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>LEVEL:</strong> <span>{generatedLesson.level}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>DATE:</strong> <span>{generatedLesson.date}</span>
                </div>

                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>SUBJECT:</strong> <span>{generatedLesson.subject}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>DURATION:</strong> <span>{generatedLesson.duration}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px', fontSize: '13.5px' }}>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>MAIN COMPETENCE:</strong> <span>{generatedLesson.main_competence}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>SPECIFIC COMPETENCE:</strong> <span>{generatedLesson.specific_competence}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>MAIN ACTIVITY:</strong> <span>{generatedLesson.main_activity}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>SPECIFIC ACTIVITY:</strong> <span>{generatedLesson.specific_activity}</span>
                </div>

                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>T/LEARNING MATERIALS:</strong> <span>{generatedLesson.t_learning_materials}</span>
                </div>
                <div style={{ borderBottom: '1px dotted #64748b', paddingBottom: '4px' }}>
                  <strong>RESOURCE / REFERENCES:</strong> <span>{generatedLesson.references}</span>
                </div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                <thead>
                  <tr>
                    <th style={{ ...cellStyle, width: '70px', textAlign: 'center', backgroundColor: '#f8fafc', fontWeight: '700' }}>
                      TIME
                    </th>
                    <th style={{ ...cellStyle, width: '140px', textAlign: 'center', backgroundColor: '#f8fafc', fontWeight: '700' }}>
                      STAGES
                    </th>
                    <th style={{ ...cellStyle, width: '28%', backgroundColor: '#f8fafc', fontWeight: '700' }}>
                      TEACHING ACTIVITIES
                    </th>
                    <th style={{ ...cellStyle, width: '28%', backgroundColor: '#f8fafc', fontWeight: '700' }}>
                      LEARNING ACTIVITIES
                    </th>
                    <th style={{ ...cellStyle, width: '22%', backgroundColor: '#f8fafc', fontWeight: '700' }}>
                      ASSESSMENT
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(generatedLesson.lesson_stages || []).map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ ...cellStyle, textAlign: 'center', fontWeight: '600' }}>{row.time}</td>
                      <td style={{ ...cellStyle, fontWeight: '700' }}>{row.stage}</td>
                      <td style={{ ...cellStyle, whiteSpace: 'pre-wrap' }}>{row.teaching_activities}</td>
                      <td style={{ ...cellStyle, whiteSpace: 'pre-wrap' }}>{row.learning_activities}</td>
                      <td style={{ ...cellStyle, whiteSpace: 'pre-wrap' }}>{row.assessment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '24px', fontSize: '13.5px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                  <strong style={{ whiteSpace: 'nowrap' }}>EVALUATION:</strong>
                  <div style={{ flex: 1, borderBottom: '1px dotted #1e293b', height: '16px' }} />
                </div>
                <div style={{ borderBottom: '1px dotted #1e293b', height: '18px', width: '100%' }} />

                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', marginTop: '6px' }}>
                  <strong style={{ whiteSpace: 'nowrap' }}>REMARK:</strong>
                  <div style={{ flex: 1, borderBottom: '1px dotted #1e293b', height: '16px' }} />
                </div>
                <div style={{ borderBottom: '1px dotted #1e293b', height: '18px', width: '100%' }} />
              </div>

              {generatedLesson.tpack_ict_activities && (
                <div
                  style={{
                    marginTop: '28px',
                    padding: '16px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '13px',
                    lineHeight: '1.6',
                  }}
                >
                  <h3 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: '800', color: '#1e293b', textTransform: 'uppercase' }}>
                    TPACK & ICT Integration Guide
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {typeof generatedLesson.tpack_ict_activities === 'string' ? (
                      <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{generatedLesson.tpack_ict_activities}</p>
                    ) : (
                      Object.entries(generatedLesson.tpack_ict_activities).map(([key, value]) => (
                        <div key={key}>
                          <strong style={{ textTransform: 'capitalize' }}>
                            {key.replace(/_/g, ' ')}:
                          </strong>{' '}
                          <span style={{ whiteSpace: 'pre-wrap' }}>
                            {Array.isArray(value) ? value.join(', ') : String(value)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
