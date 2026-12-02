import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { generateLlmCompletion } from '../../services/llmService';
import FormattedTextArea from './FormattedTextArea';
import { 
  User, 
  FileText, 
  Briefcase, 
  Code, 
  GraduationCap, 
  Award, 
  Plus, 
  Trash2, 
  Sparkles, 
  ChevronDown, 
  ChevronUp,
  ChevronRight,
  BookOpen,
  ArrowUpDown,
  RotateCcw,
  FolderGit2,
  Layers,
  X
} from 'lucide-react';
import { DEFAULT_SECTION_ORDER, SECTION_ORDER_PRESETS } from '../../constants/defaultData';
import { formatProfileHandle } from '../../utils/linkUtils';

const SECTION_INFO = {
  summary: { label: 'Professional Summary', icon: FileText, color: 'text-amber-400' },
  skills: { label: 'Technical Skills Matrix', icon: Code, color: 'text-emerald-400' },
  experience: { label: 'Work Experience', icon: Briefcase, color: 'text-sky-400' },
  projects: { label: 'Featured Projects', icon: FolderGit2, color: 'text-purple-400' },
  education: { label: 'Education', icon: GraduationCap, color: 'text-indigo-400' },
  certifications: { label: 'Certifications & Achievements', icon: Award, color: 'text-amber-400' }
};

