import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { TAB_ROUTES } from '../../utils/routeUtils';
import { 
  Radar, 
  BookOpen, 
  FileText, 
  User, 
  Cpu, 
  Download, 
  Upload, 
  Sparkles,
  Terminal,
  ChevronDown,
  Check,
  Plus,
  Settings,
  Layers
} from 'lucide-react';

export default function Navbar() {
  const { 
    activeTab, 
    setActiveTab, 
    setIsProfileOpen, 
    setIsAiConfigOpen, 
    aiConfig, 
    profile,
    profiles = [],
    activeProfileId,
    switchProfile,
    createProfile,
    exportFullBackup,
    importFullBackup
  } = useApp();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isProfileMenuOpen]);

  const handleNavClick = (tabKey) => (e) => {
    // Allow new tab or special modifier clicks (Ctrl, Cmd, Shift, Alt, middle-click)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setActiveTab(tabKey);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      importFullBackup(event.target.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateNewProfile = () => {
    setIsProfileMenuOpen(false);
    const label = prompt('Enter a role title for the new profile:', 'Full Stack Engineer');
    if (label && label.trim()) {
      createProfile({ label: label.trim(), cloneFromActive: false });
      setIsProfileOpen(true);
    }
  };

  return (
    <header className="no-print" style={{
      height: 'var(--header-height)',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'rgba(9, 13, 22, 0.85)',
      backdropFilter: 'blur(16px)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px'
    }}>
      {/* Brand Title */}
      <a
        href={TAB_ROUTES.marketRadar}
        onClick={handleNavClick('marketRadar')}
        style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', cursor: 'pointer' }}
      >
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(56, 189, 248, 0.4)'
        }}>
          <Terminal className="w-5 h-5" style={{ color: '#090d16' }} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 800, fontSize: '17px', letterSpacing: '-0.3px', color: '#f8fafc', display: 'flex', alignItems: 'center' }}>
              DEV<span style={{ color: '#38bdf8' }}>SIGNAL</span>
            </span>
            <span className="badge badge-cyan" style={{ fontSize: '10px' }}>SWE ED.</span>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Tech Radar &bull; Work Journal &bull; ATS Resume
          </p>
        </div>
      </a>

      {/* Primary Navigation Tabs */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(15, 23, 42, 0.6)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-full)',
        padding: '4px'
      }}>
        <a
          href={TAB_ROUTES.marketRadar}
          onClick={handleNavClick('marketRadar')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '13px',
            fontWeight: 600,
            textDecoration: 'none',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            background: activeTab === 'marketRadar' ? 'var(--accent-primary)' : 'transparent',
            color: activeTab === 'marketRadar' ? '#090d16' : 'var(--text-secondary)'
          }}
          title="Tech Market Radar (/radar)"
        >
          <Radar className="w-4 h-4" />
          <span>1. Tech Market Radar</span>
        </a>

        <a
          href={TAB_ROUTES.devJournal}
          onClick={handleNavClick('devJournal')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '13px',
            fontWeight: 600,
            textDecoration: 'none',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            background: activeTab === 'devJournal' ? 'var(--accent-primary)' : 'transparent',
            color: activeTab === 'devJournal' ? '#090d16' : 'var(--text-secondary)'
          }}
          title="Dev Journal (/journal)"
        >
          <BookOpen className="w-4 h-4" />
          <span>2. Dev Journal</span>
        </a>

        <a
          href={TAB_ROUTES.resumeBuilder}
          onClick={handleNavClick('resumeBuilder')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '13px',
            fontWeight: 600,
            textDecoration: 'none',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            background: activeTab === 'resumeBuilder' ? 'var(--accent-primary)' : 'transparent',
            color: activeTab === 'resumeBuilder' ? '#090d16' : 'var(--text-secondary)'
          }}
          title="Resume Builder Studio (/resume)"
        >
          <FileText className="w-4 h-4" />
          <span>3. Resume Builder</span>
        </a>
      </nav>

      {/* Right Actions: Profile, AI Settings, Backup */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Multi-Profile Selector Dropdown */}
        <div style={{ position: 'relative' }} ref={profileMenuRef}>
          <button
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              background: isProfileMenuOpen ? 'rgba(56, 189, 248, 0.15)' : 'rgba(30, 41, 59, 0.6)',
              border: isProfileMenuOpen ? '1px solid #38bdf8' : '1px solid var(--border-medium)',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
            title="Switch active developer profile or manage profiles"
          >
            <User className="w-4 h-4 text-sky-400" />
            <span style={{ maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile.label || profile.fullName?.split(' ')[0] || 'Profile'}
            </span>
            {profiles.length > 1 && (
              <span style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(56, 189, 248, 0.2)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.3)'
              }}>
                {profiles.length}
              </span>
            )}
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Profiles Quick-Switch Dropdown Menu */}
          {isProfileMenuOpen && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 8px)',
              width: '290px',
              background: '#090d16',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-xl)',
              zIndex: 150,
              overflow: 'hidden'
            }}>
              {/* Dropdown Header */}
              <div style={{
                padding: '10px 14px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(15, 23, 42, 0.9)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Active Profiles ({profiles.length})
                  </span>
                </div>
                <button
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    setIsProfileOpen(true);
                  }}
                  style={{
                    fontSize: '11px',
                    color: '#38bdf8',
                    fontWeight: 600,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '2px 4px'
                  }}
                >
                  Manage All
                </button>
              </div>

              {/* Profiles List */}
              <div style={{ maxHeight: '230px', overflowY: 'auto' }}>
                {profiles.map(p => {
                  const isActive = p.id === activeProfileId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        switchProfile(p.id);
                        setIsProfileMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        background: isActive ? 'rgba(56, 189, 248, 0.08)' : 'transparent',
                        border: 'none',
                        borderLeft: isActive ? '3px solid #38bdf8' : '3px solid transparent',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => {
                        if (!isActive) e.currentTarget.style.background = 'rgba(30, 41, 59, 0.4)';
                      }}
                      onMouseLeave={e => {
                        if (!isActive) e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: isActive ? '#38bdf8' : '#f8fafc',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {p.label || p.targetRole || 'Profile'}
                        </div>
                        <div style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          marginTop: '2px'
                        }}>
                          {p.fullName || 'Developer'} &bull; {p.currentTitle || 'Engineer'}
                        </div>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-sky-400 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Dropdown Footer Actions */}
              <div style={{
                padding: '8px',
                borderTop: '1px solid var(--border-subtle)',
                background: 'rgba(15, 23, 42, 0.95)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <button
                  onClick={handleCreateNewProfile}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#f8fafc',
                    background: 'rgba(30, 41, 59, 0.7)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(51, 65, 85, 0.8)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(30, 41, 59, 0.7)'}
                >
                  <Plus className="w-3.5 h-3.5 text-sky-400" />
                  <span>Create New Profile</span>
                </button>

                <button
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    setIsProfileOpen(true);
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    background: 'none',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Profile Manager & Ingestion</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* AI Config Trigger */}
        <button
          onClick={() => setIsAiConfigOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 12px',
            borderRadius: 'var(--radius-sm)',
            background: aiConfig.provider === 'ollama' ? 'rgba(52, 211, 153, 0.12)' : 'rgba(56, 189, 248, 0.12)',
            border: aiConfig.provider === 'ollama' ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid rgba(56, 189, 248, 0.3)',
            color: aiConfig.provider === 'ollama' ? '#34d399' : '#38bdf8',
            fontSize: '12px',
            fontWeight: 500
          }}
          title="Configure Gemini API or Local Ollama LLM"
        >
          <Cpu className="w-4 h-4" />
          <span>{aiConfig.provider === 'ollama' ? 'Ollama' : 'Gemini'}</span>
        </button>

        {/* Backup / Export state */}
        <button
          onClick={exportFullBackup}
          style={{
            padding: '7px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(30, 41, 59, 0.4)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)'
          }}
          title="Download JSON Backup"
        >
          <Download className="w-4 h-4" />
        </button>

        <label
          style={{
            padding: '7px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(30, 41, 59, 0.4)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}
          title="Restore from JSON Backup"
        >
          <Upload className="w-4 h-4" />
          <input type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} />
        </label>
      </div>
    </header>
  );
}
