import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RESUME_TEMPLATES, COLOR_PRESETS } from '../../constants/templates';
import EditorSidebar from './EditorSidebar';
import PreviewCanvas from './PreviewCanvas';
import JournalExtractorModal from './JournalExtractorModal';
import AIEnhanceModal from './AIEnhanceModal';
import ResumeHistoryModal from './ResumeHistoryModal';
import AtsScoreModal from './AtsScoreModal';
import ResumeChatbotDrawer from './ResumeChatbotDrawer';
import { 
  FileDown, 
  Code, 
  Sparkles, 
  Layout, 
  Palette, 
  RotateCcw, 
  BookOpen, 
  Check, 
  Printer,
  Loader2,
  History,
  Target,
  Bot,
  User
} from 'lucide-react';

export default function ResumeBuilderTab() {
  const { 
    resumeData, 
    selectedTemplate, 
    setSelectedTemplate, 
    selectedColor, 
    setSelectedColor,
    loadSampleData,
    showToast,
    isEnhancingResume,
    isAiEnhanceOpen,
    setIsAiEnhanceOpen,
    enhanceEntireResume,
    resumeHistory,
    isHistoryOpen,
    setIsHistoryOpen,
    isAtsModalOpen,
    setIsAtsModalOpen,
    atsScoreResult,
    profile,
    setIsProfileOpen
  } = useApp();

  const [isExtractorOpen, setIsExtractorOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Trigger high-fidelity vector PDF print
  const handleExportPdf = () => {
    showToast('Opening print dialog. Select Destination: "Save as PDF" (not Microsoft Print to PDF) to keep hyperlinks active!', 'info');
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify(resumeData, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${resumeData.personalInfo.fullName.replace(/\s+/g, '_')}_resume.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Resume data exported to JSON!', 'success');
  };

  return (
    <div className="resume-tab-container" style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
      
      {/* Top Engineering Controls Bar */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.85)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }} className="no-print">
        
        {/* Left: Active Profile Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '12px' }}>
            <User className="w-4 h-4 text-sky-400" />
            <span style={{ fontWeight: 600 }}>Profile:</span>
          </div>
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 10px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(30, 41, 59, 0.7)',
              border: '1px solid var(--border-medium)',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            title="Click to switch or manage developer profiles"
          >
            <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile.label || profile.currentTitle || 'Profile'}
            </span>
            <span style={{ fontSize: '10px', color: '#38bdf8' }}>Change</span>
          </button>
        </div>

        {/* Template Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '12px' }}>
            <Layout className="w-4 h-4 text-sky-400" />
            <span style={{ fontWeight: 600 }}>Template:</span>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            {RESUME_TEMPLATES.map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTemplate(t.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '12px',
                  fontWeight: 600,
                  background: selectedTemplate === t.id ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.6)',
                  color: selectedTemplate === t.id ? '#090d16' : 'var(--text-secondary)',
                  border: selectedTemplate === t.id ? 'none' : '1px solid var(--border-subtle)'
                }}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Accent Color Palette */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '12px' }}>
            <Palette className="w-4 h-4 text-emerald-400" />
            <span style={{ fontWeight: 600 }}>Accent:</span>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            {COLOR_PRESETS.map(c => (
              <button
                key={c.value}
                onClick={() => setSelectedColor(c.value)}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: c.value,
                  border: selectedColor === c.value ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                  boxShadow: selectedColor === c.value ? '0 0 8px rgba(255,255,255,0.4)' : 'none',
                  cursor: 'pointer'
                }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Right: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setIsAtsModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-sm)',
              background: atsScoreResult 
                ? `${atsScoreResult.tierColor}18` 
                : 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(52, 211, 153, 0.2) 100%)',
              border: atsScoreResult 
                ? `1px solid ${atsScoreResult.tierColor}60` 
                : '1px solid rgba(56, 189, 248, 0.4)',
              color: atsScoreResult ? atsScoreResult.tierColor : '#38bdf8',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: atsScoreResult ? `0 0 12px ${atsScoreResult.tierColor}25` : '0 0 10px rgba(56, 189, 248, 0.15)'
            }}
            title="Audit ATS match score, view missing keywords, and get 3-tier actionable recommendations"
          >
            <Target className="w-3.5 h-3.5" />
            <span>
              {atsScoreResult ? `ATS: ${atsScoreResult.totalScore}%` : 'ATS Match'}
            </span>
            {atsScoreResult && (
              <span style={{
                fontSize: '10px',
                padding: '1px 5px',
                borderRadius: '8px',
                background: `${atsScoreResult.tierColor}25`,
                fontWeight: 700
              }}>
                {atsScoreResult.tierLabel.split(' ')[0]}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsChatOpen(prev => !prev)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-sm)',
              background: isChatOpen 
                ? 'rgba(56, 189, 248, 0.25)' 
                : 'linear-gradient(135deg, rgba(14, 165, 233, 0.18) 0%, rgba(99, 102, 241, 0.18) 100%)',
              border: isChatOpen 
                ? '1px solid #38bdf8' 
                : '1px solid rgba(56, 189, 248, 0.45)',
              color: '#38bdf8',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: isChatOpen ? '0 0 14px rgba(56, 189, 248, 0.3)' : '0 0 10px rgba(56, 189, 248, 0.15)'
            }}
            title="Chat with AI Resume Advisor to discuss changes, get STAR bullet rewrites, and optimize for hiring screens"
          >
            <Bot className="w-3.5 h-3.5 text-sky-400" />
            <span>AI Resume Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAiEnhanceOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(56, 189, 248, 0.2) 100%)',
              border: '1px solid rgba(168, 85, 247, 0.4)',
              color: '#c084fc',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 0 12px rgba(168, 85, 247, 0.15)'
            }}
            title="Use AI Copilot to elevate bullet points with STAR methodology, chat refinement, and before/after comparison"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>AI Enhance Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExtractorOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(52, 211, 153, 0.12)',
              border: '1px solid rgba(52, 211, 153, 0.3)',
              color: '#34d399',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Import from Journal</span>
          </button>

          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#38bdf8',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 0 10px rgba(56, 189, 248, 0.1)'
            }}
            title="Reflect back on resume version history, compare changes side-by-side, or restore previous versions"
          >
            <History className="w-3.5 h-3.5 text-sky-400" />
            <span>History ({resumeHistory.length})</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            style={{
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid var(--border-medium)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontWeight: 500
            }}
            title="Download resume data as JSON"
          >
            JSON
          </button>

          <button
            type="button"
            onClick={loadSampleData}
            style={{
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid var(--border-medium)',
              color: 'var(--text-muted)',
              fontSize: '12px'
            }}
            title="Reset to default Software Engineer demo data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 18px',
              borderRadius: 'var(--radius-sm)',
              background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
              color: '#090d16',
              fontWeight: 700,
              fontSize: '13px',
              boxShadow: 'var(--accent-glow)'
            }}
          >
            <Printer className="w-4 h-4" />
            <span>Export to PDF</span>
          </button>
        </div>
      </div>

      {/* Split-Screen Studio Layout */}
      <div className="resume-split-layout" style={{
        display: 'flex',
        gap: '18px',
        alignItems: 'stretch',
        height: 'calc(100vh - var(--header-height) - 92px)',
        minHeight: '640px',
        width: '100%'
      }}>
        {/* Left Column: Form Editor Sidebar */}
        <EditorSidebar onOpenJournalExtractor={() => setIsExtractorOpen(true)} />

        {/* Right Column: Live A4 Printable Preview Canvas */}
        <PreviewCanvas />
      </div>

      {/* Journal Extractor Modal */}
      <JournalExtractorModal
        isOpen={isExtractorOpen}
        onClose={() => setIsExtractorOpen(false)}
      />

      {/* AI Resume Copilot & Enhancer Modal */}
      <AIEnhanceModal
        isOpen={isAiEnhanceOpen}
        onClose={() => setIsAiEnhanceOpen(false)}
      />

      {/* Resume Version History & Reflection Modal */}
      <ResumeHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* ATS Match Calculator & Keyword Auditor Modal */}
      <AtsScoreModal
        isOpen={isAtsModalOpen}
        onClose={() => setIsAtsModalOpen(false)}
      />

      {/* AI Resume Chatbot Drawer */}
      <ResumeChatbotDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

      {/* Floating Bottom-Right Launcher (When Chat is Closed) */}
      {!isChatOpen && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '28px',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
            color: '#090d16',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 18px rgba(56, 189, 248, 0.4)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 28px rgba(0, 0, 0, 0.6), 0 0 24px rgba(56, 189, 248, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 18px rgba(56, 189, 248, 0.4)';
          }}
          className="no-print"
          title="Open AI Resume Advisor Chatbot to discuss changes"
        >
          <Bot className="w-4 h-4" />
          <span>Discuss with AI</span>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#10b981',
              boxShadow: '0 0 6px #10b981'
            }}
          />
        </button>
      )}

    </div>
  );
}
