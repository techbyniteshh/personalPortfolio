import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  Save,
  RefreshCw,
  Database,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  User,
  FolderGit2,
  Wrench,
  Award,
  Trophy,
  GraduationCap,
  Newspaper,
  Coffee,
  Cloud,
  LogOut,
  Terminal,
} from 'lucide-react';
import { usePortfolio, type PortfolioDataState } from '../context/PortfolioContext.tsx';

type AdminTab =
  | 'profile'
  | 'projects'
  | 'skills'
  | 'certificates'
  | 'achievements'
  | 'education'
  | 'articles'
  | 'donation'
  | 'sheets';

const TOKEN_STORAGE_KEY = 'tbn_admin_token';

interface AdminStatus {
  sheetsConfigured: boolean;
  sheetsUrl: string;
  hasSheetsSecret: boolean;
  isDefaultPassword: boolean;
  lastSyncAt: string;
  source: string;
}

export const AdminPanel: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { data, source, updatedAt, setLocalData, refreshPortfolio } = usePortfolio();

  const [token, setToken] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  });
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [draft, setDraft] = useState<PortfolioDataState>(() => structuredClone(data));
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [sheetsUrlInput, setSheetsUrlInput] = useState('');
  const [sheetsSecretInput, setSheetsSecretInput] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    if (!isDirty) {
      setDraft(structuredClone(data));
    }
  }, [data, isDirty]);

  const fetchAdminStatus = async (authToken: string) => {
    try {
      const resp = await fetch('/api/admin/status', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (resp.status === 401) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken('');
        return;
      }
      const json = await resp.json();
      if (json?.success) {
        setStatus(json);
        setSheetsUrlInput(json.sheetsUrl || '');
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (token) {
      fetchAdminStatus(token);
    }
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setAuthError('Admin API not reachable. Start the app with `npm run dev` (Express + Vite).');
        return;
      }
      const json = await resp.json();
      if (!resp.ok || !json?.token) {
        setAuthError(json?.message || 'Authentication failed.');
        return;
      }
      sessionStorage.setItem(TOKEN_STORAGE_KEY, json.token);
      setToken(json.token);
      setPassword('');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
  };

  const updateDraft = (updater: (prev: PortfolioDataState) => PortfolioDataState) => {
    setDraft((prev) => updater(structuredClone(prev)));
    setIsDirty(true);
  };

  const handleSavePublish = async () => {
    if (!token) return;
    setIsSaving(true);
    try {
      const resp = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data: draft }),
      });
      if (resp.status === 401) {
        handleLogout();
        return;
      }
      const json = await resp.json();
      if (!resp.ok || !json?.success) {
        showToast('err', json?.message || 'Failed to save changes.');
        return;
      }
      setLocalData(
        json.data,
        json.syncedToSheets ? 'google_sheets' : 'local_cache',
        json.updatedAt
      );
      setIsDirty(false);
      await fetchAdminStatus(token);
      if (json.syncedToSheets) {
        showToast('ok', 'Published live & synced to Google Sheets!');
      } else if (json.sheetsError) {
        showToast('err', `Saved locally, but Google Sheets sync failed: ${json.sheetsError}`);
      } else {
        showToast('ok', 'Saved locally! Connect Google Sheets URL in Sync tab for cloud persistence.');
      }
    } catch {
      showToast('err', 'Network error while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePullFromSheets = async () => {
    if (!token) return;
    setIsPulling(true);
    try {
      const resp = await fetch('/api/admin/sync-pull', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await resp.json();
      if (!resp.ok || !json?.success) {
        showToast('err', json?.message || 'Pull failed.');
        return;
      }
      setLocalData(json.data, json.source, json.updatedAt);
      setDraft(structuredClone(json.data));
      setIsDirty(false);
      await fetchAdminStatus(token);
      showToast('ok', 'Pulled latest data from Google Sheets!');
    } catch {
      showToast('err', 'Failed to pull from Google Sheets.');
    } finally {
      setIsPulling(false);
    }
  };

  const handleSaveSheetsConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsSavingConfig(true);
    try {
      const resp = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sheetsUrl: sheetsUrlInput.trim(),
          sheetsSecret: sheetsSecretInput.trim(),
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json?.success) {
        showToast('err', json?.message || 'Invalid config.');
        return;
      }
      await fetchAdminStatus(token);
      if (json.pingOk) {
        showToast('ok', 'Google Apps Script URL verified & connected!');
        await refreshPortfolio(true);
      } else if (json.pingError) {
        showToast('err', `Saved URL, but ping check failed: ${json.pingError}`);
      } else {
        showToast('ok', 'Google Sheets configuration updated.');
      }
    } catch {
      showToast('err', 'Error saving Google Sheets configuration.');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const inputCls =
    'w-full bg-[#07090D] border border-white/[0.1] focus:border-[#FF8A24] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors';
  const labelCls = 'block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5';

  // AUTH GATE
  if (!token) {
    return (
      <div className="min-h-screen bg-[#05070B] text-[#F5F7FA] flex items-center justify-center p-4 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="w-full max-w-md rounded-3xl bg-[#0B0E14]/90 border border-white/[0.1] p-8 shadow-2xl backdrop-blur-xl relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#FF8A24] tracking-widest uppercase">
              <Shield className="w-4 h-4" />
              <span>TECHBYNITESHH // CMS</span>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>SITE</span>
            </button>
          </div>

          <h1 className="font-display text-2xl font-bold text-white mb-2">
            Command Center <span className="text-[#FF8A24]">Access</span>
          </h1>
          <p className="text-xs text-[#A3ADBA] leading-relaxed mb-6">
            Authenticate to edit portfolio content, projects, skills, credentials, and sync with Google Sheets (<code className="text-[#FF8A24]">Code.gs</code>).
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={labelCls}>ADMIN PASSWORD</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className={`${inputCls} pl-10`}
                  autoFocus
                />
              </div>
              {authError && (
                <p className="mt-2 text-xs font-mono text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{authError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn || !password}
              className="w-full py-3 rounded-xl bg-[#FF8A24] hover:bg-[#F97316] disabled:opacity-50 text-black font-mono font-bold text-xs uppercase tracking-widest transition-all cursor-pointer"
            >
              {isLoggingIn ? 'VERIFYING...' : 'UNLOCK COMMAND CENTER'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/[0.08] font-mono text-[10px] text-slate-500 leading-relaxed">
            Default dev password (when <code className="text-slate-300">ADMIN_PASSWORD</code> env is unset): <code className="text-[#FF8A24]">techbyniteshh-admin</code>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile & Hero', icon: <User className="w-4 h-4" /> },
    { id: 'projects', label: `Projects (${draft.projects.length})`, icon: <FolderGit2 className="w-4 h-4" /> },
    { id: 'skills', label: `Skills (${draft.skillCategories.length})`, icon: <Wrench className="w-4 h-4" /> },
    { id: 'certificates', label: `Certs (${draft.certificates.length})`, icon: <Award className="w-4 h-4" /> },
    { id: 'achievements', label: `Awards (${draft.achievements.length})`, icon: <Trophy className="w-4 h-4" /> },
    { id: 'education', label: `Education (${draft.education.length})`, icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'articles', label: `Notes (${draft.articles.length})`, icon: <Newspaper className="w-4 h-4" /> },
    { id: 'donation', label: 'UPI & Contact', icon: <Coffee className="w-4 h-4" /> },
    { id: 'sheets', label: 'Google Sheets Sync', icon: <Cloud className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#05070B] text-[#F5F7FA] flex flex-col">
      {/* Top Futuristic Command Bar */}
      <header className="sticky top-0 z-40 bg-[#07090D]/90 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Back to Live Portfolio"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#FF8A24]" />
                <span className="font-display font-bold text-base text-white">
                  TechByNiteshh <span className="text-[#FF8A24]">Studio</span>
                </span>
                <span
                  className={`font-mono text-[10px] px-2 py-0.5 rounded-full border ${
                    source === 'google_sheets'
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : 'bg-[#FF8A24]/10 text-[#FF8A24] border-[#FF8A24]/30'
                  }`}
                >
                  {source === 'google_sheets' ? 'SHEETS LIVE' : source === 'local_cache' ? 'LOCAL CACHE' : 'DEFAULT CONFIG'}
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-500">
                {updatedAt ? `LAST SYNC: ${new Date(updatedAt).toLocaleString()}` : 'READY'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {status?.sheetsConfigured && (
              <button
                type="button"
                onClick={handlePullFromSheets}
                disabled={isPulling}
                className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-mono text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPulling ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">PULL SHEETS</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSavePublish}
              disabled={isSaving}
              className={`px-4 py-2 rounded-xl font-mono font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                isDirty
                  ? 'bg-[#FF8A24] hover:bg-[#F97316] text-black shadow-lg shadow-[#FF8A24]/25'
                  : 'bg-white/10 hover:bg-white/15 text-white border border-white/15'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'PUBLISHING...' : isDirty ? 'SAVE & PUBLISH*' : 'PUBLISH'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
              title="Lock Admin Panel"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md px-4 py-3 rounded-2xl bg-[#0D1118] border border-white/15 shadow-2xl flex items-center gap-2.5 text-xs font-mono">
          {toast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span className="text-white">{toast.text}</span>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-mono flex items-center gap-2.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FF8A24]/15 text-[#FF8A24] border border-[#FF8A24]/35 font-semibold'
                    : 'text-[#A3ADBA] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Editor Canvas */}
        <main className="lg:col-span-9 space-y-6">
          {/* 1. PROFILE & HERO */}
          {activeTab === 'profile' && (
            <div className="rounded-3xl bg-[#0B0E14] border border-white/[0.08] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Profile & Hero Identity</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input
                    className={inputCls}
                    value={draft.profile.name}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, name: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Handle / Subtitle</label>
                  <input
                    className={inputCls}
                    value={draft.profile.logoSubtitle}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, logoSubtitle: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Role / Title</label>
                  <input
                    className={inputCls}
                    value={draft.profile.role}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, role: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    className={inputCls}
                    value={draft.profile.location}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, location: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Hero Subheadline</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.profile.subheadline}
                  onChange={(e) =>
                    updateDraft((d) => ({ ...d, profile: { ...d.profile, subheadline: e.target.value } }))
                  }
                />
              </div>

              <div>
                <label className={labelCls}>About Typed Architect Statement</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.profile.statement}
                  onChange={(e) =>
                    updateDraft((d) => ({ ...d, profile: { ...d.profile, statement: e.target.value } }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Email</label>
                  <input
                    className={inputCls}
                    value={draft.profile.email}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, email: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Availability Status</label>
                  <input
                    className={inputCls}
                    value={draft.profile.availabilityStatus}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        profile: { ...d.profile, availabilityStatus: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>GitHub URL</label>
                  <input
                    className={inputCls}
                    value={draft.profile.github}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, github: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>LinkedIn URL</label>
                  <input
                    className={inputCls}
                    value={draft.profile.linkedin}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, linkedin: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>X (Twitter) URL</label>
                  <input
                    className={inputCls}
                    value={draft.profile.twitter}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, twitter: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>YouTube URL</label>
                  <input
                    className={inputCls}
                    value={draft.profile.youtube}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, profile: { ...d.profile, youtube: e.target.value } }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* 2. PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Projects</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => ({
                      ...d,
                      projects: [
                        ...d.projects,
                        {
                          id: `project-${Date.now()}`,
                          name: 'New Project',
                          tagline: 'Short tagline',
                          description: 'Project description...',
                          technologies: ['React', 'TypeScript'],
                          category: 'Full-Stack',
                          status: 'In Development',
                          iconName: 'layers',
                        },
                      ],
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF8A24]/15 border border-[#FF8A24]/35 text-[#FF8A24] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD PROJECT</span>
                </button>
              </div>

              {draft.projects.map((proj, idx) => (
                <div key={proj.id} className="rounded-2xl bg-[#0B0E14] border border-white/[0.08] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF8A24]">0{idx + 1} // {proj.id}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Name</label>
                      <input
                        className={inputCls}
                        value={proj.name}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.projects[idx].name = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Tagline</label>
                      <input
                        className={inputCls}
                        value={proj.tagline}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.projects[idx].tagline = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <select
                        className={inputCls}
                        value={proj.category}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.projects[idx].category = e.target.value as typeof proj.category;
                            return d;
                          })
                        }
                      >
                        <option value="Full-Stack">Full-Stack</option>
                        <option value="AI & Python">AI & Python</option>
                        <option value="IoT & Hardware">IoT & Hardware</option>
                        <option value="Developer Tools">Developer Tools</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Status</label>
                      <select
                        className={inputCls}
                        value={proj.status}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.projects[idx].status = e.target.value as typeof proj.status;
                            return d;
                          })
                        }
                      >
                        <option value="Live & Active">Live & Active</option>
                        <option value="Completed">Completed</option>
                        <option value="Prototype">Prototype</option>
                        <option value="In Development">In Development</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>GitHub URL</label>
                      <input
                        className={inputCls}
                        value={proj.githubUrl || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.projects[idx].githubUrl = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Live URL</label>
                      <input
                        className={inputCls}
                        value={proj.liveUrl || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.projects[idx].liveUrl = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Highlight Metric</label>
                    <input
                      className={inputCls}
                      value={proj.highlightMetric || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.projects[idx].highlightMetric = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={proj.description}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.projects[idx].description = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Technologies (comma-separated)</label>
                    <input
                      className={inputCls}
                      value={proj.technologies.join(', ')}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.projects[idx].technologies = e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 3. SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Skill Categories</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => ({
                      ...d,
                      skillCategories: [
                        ...d.skillCategories,
                        { name: 'New Category', description: 'Category description', skills: [] },
                      ],
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF8A24]/15 border border-[#FF8A24]/35 text-[#FF8A24] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD CATEGORY</span>
                </button>
              </div>

              {draft.skillCategories.map((cat, cIdx) => (
                <div key={cIdx} className="rounded-2xl bg-[#0B0E14] border border-white/[0.08] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <input
                      className={`${inputCls} font-display font-bold`}
                      value={cat.name}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.skillCategories[cIdx].name = e.target.value;
                          return d;
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          skillCategories: d.skillCategories.filter((_, i) => i !== cIdx),
                        }))
                      }
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    className={inputCls}
                    value={cat.description}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.skillCategories[cIdx].description = e.target.value;
                        return d;
                      })
                    }
                  />

                  <div className="space-y-2">
                    {cat.skills.map((sk, sIdx) => (
                      <div key={sIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          className={`${inputCls} sm:col-span-4`}
                          value={sk.name}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.skillCategories[cIdx].skills[sIdx].name = e.target.value;
                              return d;
                            })
                          }
                        />
                        <select
                          className={`${inputCls} sm:col-span-3`}
                          value={sk.level}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.skillCategories[cIdx].skills[sIdx].level = e.target.value as typeof sk.level;
                              return d;
                            })
                          }
                        >
                          <option value="Core">Core</option>
                          <option value="Proficient">Proficient</option>
                          <option value="Exploring">Exploring</option>
                        </select>
                        <input
                          className={`${inputCls} sm:col-span-4`}
                          placeholder="Tags (comma-separated)"
                          value={(sk.tags || []).join(', ')}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.skillCategories[cIdx].skills[sIdx].tags = e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              return d;
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.skillCategories[cIdx].skills = d.skillCategories[cIdx].skills.filter((_, i) => i !== sIdx);
                              return d;
                            })
                          }
                          className="p-2 text-slate-400 hover:text-rose-400 cursor-pointer justify-self-end"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.skillCategories[cIdx].skills.push({ name: 'New Skill', level: 'Proficient', tags: [] });
                          return d;
                        })
                      }
                      className="text-xs font-mono text-[#FF8A24] hover:underline pt-1 cursor-pointer"
                    >
                      + Add Skill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. CERTIFICATES */}
          {activeTab === 'certificates' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Skill Certificates</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => ({
                      ...d,
                      certificates: [
                        ...d.certificates,
                        {
                          id: `cert-${Date.now()}`,
                          title: 'New Certificate',
                          issuer: 'Issuer',
                          year: '2026',
                          category: 'Technical',
                          imageUrl: '/assets/certificates/',
                          description: '',
                          skills: [],
                        },
                      ],
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF8A24]/15 border border-[#FF8A24]/35 text-[#FF8A24] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD CERTIFICATE</span>
                </button>
              </div>

              {draft.certificates.map((cert, idx) => (
                <div key={cert.id} className="rounded-2xl bg-[#0B0E14] border border-white/[0.08] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF8A24]">{cert.id}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          certificates: d.certificates.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={cert.title}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.certificates[idx].title = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Issuer</label>
                      <input
                        className={inputCls}
                        value={cert.issuer}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.certificates[idx].issuer = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Year</label>
                      <input
                        className={inputCls}
                        value={cert.year}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.certificates[idx].year = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Image URL</label>
                      <input
                        className={inputCls}
                        value={cert.imageUrl}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.certificates[idx].imageUrl = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={cert.description}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.certificates[idx].description = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. ACHIEVEMENTS */}
          {activeTab === 'achievements' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Achievements & Honors</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => ({
                      ...d,
                      achievements: [
                        ...d.achievements,
                        {
                          id: `award-${Date.now()}`,
                          title: 'New Achievement',
                          issuer: 'Organizer',
                          year: '2026',
                          badgeType: 'Hackathon',
                          description: '',
                        },
                      ],
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF8A24]/15 border border-[#FF8A24]/35 text-[#FF8A24] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD AWARD</span>
                </button>
              </div>

              {draft.achievements.map((ach, idx) => (
                <div key={ach.id} className="rounded-2xl bg-[#0B0E14] border border-white/[0.08] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF8A24]">{ach.id}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          achievements: d.achievements.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={ach.title}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.achievements[idx].title = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Issuer</label>
                      <input
                        className={inputCls}
                        value={ach.issuer}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.achievements[idx].issuer = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Year</label>
                      <input
                        className={inputCls}
                        value={ach.year}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.achievements[idx].year = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Badge Type</label>
                      <select
                        className={inputCls}
                        value={ach.badgeType}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.achievements[idx].badgeType = e.target.value as typeof ach.badgeType;
                            return d;
                          })
                        }
                      >
                        <option value="Hackathon">Hackathon</option>
                        <option value="Award">Award</option>
                        <option value="Certification">Certification</option>
                        <option value="Community">Community</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={ach.description}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.achievements[idx].description = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 6. EDUCATION */}
          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Education</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => ({
                      ...d,
                      education: [
                        ...d.education,
                        {
                          id: `edu-${Date.now()}`,
                          institution: 'University / Institute',
                          degree: 'Degree',
                          field: 'Field of Study',
                          period: '2024 – 2027',
                          location: 'India',
                          description: '',
                          keyHighlights: [],
                        },
                      ],
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF8A24]/15 border border-[#FF8A24]/35 text-[#FF8A24] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD EDUCATION</span>
                </button>
              </div>

              {draft.education.map((edu, idx) => (
                <div key={edu.id} className="rounded-2xl bg-[#0B0E14] border border-white/[0.08] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF8A24]">{edu.id}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          education: d.education.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Degree</label>
                      <input
                        className={inputCls}
                        value={edu.degree}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.education[idx].degree = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Field</label>
                      <input
                        className={inputCls}
                        value={edu.field}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.education[idx].field = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Institution</label>
                      <input
                        className={inputCls}
                        value={edu.institution}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.education[idx].institution = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Period</label>
                      <input
                        className={inputCls}
                        value={edu.period}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.education[idx].period = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={edu.description}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.education[idx].description = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Key Highlights (one per line)</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={edu.keyHighlights.join('\n')}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.education[idx].keyHighlights = e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 7. ARTICLES / NOTES */}
          {activeTab === 'articles' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Field Notes & Articles</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => ({
                      ...d,
                      articles: [
                        ...d.articles,
                        {
                          id: `note-${Date.now()}`,
                          title: 'New Technical Note',
                          category: 'Engineering',
                          readTime: '4 min read',
                          date: '2026',
                          excerpt: 'Summary of technical findings...',
                        },
                      ],
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF8A24]/15 border border-[#FF8A24]/35 text-[#FF8A24] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD NOTE</span>
                </button>
              </div>

              {draft.articles.map((art, idx) => (
                <div key={art.id} className="rounded-2xl bg-[#0B0E14] border border-white/[0.08] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF8A24]">{art.id}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          articles: d.articles.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-3">
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={art.title}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.articles[idx].title = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        className={inputCls}
                        value={art.category}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.articles[idx].category = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Read Time</label>
                      <input
                        className={inputCls}
                        value={art.readTime}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.articles[idx].readTime = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Date</label>
                      <input
                        className={inputCls}
                        value={art.date}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.articles[idx].date = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Excerpt</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={art.excerpt}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.articles[idx].excerpt = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 8. DONATION & CONTACT */}
          {activeTab === 'donation' && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-[#0B0E14] border border-white/[0.08] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-bold text-white">UPI & Support Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Heading</label>
                    <input
                      className={inputCls}
                      value={draft.donation.heading}
                      onChange={(e) =>
                        updateDraft((d) => ({ ...d, donation: { ...d.donation, heading: e.target.value } }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>UPI ID (VPA)</label>
                    <input
                      className={inputCls}
                      value={draft.donation.upiId}
                      onChange={(e) =>
                        updateDraft((d) => ({ ...d, donation: { ...d.donation, upiId: e.target.value } }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Payee Name</label>
                    <input
                      className={inputCls}
                      value={draft.donation.payeeName}
                      onChange={(e) =>
                        updateDraft((d) => ({ ...d, donation: { ...d.donation, payeeName: e.target.value } }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Default Amount (INR)</label>
                    <input
                      type="number"
                      className={inputCls}
                      value={draft.donation.defaultAmount}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          donation: { ...d.donation, defaultAmount: Number(e.target.value) || 101 },
                        }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Subheading</label>
                  <input
                    className={inputCls}
                    value={draft.donation.subheading}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, donation: { ...d.donation, subheading: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div className="rounded-3xl bg-[#0B0E14] border border-white/[0.08] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-bold text-white">Contact Section Copy</h2>
                <div>
                  <label className={labelCls}>Contact Heading</label>
                  <input
                    className={inputCls}
                    value={draft.contact.heading}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, contact: { ...d.contact, heading: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Contact Subheading</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={draft.contact.subheading}
                    onChange={(e) =>
                      updateDraft((d) => ({ ...d, contact: { ...d.contact, subheading: e.target.value } }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* 9. GOOGLE SHEETS (Code.gs) SYNC */}
          {activeTab === 'sheets' && (
            <div className="rounded-3xl bg-[#0B0E14] border border-white/[0.08] p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-[#FF8A24]" />
                    <span>Google Sheets (<code className="text-[#FF8A24]">Code.gs</code>) Backend</span>
                  </h2>
                  <p className="text-xs text-[#A3ADBA] mt-1 leading-relaxed">
                    Connect your deployed Google Apps Script Web App URL so every edit you publish persists in Google Sheets and loads live across deployments.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveSheetsConfig} className="space-y-4">
                <div>
                  <label className={labelCls}>Google Apps Script Web App URL</label>
                  <input
                    className={inputCls}
                    value={sheetsUrlInput}
                    onChange={(e) => setSheetsUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  />
                </div>
                <div>
                  <label className={labelCls}>Optional Script Secret (if ADMIN_SECRET is set in Code.gs)</label>
                  <input
                    type="password"
                    className={inputCls}
                    value={sheetsSecretInput}
                    onChange={(e) => setSheetsSecretInput(e.target.value)}
                    placeholder="Leave blank if ADMIN_SECRET is not set in Script Properties"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSavingConfig}
                  className="px-5 py-2.5 rounded-xl bg-[#FF8A24] hover:bg-[#F97316] text-black font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  {isSavingConfig ? 'TESTING & SAVING...' : 'CONNECT & VERIFY CODE.GS'}
                </button>
              </form>

              <div className="p-4 rounded-2xl bg-[#07090D] border border-white/[0.08] space-y-2 text-xs font-mono text-slate-400">
                <div className="text-white font-semibold">Quick Setup Steps:</div>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Open a Google Sheet &rarr; <strong>Extensions &rarr; Apps Script</strong>.</li>
                  <li>Paste the contents of <code className="text-[#FF8A24]">google-apps-script/Code.gs</code> from your repo.</li>
                  <li>Click <strong>Deploy &rarr; New deployment &rarr; Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).</li>
                  <li>Paste the <code className="text-[#FF8A24]">/exec</code> URL above and click <strong>Connect &amp; Verify</strong>.</li>
                  <li>Click <strong>SAVE &amp; PUBLISH</strong> in the top bar to seed your Google Sheet with all current portfolio data.</li>
                </ol>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