export default function EditorSidebar({ onOpenJournalExtractor }) {
  const { resumeData, updateResumeData, aiConfig, showToast } = useApp();

  // Accordion active sections
  const [openSections, setOpenSections] = useState({
    sectionOrder: false,
    personal: true,
    summary: false,
    experience: true,
    projects: false,
    skills: false,
    education: false,
    certifications: false
  });

  const [polishingField, setPolishingField] = useState(null);
  const [showCreateSection, setShowCreateSection] = useState(false);
  const [newCustomTitle, setNewCustomTitle] = useState('');
  const [newCustomLayout, setNewCustomLayout] = useState('list');
  const [newSkillCategoryName, setNewSkillCategoryName] = useState('');

  const toggleSection = (sec) => {
    setOpenSections(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  // Generic updater for personal info
  const handlePersonalChange = (field, val) => {
    updateResumeData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: val }
    }));
  };

  // AI Polish for Summary
  const handlePolishSummary = async () => {
    if (!resumeData.summary) return;
    setPolishingField('summary');
    try {
      const prompt = `Polish and strengthen this software engineer resume summary. Make it punchy, technical, and metrics-driven while preserving factual accuracy:
"${resumeData.summary}"

Output ONLY the revised 2-3 sentence summary without quotes or filler.`;

      const polished = await generateLlmCompletion({
        prompt,
        systemInstruction: 'You are a senior tech recruiter and engineering leader.',
        aiConfig
      });

      updateResumeData(prev => ({ ...prev, summary: polished.trim().replace(/^["']|["']$/g, '') }));
      showToast('Summary polished with AI!', 'success');
    } catch (e) {
      showToast(e.message || 'Failed to polish summary', 'error');
    } finally {
      setPolishingField(null);
    }
  };

  // AI Polish for an individual bullet point
  const handlePolishBullet = async (expId, bulletIndex, currentText) => {
    if (!currentText) return;
    const key = `${expId}-${bulletIndex}`;
    setPolishingField(key);

    try {
      const prompt = `Improve this software engineer resume bullet point using the STAR method (Action Verb + Technical Implementation + Quantifiable Result / Metric):
Current: "${currentText}"

Output ONLY the single revised bullet point without bullet symbol or quotation marks.`;

      const polished = await generateLlmCompletion({
        prompt,
        systemInstruction: 'You write world-class software engineering resume bullets.',
        aiConfig
      });

      updateResumeData(prev => ({
        ...prev,
        experience: prev.experience.map(exp => {
          if (exp.id === expId) {
            const newBullets = [...exp.bullets];
            newBullets[bulletIndex] = polished.trim().replace(/^[-*•]\s*/, '').replace(/^["']|["']$/g, '');
            return { ...exp, bullets: newBullets };
          }
          return exp;
        })
      }));

      showToast('Bullet point enhanced with STAR format!', 'success');
    } catch (e) {
      showToast(e.message || 'Failed to polish bullet', 'error');
    } finally {
      setPolishingField(null);
    }
  };

  // Experience Handlers
  const addExperience = () => {
    const newExp = {
      id: `exp-${Date.now()}`,
      role: 'Backend Engineer',
      company: 'Tech Enterprise',
      location: 'Remote',
      startDate: '2023',
      endDate: 'Present',
      current: true,
      bullets: ['Engineered scalable microservices handling concurrent requests with low latency.']
    };
    updateResumeData(prev => ({ ...prev, experience: [newExp, ...prev.experience] }));
  };

  const removeExperience = (id) => {
    updateResumeData(prev => ({ ...prev, experience: prev.experience.filter(e => e.id !== id) }));
  };

  const updateExperienceField = (id, field, val) => {
    updateResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(e => e.id === id ? { ...e, [field]: val } : e)
    }));
  };

  const addExperienceBullet = (expId) => {
    updateResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(e => e.id === expId ? { ...e, bullets: [...e.bullets, ''] } : e)
    }));
  };

  const updateExperienceBullet = (expId, bIdx, val) => {
    updateResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(e => {
        if (e.id === expId) {
          const bullets = [...e.bullets];
          bullets[bIdx] = val;
          return { ...e, bullets };
        }
        return e;
      })
    }));
  };

  const removeExperienceBullet = (expId, bIdx) => {
    updateResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(e => {
        if (e.id === expId) {
          return { ...e, bullets: e.bullets.filter((_, idx) => idx !== bIdx) };
        }
        return e;
      })
    }));
  };

  // Projects Handlers
  const addProject = () => {
    updateResumeData(prev => {
      const currentList = prev.projects || [];
      const num = currentList.length + 1;
      const newProj = {
        id: `proj-${Date.now()}`,
        name: `Project ${num}`,
        techStack: 'Tech Stack / Tools',
        link: '',
        bullets: ['Engineered scalable solution delivering measurable performance improvements.']
      };
      return { ...prev, projects: [newProj, ...currentList] };
    });
  };

  const removeProject = (id) => {
    updateResumeData(prev => ({ ...prev, projects: prev.projects.filter(p => p.id !== id) }));
  };

  const updateProjectField = (id, field, val) => {
    updateResumeData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, [field]: val } : p)
    }));
  };

  // Education Handlers
  const addEducation = () => {
    const newEdu = {
      id: `edu-${Date.now()}`,
      degree: 'B.S. in Computer Science',
      institution: 'University Name',
      location: 'City, State',
      startDate: '2018',
      endDate: '2022',
      gpa: '',
      highlights: ''
    };
    updateResumeData(prev => ({
      ...prev,
      education: [...(prev.education || []), newEdu]
    }));
  };

  const removeEducation = (id) => {
    updateResumeData(prev => ({
      ...prev,
      education: (prev.education || []).filter(e => e.id !== id)
    }));
  };

  const updateEducationField = (id, field, val) => {
    updateResumeData(prev => ({
      ...prev,
      education: (prev.education || []).map(e => e.id === id ? { ...e, [field]: val } : e)
    }));
  };

  // Certifications Handlers
  const addCertification = () => {
    const newCert = {
      id: `cert-${Date.now()}`,
      title: 'AWS Certified Solutions Architect',
      issuer: 'Amazon Web Services',
      date: '2023'
    };
    updateResumeData(prev => ({
      ...prev,
      certifications: [...(prev.certifications || []), newCert]
    }));
  };

  const removeCertification = (id) => {
    updateResumeData(prev => ({
      ...prev,
      certifications: (prev.certifications || []).filter(c => c.id !== id)
    }));
  };

  const updateCertificationField = (id, field, val) => {
    updateResumeData(prev => ({
      ...prev,
      certifications: (prev.certifications || []).map(c => c.id === id ? { ...c, [field]: val } : c)
    }));
  };

  // Current Section Order & Ranking Helper
  const currentSectionOrder = (resumeData.sectionOrder && resumeData.sectionOrder.length > 0)
    ? resumeData.sectionOrder
    : DEFAULT_SECTION_ORDER;

  const getSectionRank = (secKey) => {
    const idx = currentSectionOrder.indexOf(secKey);
    return idx >= 0 ? idx + 1 : null;
  };

  const getSectionDisplayName = (secKey) => {
    const customTitle = resumeData.sectionTitles?.[secKey];
    if (customTitle && customTitle.trim()) return customTitle.trim();
    const customSec = (resumeData.customSections || []).find(cs => cs.id === secKey);
    if (customSec) return customSec.title || 'Custom Section';
    return SECTION_INFO[secKey]?.label || secKey;
  };

  const updateSectionTitle = (secKey, newTitle) => {
    updateResumeData(prev => ({
      ...prev,
      sectionTitles: {
        ...(prev.sectionTitles || {}),
        [secKey]: newTitle
      },
      ...(secKey === 'certifications' ? { certificationsTitle: newTitle } : {})
    }));
  };

  const removeSectionFromOrder = (secKey) => {
    if (currentSectionOrder.length <= 1) {
      showToast('At least one section must remain active.', 'warning');
      return;
    }
    const label = getSectionDisplayName(secKey);
    updateResumeData(prev => ({
      ...prev,
      sectionOrder: (prev.sectionOrder && prev.sectionOrder.length > 0 ? prev.sectionOrder : DEFAULT_SECTION_ORDER)
        .filter(s => s !== secKey)
    }));
    showToast(`Removed "${label}" from resume layout`, 'info');
  };

  const restoreSectionToOrder = (secKey) => {
    updateResumeData(prev => {
      const order = prev.sectionOrder && prev.sectionOrder.length > 0 ? [...prev.sectionOrder] : [...DEFAULT_SECTION_ORDER];
      if (!order.includes(secKey)) {
        order.push(secKey);
      }
      return { ...prev, sectionOrder: order };
    });
    setOpenSections(prev => ({ ...prev, [secKey]: true }));
    showToast(`Added "${getSectionDisplayName(secKey)}" to resume`, 'success');
  };

  const handleCreateCustomSection = () => {
    const title = newCustomTitle.trim();
    if (!title) {
      showToast('Please enter a name for the new section.', 'warning');
      return;
    }
    const newId = `custom-${Date.now()}`;
    const newSection = {
      id: newId,
      title,
      layout: newCustomLayout,
      content: '',
      items: newCustomLayout === 'list' ? [
        {
          id: `item-${Date.now()}`,
          title: '',
          subtitle: '',
          date: '',
          description: '',
          bullets: []
        }
      ] : []
    };

    updateResumeData(prev => {
      const order = prev.sectionOrder && prev.sectionOrder.length > 0 ? [...prev.sectionOrder] : [...DEFAULT_SECTION_ORDER];
      return {
        ...prev,
        customSections: [...(prev.customSections || []), newSection],
        sectionOrder: [...order, newId],
        sectionTitles: {
          ...(prev.sectionTitles || {}),
          [newId]: title
        }
      };
    });

    setOpenSections(prev => ({ ...prev, [newId]: true }));
    setNewCustomTitle('');
    setShowCreateSection(false);
    showToast(`Created custom section "${title}"!`, 'success');
  };

  const deleteCustomSection = (secId) => {
    const target = (resumeData.customSections || []).find(cs => cs.id === secId);
    updateResumeData(prev => ({
      ...prev,
      customSections: (prev.customSections || []).filter(cs => cs.id !== secId),
      sectionOrder: (prev.sectionOrder || DEFAULT_SECTION_ORDER).filter(s => s !== secId)
    }));
    showToast(`Deleted custom section "${target?.title || 'Section'}"`, 'info');
  };

  const updateCustomSection = (secId, updater) => {
    updateResumeData(prev => ({
      ...prev,
      customSections: (prev.customSections || []).map(cs => cs.id === secId ? updater(cs) : cs)
    }));
  };

  const addSkillCategory = (categoryName) => {
    const name = (categoryName || newSkillCategoryName || '').trim();
    if (!name) {
      showToast('Enter a category name (e.g. Languages, Databases)', 'warning');
      return;
    }
    updateResumeData(prev => ({
      ...prev,
      skillCategories: [
        ...(prev.skillCategories || []),
        { id: `skills-${Date.now()}`, category: name, skills: [] }
      ]
    }));
    if (!categoryName) setNewSkillCategoryName('');
    showToast(`Added skill category "${name}"`, 'success');
  };

  const renameSkillCategory = (catId, newName) => {
    updateResumeData(prev => ({
      ...prev,
      skillCategories: (prev.skillCategories || []).map(c => c.id === catId ? { ...c, category: newName } : c)
    }));
  };

  const removeSkillCategory = (catId) => {
    updateResumeData(prev => ({
      ...prev,
      skillCategories: (prev.skillCategories || []).filter(c => c.id !== catId)
    }));
    showToast('Removed skill category', 'info');
  };

  // Section Level Reordering
  const moveSection = (index, direction) => {
    const order = [...currentSectionOrder];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= order.length) return;
    const temp = order[index];
    order[index] = order[targetIdx];
    order[targetIdx] = temp;
    updateResumeData(prev => ({ ...prev, sectionOrder: order }));
    showToast(`Moved ${getSectionDisplayName(temp)} ${direction}`, 'info');
  };

  const applyPresetOrder = (preset) => {
    updateResumeData(prev => ({ ...prev, sectionOrder: [...preset.order] }));
    showToast(`Applied preset: ${preset.label}`, 'success');
  };

  const resetSectionOrder = () => {
    updateResumeData(prev => ({ ...prev, sectionOrder: [...DEFAULT_SECTION_ORDER] }));
    showToast('Reset to standard SWE layout', 'info');
  };

  // Item Level Reordering: Experience
  const moveExperience = (index, direction) => {
    const list = [...(resumeData.experience || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateResumeData(prev => ({ ...prev, experience: list }));
    showToast(`Moved role "${temp.role || temp.company}" ${direction}`, 'info');
  };

  const moveExperienceBullet = (expId, bIdx, direction) => {
    updateResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => {
        if (exp.id === expId) {
          const bullets = [...exp.bullets];
          const target = direction === 'up' ? bIdx - 1 : bIdx + 1;
          if (target < 0 || target >= bullets.length) return exp;
          const temp = bullets[bIdx];
          bullets[bIdx] = bullets[target];
          bullets[target] = temp;
          return { ...exp, bullets };
        }
        return exp;
      })
    }));
  };

  // Item Level Reordering: Projects
  const moveProject = (index, direction) => {
    const list = [...(resumeData.projects || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateResumeData(prev => ({ ...prev, projects: list }));
    showToast(`Moved project "${temp.name || 'Project'}" ${direction}`, 'info');
  };

  // Item Level Reordering: Skills
  const moveSkillCategory = (index, direction) => {
    const list = [...(resumeData.skillCategories || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateResumeData(prev => ({ ...prev, skillCategories: list }));
    showToast(`Moved category "${temp.category}" ${direction}`, 'info');
  };

  // Item Level Reordering: Education
  const moveEducation = (index, direction) => {
    const list = [...(resumeData.education || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateResumeData(prev => ({ ...prev, education: list }));
    showToast(`Moved education entry ${direction}`, 'info');
  };

  // Item Level Reordering: Certifications
  const moveCertification = (index, direction) => {
    const list = [...(resumeData.certifications || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateResumeData(prev => ({ ...prev, certifications: list }));
    showToast(`Moved certification ${direction}`, 'info');
  };

  const expandAll = () => {
    setOpenSections({
      sectionOrder: true,
      personal: true,
      summary: true,
      experience: true,
      projects: true,
      skills: true,
      education: true,
      certifications: true
    });
  };

  const collapseAll = () => {
    setOpenSections({
      sectionOrder: false,
      personal: false,
      summary: false,
      experience: false,
      projects: false,
      skills: false,
      education: false,
      certifications: false
    });
  };

  return (
    <div style={{
      width: '100%',
      minWidth: '440px',
      maxWidth: '760px',
      flex: '1 1 560px',
      height: '100%',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      paddingRight: '8px'
    }} className="no-print">
      
      {/* Action Banner: Journal Bridge */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        borderRadius: 'var(--radius-md)',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BookOpen className="w-4 h-4 text-sky-400" />
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc' }}>
            Have work in your Dev Journal?
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenJournalExtractor}
          style={{
            padding: '5px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--accent-primary)',
            color: '#090d16',
            fontSize: '11px',
            fontWeight: 700,
            whiteSpace: 'nowrap'
          }}
        >
          Import to Resume
        </button>
      </div>

      {/* Quick Section Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 4px',
        flexShrink: 0
      }}>
        <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-muted)' }}>
          Resume Sections
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={expandAll}
            style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 600 }}
          >
            Expand All
          </button>
          <span style={{ color: 'var(--border-medium)', fontSize: '10px' }}>•</span>
          <button
            type="button"
            onClick={collapseAll}
            style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Accordion 1: Personal Info */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('personal')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User className="w-4 h-4 text-sky-400" />
            <span>Personal Information</span>
          </div>
          {openSections.personal ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {openSections.personal && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Full Name</label>
              <input
                type="text"
                value={resumeData.personalInfo.fullName}
                onChange={e => handlePersonalChange('fullName', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <FormattedTextArea
              singleLine
              label="Professional Title"
              value={resumeData.personalInfo.title}
              onChange={val => handlePersonalChange('title', val)}
              placeholder="e.g. Senior Backend Engineer"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Email</label>
                <input
                  type="email"
                  value={resumeData.personalInfo.email}
                  onChange={e => handlePersonalChange('email', e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Phone</label>
                <input
                  type="text"
                  value={resumeData.personalInfo.phone}
                  onChange={e => handlePersonalChange('phone', e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Location</label>
                <input
                  type="text"
                  value={resumeData.personalInfo.location}
                  onChange={e => handlePersonalChange('location', e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>GitHub</label>
                <input
                  type="text"
                  value={resumeData.personalInfo.github || ''}
                  onChange={e => handlePersonalChange('github', e.target.value)}
                  onBlur={e => {
                    const clean = formatProfileHandle(e.target.value, 'github');
                    if (clean !== e.target.value) handlePersonalChange('github', clean);
                  }}
                  placeholder="e.g. subhojitp76"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>LinkedIn</label>
                <input
                  type="text"
                  value={resumeData.personalInfo.linkedin || ''}
                  onChange={e => handlePersonalChange('linkedin', e.target.value)}
                  onBlur={e => {
                    const clean = formatProfileHandle(e.target.value, 'linkedin');
                    if (clean !== e.target.value) handlePersonalChange('linkedin', clean);
                  }}
                  placeholder="e.g. subhojitp76"
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Portfolio</label>
                <input
                  type="text"
                  value={resumeData.personalInfo.portfolio || ''}
                  onChange={e => handlePersonalChange('portfolio', e.target.value)}
                  onBlur={e => {
                    const clean = formatProfileHandle(e.target.value, 'portfolio');
                    if (clean !== e.target.value) handlePersonalChange('portfolio', clean);
                  }}
                  placeholder="e.g. subhadeep.engineer"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section Order & Presets Accordion */}
      <div className="glass-panel" style={{
        overflow: 'hidden',
        flexShrink: 0,
        border: '1px solid rgba(56, 189, 248, 0.3)',
        background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.75) 0%, rgba(30, 41, 59, 0.45) 100%)'
      }}>
        <button
          type="button"
          onClick={() => toggleSection('sectionOrder')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.7)',
            fontSize: '13px',
            fontWeight: 700,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowUpDown className="w-4 h-4 text-sky-400" />
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Section Order & Presets</span>
              <span style={{
                fontSize: '9.5px',
                fontWeight: 700,
                color: '#38bdf8',
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                padding: '1px 6px',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.4px'
              }}>
                Reorderable
              </span>
            </span>
          </div>
          {openSections.sectionOrder ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {openSections.sectionOrder && (
          <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Quick presets */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Quick Hierarchy Presets:
                </span>
                <button
                  type="button"
                  onClick={resetSectionOrder}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '10.5px',
                    color: '#94a3b8',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                  title="Reset to default standard SWE order"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Default</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {SECTION_ORDER_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPresetOrder(preset)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: 'rgba(30, 41, 59, 0.8)',
                      border: '1px solid var(--border-subtle)',
                      color: '#f1f5f9',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title={preset.subtitle}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reorderable & Editable Section List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Active Sections (Edit names, reorder, or remove):
                </span>
              </div>

              {currentSectionOrder.map((secKey, idx) => {
                const info = SECTION_INFO[secKey] || { label: getSectionDisplayName(secKey), icon: Layers, color: 'text-sky-400' };
                const IconComponent = info.icon;
                const displayName = getSectionDisplayName(secKey);

                return (
                  <div
                    key={secKey}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '20px',
                        height: '20px',
                        borderRadius: '4px',
                        background: 'rgba(56, 189, 248, 0.15)',
                        color: '#38bdf8',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        flexShrink: 0
                      }}>
                        #{idx + 1}
                      </span>
                      <IconComponent className={`w-4 h-4 ${info.color} flex-shrink-0`} />
                      <input
                        type="text"
                        value={resumeData.sectionTitles?.[secKey] ?? displayName}
                        onChange={e => updateSectionTitle(secKey, e.target.value)}
                        placeholder={info.label}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#f8fafc',
                          background: 'rgba(30, 41, 59, 0.45)',
                          border: '1px solid rgba(148, 163, 184, 0.15)',
                          borderRadius: '4px',
                          padding: '3px 7px'
                        }}
                        title="Edit section heading"
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 'up')}
                        disabled={idx === 0}
                        title={`Move ${displayName} up`}
                        style={{
                          padding: '4px 5px',
                          borderRadius: '4px',
                          background: idx === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.05)',
                          color: idx === 0 ? 'rgba(255, 255, 255, 0.2)' : '#e2e8f0',
                          border: 'none',
                          cursor: idx === 0 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 'down')}
                        disabled={idx === currentSectionOrder.length - 1}
                        title={`Move ${displayName} down`}
                        style={{
                          padding: '4px 5px',
                          borderRadius: '4px',
                          background: idx === currentSectionOrder.length - 1 ? 'transparent' : 'rgba(255, 255, 255, 0.05)',
                          color: idx === currentSectionOrder.length - 1 ? 'rgba(255, 255, 255, 0.2)' : '#e2e8f0',
                          border: 'none',
                          cursor: idx === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSectionFromOrder(secKey)}
                        disabled={currentSectionOrder.length <= 1}
                        title={`Remove ${displayName} from resume`}
                        style={{
                          padding: '4px 5px',
                          borderRadius: '4px',
                          background: 'transparent',
                          color: currentSectionOrder.length <= 1 ? 'rgba(255,255,255,0.15)' : '#94a3b8',
                          border: 'none',
                          cursor: currentSectionOrder.length <= 1 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <X className="w-3.5 h-3.5 hover:text-rose-400" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Removed / Hidden Sections that can be re-added */}
            {(() => {
              const allKnownKeys = [
                ...DEFAULT_SECTION_ORDER,
                ...(resumeData.customSections || []).map(cs => cs.id)
              ];
              const hiddenKeys = allKnownKeys.filter(k => !currentSectionOrder.includes(k));
              if (hiddenKeys.length === 0) return null;

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '4px', borderTop: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Hidden Sections (Click to re-add):
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {hiddenKeys.map(k => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => restoreSectionToOrder(k)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 9px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 600,
                          background: 'rgba(56, 189, 248, 0.1)',
                          border: '1px dashed rgba(56, 189, 248, 0.35)',
                          color: '#38bdf8',
                          cursor: 'pointer'
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        <span>{getSectionDisplayName(k)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Create Custom Section */}
            <div style={{ paddingTop: '4px', borderTop: '1px solid var(--border-subtle)' }}>
              {!showCreateSection ? (
                <button
                  type="button"
                  onClick={() => setShowCreateSection(true)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(56, 189, 248, 0.12)',
                    border: '1px dashed rgba(56, 189, 248, 0.4)',
                    color: '#38bdf8',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Custom Section</span>
                </button>
              ) : (
                <div style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#f8fafc' }}>
                      New Custom Section
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCreateSection(false)}
                      style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={newCustomTitle}
                    onChange={e => setNewCustomTitle(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleCreateCustomSection())}
                    placeholder="Section name (e.g. Publications, Languages, Awards, Volunteer)"
                    style={{ width: '100%', fontSize: '12px' }}
                  />

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Format:</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {[
                        { id: 'list', label: 'Entries & Bullets' },
                        { id: 'paragraph', label: 'Paragraph' },
                        { id: 'tags', label: 'Tags / List' }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setNewCustomLayout(opt.id)}
                          style={{
                            padding: '3px 8px',
                            fontSize: '10.5px',
                            fontWeight: 600,
                            borderRadius: '4px',
                            background: newCustomLayout === opt.id ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.7)',
                            color: newCustomLayout === opt.id ? '#090d16' : '#cbd5e1',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCreateCustomSection}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--accent-primary)',
                      color: '#090d16',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    Add Section to Resume
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Accordion 2: Summary */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('summary')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>{getSectionDisplayName('summary')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)'
            }} title={`Position #${getSectionRank('summary')} in Resume Layout`}>
              {getSectionRank('summary') ? `#${getSectionRank('summary')}` : 'Hidden'}
            </span>
            {openSections.summary ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </button>

        {openSections.summary && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Editable Section Heading */}
            <div>
              <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Heading
              </label>
              <input
                type="text"
                value={resumeData.sectionTitles?.summary ?? ''}
                onChange={e => updateSectionTitle('summary', e.target.value)}
                placeholder="Professional Summary"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            {/* Section Position Quick Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Position on Resume: <strong style={{ color: '#38bdf8' }}>#{getSectionRank('summary')} of {currentSectionOrder.length}</strong>
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('summary'), 'up')}
                  disabled={currentSectionOrder.indexOf('summary') === 0}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('summary') === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('summary') === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Summary section up"
                >
                  ▲ Move Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('summary'), 'down')}
                  disabled={currentSectionOrder.indexOf('summary') === currentSectionOrder.length - 1}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('summary') === currentSectionOrder.length - 1 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('summary') === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Summary section down"
                >
                  ▼ Move Down
                </button>
              </div>
            </div>
            <FormattedTextArea
              rows={5}
              value={resumeData.summary}
              onChange={val => updateResumeData(prev => ({ ...prev, summary: val }))}
              placeholder="Concise overview of your technical expertise..."
              style={{ fontSize: '13px', lineHeight: 1.5 }}
            />
            <button
              type="button"
              onClick={handlePolishSummary}
              disabled={polishingField === 'summary'}
              style={{
                alignSelf: 'flex-start',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              <Sparkles className={`w-3.5 h-3.5 ${polishingField === 'summary' ? 'animate-spin' : ''}`} />
              <span>{polishingField === 'summary' ? 'Polishing...' : '⚡ AI Polish Summary'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Accordion 3: Work Experience */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('experience')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase className="w-4 h-4 text-sky-400" />
            <span>{getSectionDisplayName('experience')} ({resumeData.experience.length})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)'
            }} title={`Position #${getSectionRank('experience')} in Resume Layout`}>
              {getSectionRank('experience') ? `#${getSectionRank('experience')}` : 'Hidden'}
            </span>
            {openSections.experience ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </button>

        {openSections.experience && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Editable Section Heading */}
            <div>
              <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Heading
              </label>
              <input
                type="text"
                value={resumeData.sectionTitles?.experience ?? ''}
                onChange={e => updateSectionTitle('experience', e.target.value)}
                placeholder="Work Experience"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            {/* Section Position Quick Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Position on Resume: <strong style={{ color: '#38bdf8' }}>#{getSectionRank('experience')} of {currentSectionOrder.length}</strong>
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('experience'), 'up')}
                  disabled={currentSectionOrder.indexOf('experience') === 0}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('experience') === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('experience') === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Work Experience section up"
                >
                  ▲ Move Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('experience'), 'down')}
                  disabled={currentSectionOrder.indexOf('experience') === currentSectionOrder.length - 1}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('experience') === currentSectionOrder.length - 1 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('experience') === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Work Experience section down"
                >
                  ▼ Move Down
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={addExperience}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px dashed var(--border-medium)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Add Role</span>
            </button>

            {resumeData.experience.map((exp, expIdx) => (
              <div key={exp.id} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      padding: '1px 6px',
                      borderRadius: '4px'
                    }}>
                      #{expIdx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc' }}>
                      {exp.role || 'New Role'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => moveExperience(expIdx, 'up')}
                      disabled={expIdx === 0}
                      title="Move role up"
                      style={{
                        padding: '4px',
                        color: expIdx === 0 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: expIdx === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronUp className="w-3.5 h-3.5 hover:text-sky-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveExperience(expIdx, 'down')}
                      disabled={expIdx === resumeData.experience.length - 1}
                      title="Move role down"
                      style={{
                        padding: '4px',
                        color: expIdx === resumeData.experience.length - 1 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: expIdx === resumeData.experience.length - 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronDown className="w-3.5 h-3.5 hover:text-sky-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      style={{ color: 'var(--text-muted)', padding: '4px', marginLeft: '2px' }}
                      title="Delete role"
                    >
                      <Trash2 className="w-3.5 h-3.5 hover:text-rose-400" />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <FormattedTextArea
                    singleLine
                    label="Role Title"
                    value={exp.role}
                    onChange={val => updateExperienceField(exp.id, 'role', val)}
                  />
                  <FormattedTextArea
                    singleLine
                    label="Company"
                    value={exp.company}
                    onChange={val => updateExperienceField(exp.id, 'company', val)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Start Date</label>
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={e => updateExperienceField(exp.id, 'startDate', e.target.value)}
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>End Date</label>
                    <input
                      type="text"
                      value={exp.endDate}
                      onChange={e => updateExperienceField(exp.id, 'endDate', e.target.value)}
                      placeholder="Present"
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Location</label>
                    <input
                      type="text"
                      value={exp.location}
                      onChange={e => updateExperienceField(exp.id, 'location', e.target.value)}
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                </div>

                {/* Bullets */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Achievement Bullets
                  </label>
                  {exp.bullets.map((b, bIdx) => {
                    const polishKey = `${exp.id}-${bIdx}`;
                    return (
                      <div key={bIdx} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                          <button
                            type="button"
                            onClick={() => moveExperienceBullet(exp.id, bIdx, 'up')}
                            disabled={bIdx === 0}
                            style={{
                              padding: '2px',
                              color: bIdx === 0 ? 'rgba(255, 255, 255, 0.15)' : 'var(--text-muted)',
                              background: 'transparent',
                              border: 'none',
                              cursor: bIdx === 0 ? 'not-allowed' : 'pointer'
                            }}
                            title="Move bullet up"
                          >
                            <ChevronUp className="w-3 h-3 hover:text-sky-400" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveExperienceBullet(exp.id, bIdx, 'down')}
                            disabled={bIdx === exp.bullets.length - 1}
                            style={{
                              padding: '2px',
                              color: bIdx === exp.bullets.length - 1 ? 'rgba(255, 255, 255, 0.15)' : 'var(--text-muted)',
                              background: 'transparent',
                              border: 'none',
                              cursor: bIdx === exp.bullets.length - 1 ? 'not-allowed' : 'pointer'
                            }}
                            title="Move bullet down"
                          >
                            <ChevronDown className="w-3 h-3 hover:text-sky-400" />
                          </button>
                        </div>

                        <FormattedTextArea
                          rows={3}
                          compact
                          value={b}
                          onChange={val => updateExperienceBullet(exp.id, bIdx, val)}
                          placeholder="Action verb + what you built + measurable impact..."
                          style={{ fontSize: '12.5px', lineHeight: 1.45 }}
                        />
                        <button
                          type="button"
                          onClick={() => handlePolishBullet(exp.id, bIdx, b)}
                          disabled={polishingField === polishKey}
                          style={{
                            padding: '6px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(56, 189, 248, 0.1)',
                            color: '#38bdf8',
                            border: '1px solid rgba(56, 189, 248, 0.2)'
                          }}
                          title="Improve with STAR framework"
                        >
                          <Sparkles className={`w-3.5 h-3.5 ${polishingField === polishKey ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExperienceBullet(exp.id, bIdx)}
                          style={{ color: 'var(--text-muted)', padding: '4px' }}
                          title="Remove bullet"
                        >
                          &times;
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => addExperienceBullet(exp.id)}
                    style={{ fontSize: '11px', color: '#38bdf8', alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Bullet Point</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 4: Projects */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('projects')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code className="w-4 h-4 text-purple-400" />
            <span>{getSectionDisplayName('projects')} ({resumeData.projects.length})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)'
            }} title={`Position #${getSectionRank('projects')} in Resume Layout`}>
              {getSectionRank('projects') ? `#${getSectionRank('projects')}` : 'Hidden'}
            </span>
            {openSections.projects ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </button>

        {openSections.projects && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Editable Section Heading */}
            <div>
              <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Heading
              </label>
              <input
                type="text"
                value={resumeData.sectionTitles?.projects ?? ''}
                onChange={e => updateSectionTitle('projects', e.target.value)}
                placeholder="Featured Engineering Projects"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            {/* Section Position Quick Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Position on Resume: <strong style={{ color: '#38bdf8' }}>#{getSectionRank('projects')} of {currentSectionOrder.length}</strong>
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('projects'), 'up')}
                  disabled={currentSectionOrder.indexOf('projects') === 0}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('projects') === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('projects') === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Projects section up"
                >
                  ▲ Move Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('projects'), 'down')}
                  disabled={currentSectionOrder.indexOf('projects') === currentSectionOrder.length - 1}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('projects') === currentSectionOrder.length - 1 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('projects') === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Projects section down"
                >
                  ▼ Move Down
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={addProject}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px dashed var(--border-medium)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              <Plus className="w-3.5 h-3.5 text-purple-400" />
              <span>Add Project</span>
            </button>

            {resumeData.projects.map((proj, projIdx) => (
              <div key={proj.id} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      padding: '1px 6px',
                      borderRadius: '4px'
                    }}>
                      #{projIdx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc' }}>
                      {proj.name || 'New Project'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => moveProject(projIdx, 'up')}
                      disabled={projIdx === 0}
                      title="Move project up"
                      style={{
                        padding: '4px',
                        color: projIdx === 0 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: projIdx === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronUp className="w-3.5 h-3.5 hover:text-purple-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveProject(projIdx, 'down')}
                      disabled={projIdx === resumeData.projects.length - 1}
                      title="Move project down"
                      style={{
                        padding: '4px',
                        color: projIdx === resumeData.projects.length - 1 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: projIdx === resumeData.projects.length - 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronDown className="w-3.5 h-3.5 hover:text-purple-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      style={{ color: 'var(--text-muted)', padding: '4px', marginLeft: '2px' }}
                      title="Delete project"
                    >
                      <Trash2 className="w-3.5 h-3.5 hover:text-rose-400" />
                    </button>
                  </div>
                </div>

                <FormattedTextArea
                  singleLine
                  label="Project Name"
                  value={proj.name}
                  onChange={val => updateProjectField(proj.id, 'name', val)}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Repository / Demo Link</label>
                    <input
                      type="text"
                      value={proj.link || ''}
                      onChange={e => updateProjectField(proj.id, 'link', e.target.value)}
                      placeholder="github.com/username/project"
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Date / Period (Optional)</label>
                    <input
                      type="text"
                      value={proj.date || ''}
                      onChange={e => updateProjectField(proj.id, 'date', e.target.value)}
                      placeholder="e.g. Jan 2025 - Present"
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>
                      Sub-line Label (clear to hide)
                    </label>
                    <input
                      type="text"
                      value={proj.techLabel !== undefined ? proj.techLabel : 'Technologies:'}
                      onChange={e => updateProjectField(proj.id, 'techLabel', e.target.value)}
                      placeholder="None (no prefix)"
                      style={{ width: '100%', fontSize: '12px' }}
                    />
                  </div>
                  <FormattedTextArea
                    singleLine
                    label="Tech Stack / Sub-line Text"
                    value={proj.techStack || ''}
                    onChange={val => updateProjectField(proj.id, 'techStack', val)}
                    placeholder="Go, Raft, gRPC, Redis, Docker (or custom details)"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    Description / Bullets
                  </label>
                  <FormattedTextArea
                    rows={4}
                    compact
                    value={proj.bullets.join('\n')}
                    onChange={val => updateProjectField(proj.id, 'bullets', val.split('\n'))}
                    placeholder="Describe implementation and performance achievements..."
                    style={{ fontSize: '12.5px', lineHeight: 1.45 }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 5: Skills */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('skills')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code className="w-4 h-4 text-emerald-400" />
            <span>{getSectionDisplayName('skills')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)'
            }} title={`Position #${getSectionRank('skills')} in Resume Layout`}>
              {getSectionRank('skills') ? `#${getSectionRank('skills')}` : 'Hidden'}
            </span>
            {openSections.skills ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </button>

        {openSections.skills && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Editable Section Heading */}
            <div>
              <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Heading
              </label>
              <input
                type="text"
                value={resumeData.sectionTitles?.skills ?? ''}
                onChange={e => updateSectionTitle('skills', e.target.value)}
                placeholder="Technical Skills"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            {/* Section Position Quick Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Position on Resume: <strong style={{ color: '#38bdf8' }}>#{getSectionRank('skills')} of {currentSectionOrder.length}</strong>
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('skills'), 'up')}
                  disabled={currentSectionOrder.indexOf('skills') === 0}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('skills') === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('skills') === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Skills section up"
                >
                  ▲ Move Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('skills'), 'down')}
                  disabled={currentSectionOrder.indexOf('skills') === currentSectionOrder.length - 1}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('skills') === currentSectionOrder.length - 1 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('skills') === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Skills section down"
                >
                  ▼ Move Down
                </button>
              </div>
            </div>

            {resumeData.skillCategories.map((cat, catIdx) => (
              <div key={cat.id} style={{
                background: 'rgba(15, 23, 42, 0.4)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontSize: '9.5px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      flexShrink: 0
                    }}>
                      #{catIdx + 1}
                    </span>
                    <input
                      type="text"
                      value={cat.category}
                      onChange={e => renameSkillCategory(cat.id, e.target.value)}
                      placeholder="Category name (e.g. Languages, Databases)"
                      style={{
                        flex: 1,
                        minWidth: 0,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: '#f8fafc',
                        background: 'rgba(30, 41, 59, 0.5)',
                        border: '1px solid rgba(148, 163, 184, 0.2)',
                        borderRadius: '4px',
                        padding: '2px 7px'
                      }}
                      title="Edit skill category name"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => moveSkillCategory(catIdx, 'up')}
                      disabled={catIdx === 0}
                      title="Move skill category up"
                      style={{
                        padding: '3px 5px',
                        color: catIdx === 0 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: catIdx === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronUp className="w-3.5 h-3.5 hover:text-emerald-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSkillCategory(catIdx, 'down')}
                      disabled={catIdx === resumeData.skillCategories.length - 1}
                      title="Move skill category down"
                      style={{
                        padding: '3px 5px',
                        color: catIdx === resumeData.skillCategories.length - 1 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: catIdx === resumeData.skillCategories.length - 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronDown className="w-3.5 h-3.5 hover:text-emerald-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSkillCategory(cat.id)}
                      title="Delete skill category"
                      style={{
                        padding: '3px 5px',
                        color: 'var(--text-muted)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5 hover:text-rose-400" />
                    </button>
                  </div>
                </div>

                <FormattedTextArea
                  singleLine
                  label="Skills (comma-separated)"
                  value={cat.skills.join(', ')}
                  onChange={val => {
                    const newSkills = val.split(',').map(s => s.trim()).filter(Boolean);
                    updateResumeData(prev => ({
                      ...prev,
                      skillCategories: prev.skillCategories.map(c => c.id === cat.id ? { ...c, skills: newSkills } : c)
                    }));
                  }}
                  placeholder="Comma-separated skills (e.g. Go, TypeScript, Python)"
                />
              </div>
            ))}

            {/* Add New Skill Category */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.45)',
              border: '1px dashed var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  value={newSkillCategoryName}
                  onChange={e => setNewSkillCategoryName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkillCategory())}
                  placeholder="New category (e.g. Languages, Databases, Cloud)..."
                  style={{ flex: 1, fontSize: '12px' }}
                />
                <button
                  type="button"
                  onClick={() => addSkillCategory()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(52, 211, 153, 0.15)',
                    border: '1px solid rgba(52, 211, 153, 0.35)',
                    color: '#34d399',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Quick add:</span>
                {['Languages', 'Databases', 'Frameworks', 'Cloud & DevOps', 'Tools'].map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => addSkillCategory(preset)}
                    style={{
                      fontSize: '10px',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      background: 'rgba(30, 41, 59, 0.7)',
                      border: '1px solid var(--border-subtle)',
                      color: '#cbd5e1',
                      cursor: 'pointer'
                    }}
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Accordion 6: Education */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('education')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GraduationCap className="w-4 h-4 text-sky-400" />
            <span>{getSectionDisplayName('education')} ({(resumeData.education || []).length})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)'
            }} title={`Position #${getSectionRank('education')} in Resume Layout`}>
              {getSectionRank('education') ? `#${getSectionRank('education')}` : 'Hidden'}
            </span>
            {openSections.education ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </button>

        {openSections.education && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Editable Section Heading */}
            <div>
              <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Heading
              </label>
              <input
                type="text"
                value={resumeData.sectionTitles?.education ?? ''}
                onChange={e => updateSectionTitle('education', e.target.value)}
                placeholder="Education"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            {/* Section Position Quick Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Position on Resume: <strong style={{ color: '#38bdf8' }}>#{getSectionRank('education')} of {currentSectionOrder.length}</strong>
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('education'), 'up')}
                  disabled={currentSectionOrder.indexOf('education') === 0}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('education') === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('education') === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Education section up"
                >
                  ▲ Move Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('education'), 'down')}
                  disabled={currentSectionOrder.indexOf('education') === currentSectionOrder.length - 1}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('education') === currentSectionOrder.length - 1 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('education') === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Education section down"
                >
                  ▼ Move Down
                </button>
              </div>
            </div>

            {/* Bottom Layout Selector */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              padding: '8px 10px', 
              background: 'rgba(15, 23, 42, 0.4)', 
              borderRadius: 'var(--radius-sm)', 
              border: '1px solid var(--border-subtle)' 
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Bottom Sections Layout:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => updateResumeData(prev => ({ ...prev, bottomLayout: 'grid' }))}
                  style={{
                    padding: '3px 8px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    fontWeight: 600,
                    background: (resumeData.bottomLayout || 'grid') === 'grid' ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.6)',
                    color: (resumeData.bottomLayout || 'grid') === 'grid' ? '#090d16' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  2-Col Grid
                </button>
                <button
                  type="button"
                  onClick={() => updateResumeData(prev => ({ ...prev, bottomLayout: 'stacked' }))}
                  style={{
                    padding: '3px 8px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    fontWeight: 600,
                    background: (resumeData.bottomLayout || 'grid') === 'stacked' ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.6)',
                    color: (resumeData.bottomLayout || 'grid') === 'stacked' ? '#090d16' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Stacked
                </button>
              </div>
            </div>

            {/* Education Primary Display Selector */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              padding: '8px 10px', 
              background: 'rgba(15, 23, 42, 0.4)', 
              borderRadius: 'var(--radius-sm)', 
              border: '1px solid var(--border-subtle)' 
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Primary Display:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => updateResumeData(prev => ({ ...prev, educationPrimaryField: 'degree' }))}
                  style={{
                    padding: '3px 8px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    fontWeight: 600,
                    background: (resumeData.educationPrimaryField || 'degree') === 'degree' ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.6)',
                    color: (resumeData.educationPrimaryField || 'degree') === 'degree' ? '#090d16' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Degree First
                </button>
                <button
                  type="button"
                  onClick={() => updateResumeData(prev => ({ ...prev, educationPrimaryField: 'institution' }))}
                  style={{
                    padding: '3px 8px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    fontWeight: 600,
                    background: resumeData.educationPrimaryField === 'institution' ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.6)',
                    color: resumeData.educationPrimaryField === 'institution' ? '#090d16' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  College First
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={addEducation}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px dashed var(--border-medium)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              <span>Add Education</span>
            </button>

            {(resumeData.education || []).map((edu, eduIdx) => (
              <div key={edu.id} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      padding: '1px 6px',
                      borderRadius: '4px'
                    }}>
                      #{eduIdx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc' }}>
                      {edu.degree || 'Degree'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => moveEducation(eduIdx, 'up')}
                      disabled={eduIdx === 0}
                      title="Move education up"
                      style={{
                        padding: '4px',
                        color: eduIdx === 0 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: eduIdx === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronUp className="w-3.5 h-3.5 hover:text-sky-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveEducation(eduIdx, 'down')}
                      disabled={eduIdx === (resumeData.education || []).length - 1}
                      title="Move education down"
                      style={{
                        padding: '4px',
                        color: eduIdx === (resumeData.education || []).length - 1 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: eduIdx === (resumeData.education || []).length - 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronDown className="w-3.5 h-3.5 hover:text-sky-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      style={{ color: 'var(--text-muted)', padding: '4px', marginLeft: '2px' }}
                      title="Delete education"
                    >
                      <Trash2 className="w-3.5 h-3.5 hover:text-rose-400" />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {(resumeData.educationPrimaryField || 'degree') === 'institution'
                      ? 'Order: College (Primary) → Degree'
                      : 'Order: Degree (Primary) → College'}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateResumeData(prev => ({
                      ...prev,
                      educationPrimaryField: prev.educationPrimaryField === 'institution' ? 'degree' : 'institution'
                    }))}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: 'rgba(56, 189, 248, 0.12)',
                      border: '1px solid rgba(56, 189, 248, 0.3)',
                      color: '#38bdf8',
                      fontSize: '10.5px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                    title="Swap Degree and College order on resume and in editor"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    <span>Swap Degree ↔ College</span>
                  </button>
                </div>

                {(resumeData.educationPrimaryField || 'degree') === 'institution' ? (
                  <>
                    <FormattedTextArea
                      singleLine
                      label="Institution / University (Primary)"
                      value={edu.institution}
                      onChange={val => updateEducationField(edu.id, 'institution', val)}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <FormattedTextArea
                        singleLine
                        label="Degree / Program (Secondary)"
                        value={edu.degree}
                        onChange={val => updateEducationField(edu.id, 'degree', val)}
                      />
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>Location</label>
                        <input
                          type="text"
                          value={edu.location}
                          onChange={e => updateEducationField(edu.id, 'location', e.target.value)}
                          style={{ width: '100%', fontSize: '12.5px' }}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <FormattedTextArea
                      singleLine
                      label="Degree / Program (Primary)"
                      value={edu.degree}
                      onChange={val => updateEducationField(edu.id, 'degree', val)}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <FormattedTextArea
                        singleLine
                        label="Institution / University (Secondary)"
                        value={edu.institution}
                        onChange={val => updateEducationField(edu.id, 'institution', val)}
                      />
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>Location</label>
                        <input
                          type="text"
                          value={edu.location}
                          onChange={e => updateEducationField(edu.id, 'location', e.target.value)}
                          style={{ width: '100%', fontSize: '12.5px' }}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Start Date</label>
                    <input
                      type="text"
                      value={edu.startDate}
                      onChange={e => updateEducationField(edu.id, 'startDate', e.target.value)}
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>End Date</label>
                    <input
                      type="text"
                      value={edu.endDate}
                      onChange={e => updateEducationField(edu.id, 'endDate', e.target.value)}
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>GPA / CGPA</label>
                    <input
                      type="text"
                      value={edu.gpa || ''}
                      onChange={e => updateEducationField(edu.id, 'gpa', e.target.value)}
                      placeholder="E.g., CGPA: 8.29 or 3.8 / 4.0"
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                  <FormattedTextArea
                    singleLine
                    label="Honors / Coursework (Optional)"
                    value={edu.highlights || ''}
                    onChange={val => updateEducationField(edu.id, 'highlights', val)}
                    placeholder="E.g., Magna Cum Laude"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 7: Certifications */}
      <div className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => toggleSection('certifications')}
          style={{
            width: '100%',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.6)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#f8fafc'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award className="w-4 h-4 text-amber-400" />
            <span>{getSectionDisplayName('certifications')} ({(resumeData.certifications || []).length})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)'
            }} title={`Position #${getSectionRank('certifications')} in Resume Layout`}>
              {getSectionRank('certifications') ? `#${getSectionRank('certifications')}` : 'Hidden'}
            </span>
            {openSections.certifications ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </button>

        {openSections.certifications && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Editable Section Heading */}
            <div>
              <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Heading
              </label>
              <input
                type="text"
                value={resumeData.sectionTitles?.certifications ?? resumeData.certificationsTitle ?? ''}
                onChange={e => updateSectionTitle('certifications', e.target.value)}
                placeholder="Certifications & Achievements"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            {/* Section Position Quick Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Position on Resume: <strong style={{ color: '#38bdf8' }}>#{getSectionRank('certifications')} of {currentSectionOrder.length}</strong>
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('certifications'), 'up')}
                  disabled={currentSectionOrder.indexOf('certifications') === 0}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('certifications') === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('certifications') === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Certifications section up"
                >
                  ▲ Move Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(currentSectionOrder.indexOf('certifications'), 'down')}
                  disabled={currentSectionOrder.indexOf('certifications') === currentSectionOrder.length - 1}
                  style={{
                    padding: '2px 7px',
                    fontSize: '11px',
                    borderRadius: '3px',
                    background: 'rgba(30, 41, 59, 0.7)',
                    color: currentSectionOrder.indexOf('certifications') === currentSectionOrder.length - 1 ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    border: '1px solid var(--border-subtle)',
                    cursor: currentSectionOrder.indexOf('certifications') === currentSectionOrder.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move Certifications section down"
                >
                  ▼ Move Down
                </button>
              </div>
            </div>

            {/* Section Title Customization */}
            <div>
              <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '3px' }}>
                Section Title (Optional override)
              </label>
              <input
                type="text"
                value={resumeData.certificationsTitle || ''}
                onChange={e => updateResumeData(prev => ({ ...prev, certificationsTitle: e.target.value }))}
                placeholder="Auto (Certifications & Achievements)"
                style={{ width: '100%', fontSize: '11px' }}
              />
            </div>

            <button
              type="button"
              onClick={addCertification}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px dashed var(--border-medium)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Add Certification or Achievement</span>
            </button>

            {(resumeData.certifications || []).map((cert, certIdx) => (
              <div key={cert.id} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      padding: '1px 6px',
                      borderRadius: '4px'
                    }}>
                      #{certIdx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc' }}>
                      {cert.title || 'Certification Title'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => moveCertification(certIdx, 'up')}
                      disabled={certIdx === 0}
                      title="Move certification up"
                      style={{
                        padding: '4px',
                        color: certIdx === 0 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: certIdx === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronUp className="w-3.5 h-3.5 hover:text-amber-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCertification(certIdx, 'down')}
                      disabled={certIdx === (resumeData.certifications || []).length - 1}
                      title="Move certification down"
                      style={{
                        padding: '4px',
                        color: certIdx === (resumeData.certifications || []).length - 1 ? 'rgba(255, 255, 255, 0.2)' : 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: certIdx === (resumeData.certifications || []).length - 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronDown className="w-3.5 h-3.5 hover:text-amber-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCertification(cert.id)}
                      style={{ color: 'var(--text-muted)', padding: '4px', marginLeft: '2px' }}
                      title="Delete certification"
                    >
                      <Trash2 className="w-3.5 h-3.5 hover:text-rose-400" />
                    </button>
                  </div>
                </div>

                <FormattedTextArea
                  singleLine
                  label="Certification Name or Achievement Sentence"
                  value={cert.title}
                  onChange={val => updateCertificationField(cert.id, 'title', val)}
                  placeholder="e.g., AWS Solutions Architect OR Achieved Rank 494 in GATE 2022"
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '8px' }}>
                  <FormattedTextArea
                    singleLine
                    label="Issuing Organization (optional)"
                    value={cert.issuer}
                    onChange={val => updateCertificationField(cert.id, 'issuer', val)}
                    placeholder="e.g., Amazon, Samsung, IIT"
                  />
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Year / Date (optional)</label>
                    <input
                      type="text"
                      value={cert.date}
                      onChange={e => updateCertificationField(cert.id, 'date', e.target.value)}
                      placeholder="2023"
                      style={{ width: '100%', fontSize: '11px' }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Sections Accordions */}
      {(resumeData.customSections || []).map(cs => {
        const isOpen = Boolean(openSections[cs.id]);
        const rank = getSectionRank(cs.id);
        const displayName = getSectionDisplayName(cs.id);

        return (
          <div key={cs.id} className="glass-panel" style={{ overflow: 'hidden', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => toggleSection(cs.id)}
              style={{
                width: '100%',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(15, 23, 42, 0.6)',
                fontSize: '13px',
                fontWeight: 600,
                color: '#f8fafc'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers className="w-4 h-4 text-sky-400" />
                <span>{displayName}</span>
                <span style={{
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: '3px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8'
                }}>
                  Custom
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: '3px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: 'var(--text-muted)'
                }}>
                  {rank ? `#${rank}` : 'Hidden'}
                </span>
                {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </div>
            </button>

            {isOpen && (
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Section Heading & Delete */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px' }}>
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={resumeData.sectionTitles?.[cs.id] ?? cs.title ?? ''}
                      onChange={e => {
                        const val = e.target.value;
                        updateSectionTitle(cs.id, val);
                        updateCustomSection(cs.id, prev => ({ ...prev, title: val }));
                      }}
                      placeholder="Custom Section Title"
                      style={{ width: '100%', fontSize: '12px' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCustomSection(cs.id)}
                    style={{
                      padding: '7px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(244, 63, 94, 0.12)',
                      border: '1px solid rgba(244, 63, 94, 0.3)',
                      color: '#fb7185',
                      fontSize: '11px',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                    title="Delete custom section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Layout Mode */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  background: 'rgba(15, 23, 42, 0.4)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Format:</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[
                      { id: 'list', label: 'Entries' },
                      { id: 'paragraph', label: 'Paragraph' },
                      { id: 'tags', label: 'Tags' }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateCustomSection(cs.id, prev => ({ ...prev, layout: opt.id }))}
                        style={{
                          padding: '2px 8px',
                          fontSize: '10.5px',
                          fontWeight: 600,
                          borderRadius: '4px',
                          background: (cs.layout || 'list') === opt.id ? 'var(--accent-primary)' : 'rgba(30, 41, 59, 0.6)',
                          color: (cs.layout || 'list') === opt.id ? '#090d16' : 'var(--text-secondary)',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {cs.layout === 'paragraph' && (
                  <FormattedTextArea
                    rows={4}
                    value={cs.content || ''}
                    onChange={val => updateCustomSection(cs.id, prev => ({ ...prev, content: val }))}
                    placeholder="Write formatted paragraph content..."
                    style={{ fontSize: '12px', lineHeight: 1.4 }}
                  />
                )}

                {cs.layout === 'tags' && (
                  <FormattedTextArea
                    singleLine
                    label="Comma-separated items (e.g. English (Native), Spanish (Fluent))"
                    value={cs.content || ''}
                    onChange={val => updateCustomSection(cs.id, prev => ({ ...prev, content: val }))}
                    placeholder="Item 1, Item 2, Item 3..."
                  />
                )}

                {(!cs.layout || cs.layout === 'list') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => updateCustomSection(cs.id, prev => ({
                        ...prev,
                        items: [
                          { id: `item-${Date.now()}`, title: '', subtitle: '', date: '', description: '', bullets: [] },
                          ...(prev.items || [])
                        ]
                      }))}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '7px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'rgba(30, 41, 59, 0.6)',
                        border: '1px dashed var(--border-medium)',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      <Plus className="w-3.5 h-3.5 text-sky-400" />
                      <span>Add Entry</span>
                    </button>

                    {(cs.items || []).map((item, itemIdx) => (
                      <div key={item.id} style={{
                        background: 'rgba(15, 23, 42, 0.4)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#f8fafc' }}>
                            #{itemIdx + 1} {item.title || 'New Entry'}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCustomSection(cs.id, prev => ({
                              ...prev,
                              items: (prev.items || []).filter(i => i.id !== item.id)
                            }))}
                            style={{ color: 'var(--text-muted)', padding: '2px' }}
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5 hover:text-rose-400" />
                          </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <FormattedTextArea
                            singleLine
                            label="Title / Role / Publication"
                            value={item.title || ''}
                            onChange={val => updateCustomSection(cs.id, prev => ({
                              ...prev,
                              items: (prev.items || []).map(i => i.id === item.id ? { ...i, title: val } : i)
                            }))}
                            placeholder="Title / Role / Publication"
                          />
                          <FormattedTextArea
                            singleLine
                            label="Organization / Venue"
                            value={item.subtitle || ''}
                            onChange={val => updateCustomSection(cs.id, prev => ({
                              ...prev,
                              items: (prev.items || []).map(i => i.id === item.id ? { ...i, subtitle: val } : i)
                            }))}
                            placeholder="Organization / Venue (optional)"
                          />
                        </div>

                        <input
                          type="text"
                          value={item.date || ''}
                          onChange={e => updateCustomSection(cs.id, prev => ({
                            ...prev,
                            items: (prev.items || []).map(i => i.id === item.id ? { ...i, date: e.target.value } : i)
                          }))}
                          placeholder="Date / Year (optional)"
                          style={{ fontSize: '11px' }}
                        />

                        <FormattedTextArea
                          rows={2}
                          compact
                          value={item.description || ''}
                          onChange={val => updateCustomSection(cs.id, prev => ({
                            ...prev,
                            items: (prev.items || []).map(i => i.id === item.id ? { ...i, description: val } : i)
                          }))}
                          placeholder="Description (supports bold, italic, code)..."
                          style={{ fontSize: '11px', lineHeight: 1.3 }}
                        />

                        <FormattedTextArea
                          rows={2}
                          compact
                          value={(item.bullets || []).join('\n')}
                          onChange={val => updateCustomSection(cs.id, prev => ({
                            ...prev,
                            items: (prev.items || []).map(i => i.id === item.id ? { ...i, bullets: val.split('\n').filter(Boolean) } : i)
                          }))}
                          placeholder="Bullet points (one per line, optional)..."
                          style={{ fontSize: '11px', lineHeight: 1.3 }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

    </div>
  );
}