import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  DEFAULT_PROFILE, 
  DEFAULT_RESUME, 
  DEFAULT_JOURNAL_ENTRIES, 
  DEFAULT_AI_CONFIG 
} from '../constants/defaultData';
import { RESUME_TEMPLATES } from '../constants/templates';
import { enhanceResumeWithAi } from '../services/parserService';
import { getTabFromUrl, syncUrlWithTab, getRouteForTab, TAB_TITLES, ROUTE_MAP } from '../utils/routeUtils';
import { cleanGradeString } from '../utils/educationUtils';
import { formatProfileHandle } from '../utils/linkUtils';

const STORAGE_KEY = 'devsignal_v1';
const LEGACY_STORAGE_KEY = 'dev_resume_studio_v1';
const HISTORY_STORAGE_KEY = 'devsignal_history_v1';
const LEGACY_HISTORY_KEY = 'dev_resume_history_v1';
const TARGET_JD_STORAGE_KEY = 'devsignal_target_jd_v1';
const ATS_RESULT_STORAGE_KEY = 'devsignal_ats_result_v1';

const loadInitialHistory = (currentResume) => {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY) || localStorage.getItem(LEGACY_HISTORY_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load resume history from localStorage:', e);
  }
  const baseResume = currentResume || DEFAULT_RESUME;
  return [
    {
      id: `snap-${Date.now()}`,
      timestamp: Date.now(),
      dateFormatted: new Date().toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      }),
      title: 'Initial Baseline Resume',
      description: 'Default software engineer baseline data',
      source: 'initial',
      badgeText: 'Initial Baseline',
      badgeColor: 'emerald',
      stats: {
        experienceCount: baseResume?.experience?.length || 2,
        bulletCount: (baseResume?.experience || []).reduce((acc, exp) => acc + (exp.bullets?.length || 0), 0),
        projectCount: baseResume?.projects?.length || 3,
        skillCount: (baseResume?.skillCategories || []).reduce((acc, cat) => acc + (cat.skills?.length || 0), 0)
      },
      resumeData: JSON.parse(JSON.stringify(baseResume)),
      template: 'modern_swe',
      color: '#0284c7'
    }
  ];
};

/**
 * Deduplicates resume projects by normalized name and link
 */
export function deduplicateProjects(projects = []) {
  if (!Array.isArray(projects)) return [];
  const seen = new Set();
  const deduped = [];
  for (const proj of projects) {
    if (!proj) continue;
    const nameKey = (proj.name || '').trim().toLowerCase();
    const linkKey = (proj.link || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    
    const key = nameKey || linkKey;
    if (!key) continue;

    if (!seen.has(key)) {
      seen.add(key);
      if (linkKey) seen.add(linkKey);
      deduped.push(proj);
    }
  }
  return deduped;
}

/**
 * Deduplicates journal entries by id, normalized title, and link
 */
export function deduplicateJournalEntries(entries = []) {
  if (!Array.isArray(entries)) return [];
  const seenIds = new Set();
  const seenTitles = new Set();
  const deduped = [];
  for (const entry of entries) {
    if (!entry) continue;
    const idKey = entry.id;
    const titleKey = (entry.title || '').trim().toLowerCase();
    const linkKey = (entry.link || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    
    if (idKey && seenIds.has(idKey)) continue;
    if (titleKey && seenTitles.has(titleKey)) continue;
    if (linkKey && seenTitles.has(linkKey)) continue;

    if (idKey) seenIds.add(idKey);
    if (titleKey) seenTitles.add(titleKey);
    if (linkKey) seenTitles.add(linkKey);
    deduped.push(entry);
  }
  return deduped;
}

/**
 * Normalizes a profile object with defaults, unique ID, and attached resumeData
 */
export function normalizeProfile(rawProf = {}, fallbackResume = null) {
  const id = rawProf.id || `prof-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const label = (rawProf.label || rawProf.targetRole || rawProf.currentTitle || 'Default Profile').trim();
  const fullName = rawProf.fullName || DEFAULT_PROFILE.fullName;
  const currentTitle = rawProf.currentTitle || DEFAULT_PROFILE.currentTitle;
  const targetRole = rawProf.targetRole || DEFAULT_PROFILE.targetRole;
  const yearsOfExperience = rawProf.yearsOfExperience || DEFAULT_PROFILE.yearsOfExperience;
  const email = rawProf.email || DEFAULT_PROFILE.email;
  const phone = rawProf.phone || DEFAULT_PROFILE.phone;
  const location = rawProf.location || DEFAULT_PROFILE.location;
  const github = rawProf.github || DEFAULT_PROFILE.github;
  const linkedin = rawProf.linkedin || DEFAULT_PROFILE.linkedin;
  const portfolio = rawProf.portfolio || DEFAULT_PROFILE.portfolio;
  const summary = rawProf.summary || DEFAULT_PROFILE.summary;
  const coreSkills = Array.isArray(rawProf.coreSkills) && rawProf.coreSkills.length > 0 
    ? [...rawProf.coreSkills] 
    : [...(DEFAULT_PROFILE.coreSkills || [])];
  const interests = Array.isArray(rawProf.interests) && rawProf.interests.length > 0
    ? [...rawProf.interests] 
    : [...(DEFAULT_PROFILE.interests || [])];

  let resumeData = rawProf.resumeData;
  if (!resumeData && fallbackResume) {
    resumeData = JSON.parse(JSON.stringify(fallbackResume));
  }
  if (!resumeData) {
    resumeData = {
      ...DEFAULT_RESUME,
      personalInfo: {
        fullName,
        title: currentTitle,
        email,
        phone,
        location,
        github: github.replace(/^https?:\/\//, ''),
        linkedin: linkedin.replace(/^https?:\/\//, ''),
        portfolio: portfolio.replace(/^https?:\/\//, '')
      }
    };
  }

  return {
    id,
    label,
    fullName,
    currentTitle,
    targetRole,
    yearsOfExperience,
    email,
    phone,
    location,
    github,
    linkedin,
    portfolio,
    summary,
    coreSkills,
    interests,
    resumeData,
    targetJobDescription: rawProf.targetJobDescription || '',
    atsScoreResult: rawProf.atsScoreResult || null,
    selectedTemplate: rawProf.selectedTemplate || 'modern_swe',
    selectedColor: rawProf.selectedColor || '#0284c7',
    resumeDensity: rawProf.resumeDensity || 'standard',
    createdAt: rawProf.createdAt || Date.now(),
    updatedAt: rawProf.updatedAt || Date.now()
  };
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Load initial state from LocalStorage or defaults
  const loadSavedState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const aiConfig = parsed.aiConfig || DEFAULT_AI_CONFIG;
        if (!aiConfig.geminiModel || aiConfig.geminiModel === 'gemini-2.0-flash' || aiConfig.geminiModel === 'gemini-2.5-flash') {
          aiConfig.geminiModel = 'gemini-3.8-flash';
        }

        const rawResume = parsed.resumeData || DEFAULT_RESUME;
        if (rawResume && Array.isArray(rawResume.projects)) {
          rawResume.projects = deduplicateProjects(rawResume.projects);
        }

        if (rawResume && Array.isArray(rawResume.education)) {
          rawResume.education = rawResume.education.map(edu => {
            const rawGpa = (edu.gpa || '').trim();
            const rawHighlights = (edu.highlights || '').trim();
            let cleanedGpa = cleanGradeString(rawGpa);
            let cleanedHighlights = rawHighlights;

            if (cleanedGpa && cleanedHighlights) {
              const normGpa = cleanedGpa.toLowerCase().replace(/[:\s\-–—]/g, '');
              const normHigh = cleanedHighlights.toLowerCase().replace(/[:\s\-–—]/g, '');
              if (normGpa === normHigh) {
                cleanedHighlights = '';
              }
            } else if (!cleanedGpa && cleanedHighlights && /(?:CGPA|GPA)[:\s]*[0-9.]+/i.test(cleanedHighlights)) {
              cleanedGpa = cleanGradeString(cleanedHighlights);
              cleanedHighlights = '';
            }

            return {
              ...edu,
              gpa: cleanedGpa,
              highlights: cleanedHighlights
            };
          });
        }

        if (rawResume && rawResume.personalInfo) {
          if (rawResume.personalInfo.github) {
            rawResume.personalInfo.github = formatProfileHandle(rawResume.personalInfo.github, 'github');
          }
          if (rawResume.personalInfo.linkedin) {
            rawResume.personalInfo.linkedin = formatProfileHandle(rawResume.personalInfo.linkedin, 'linkedin');
          }
          if (rawResume.personalInfo.portfolio) {
            rawResume.personalInfo.portfolio = formatProfileHandle(rawResume.personalInfo.portfolio, 'portfolio');
          }
        }

        const rawJournal = parsed.journalEntries || DEFAULT_JOURNAL_ENTRIES;

        // Multi-profile resolution with backwards compatibility
        let profiles = [];
        let activeProfileId = parsed.activeProfileId || null;

        if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          profiles = parsed.profiles.map(p => normalizeProfile(p, rawResume));
          if (!activeProfileId || !profiles.some(p => p.id === activeProfileId)) {
            activeProfileId = profiles[0].id;
          }
        } else {
          // Migrate legacy single profile to multi-profile array
          const legacyProfile = normalizeProfile(parsed.profile || DEFAULT_PROFILE, rawResume);
          legacyProfile.id = 'prof-default';
          legacyProfile.label = legacyProfile.targetRole || legacyProfile.currentTitle || 'Senior Backend Engineer';
          legacyProfile.resumeData = rawResume;
          legacyProfile.selectedTemplate = parsed.selectedTemplate || 'modern_swe';
          legacyProfile.selectedColor = parsed.selectedColor || '#0284c7';
          legacyProfile.resumeDensity = parsed.resumeDensity || 'standard';
          profiles = [legacyProfile];
          activeProfileId = legacyProfile.id;
        }

        const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];

        return {
          profiles,
          activeProfileId,
          profile: activeProfile,
          resumeData: activeProfile.resumeData || rawResume,
          journalEntries: deduplicateJournalEntries(rawJournal),
          aiConfig,
          selectedTemplate: activeProfile.selectedTemplate || parsed.selectedTemplate || 'modern_swe',
          selectedColor: activeProfile.selectedColor || parsed.selectedColor || '#0284c7',
          resumeDensity: activeProfile.resumeDensity || parsed.resumeDensity || 'standard'
        };
      }
    } catch (e) {
      console.warn('Failed to parse saved state from LocalStorage:', e);
    }

    const defaultInitialProfile = normalizeProfile(DEFAULT_PROFILE, DEFAULT_RESUME);
    defaultInitialProfile.id = 'prof-default';
    defaultInitialProfile.label = 'Senior Backend Engineer';

    return {
      profiles: [defaultInitialProfile],
      activeProfileId: defaultInitialProfile.id,
      profile: defaultInitialProfile,
      resumeData: {
        ...DEFAULT_RESUME,
        projects: deduplicateProjects(DEFAULT_RESUME.projects)
      },
      journalEntries: deduplicateJournalEntries(DEFAULT_JOURNAL_ENTRIES),
      aiConfig: DEFAULT_AI_CONFIG,
      selectedTemplate: 'modern_swe',
      selectedColor: '#0284c7',
      resumeDensity: 'standard'
    };
  };

  const initialState = loadSavedState();

  // Navigation & Modals
  const [activeTab, setActiveTabState] = useState(() => getTabFromUrl());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAiConfigOpen, setIsAiConfigOpen] = useState(false);
  const [isAiEnhanceOpen, setIsAiEnhanceOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAtsModalOpen, setIsAtsModalOpen] = useState(false);
  const [learningModalSkill, setLearningModalSkill] = useState(null); // { skillName, category } or null

  const openLearnModal = useCallback((skillName, category = '') => {
    setLearningModalSkill({ skillName, category });
  }, []);

  const closeLearnModal = useCallback(() => {
    setLearningModalSkill(null);
  }, []);

  // URL synchronization & navigation handlers
  const setActiveTab = useCallback((tab, pushToHistory = true) => {
    setActiveTabState(prev => {
      if (prev !== tab) {
        if (pushToHistory) {
          syncUrlWithTab(tab, false);
        } else if (TAB_TITLES[tab]) {
          document.title = TAB_TITLES[tab];
        }
        return tab;
      }
      // If already active, ensure canonical URL is shown without duplicating history
      syncUrlWithTab(tab, true);
      return prev;
    });
  }, []);

  const navigateToRoute = useCallback((route) => {
    const cleanRoute = (route || '').toLowerCase().replace(/\/$/, '') || '/';
    const targetTab = ROUTE_MAP[cleanRoute] || 'marketRadar';
    setActiveTab(targetTab, true);
  }, [setActiveTab]);

  // Synchronize browser history (popstate) and hash changes
  useEffect(() => {
    const handleLocationChange = () => {
      const tabFromUrl = getTabFromUrl();
      setActiveTabState(prev => {
        if (prev !== tabFromUrl) {
          if (TAB_TITLES[tabFromUrl]) {
            document.title = TAB_TITLES[tabFromUrl];
          }
          return tabFromUrl;
        }
        return prev;
      });
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    // Initial mount sync: ensure canonical URL and title
    const initialTab = getTabFromUrl();
    const currentPath = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
    if (currentPath === '/' || currentPath !== getRouteForTab(initialTab)) {
      syncUrlWithTab(initialTab, true);
    } else if (TAB_TITLES[initialTab]) {
      document.title = TAB_TITLES[initialTab];
    }

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Application Data & Multi-Profile System
  const [profiles, setProfiles] = useState(initialState.profiles);
  const [activeProfileId, setActiveProfileId] = useState(initialState.activeProfileId);
  const [profile, setProfile] = useState(initialState.profile);
  const [resumeData, setResumeData] = useState(initialState.resumeData);
  const [resumeHistory, setResumeHistory] = useState(() => loadInitialHistory(initialState.resumeData));
  const [journalEntries, setJournalEntries] = useState(initialState.journalEntries);
  const [aiConfig, setAiConfig] = useState(initialState.aiConfig);
  const [selectedTemplate, setSelectedTemplate] = useState(initialState.selectedTemplate);
  const [selectedColor, setSelectedColor] = useState(initialState.selectedColor);
  const [resumeDensity, setResumeDensity] = useState(initialState.resumeDensity || 'standard');
  const [isEnhancingResume, setIsEnhancingResume] = useState(false);

  // ATS Target Job Description & Cached Score Result
  const [targetJobDescription, setTargetJobDescription] = useState(() => {
    try {
      return localStorage.getItem(TARGET_JD_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [atsScoreResult, setAtsScoreResult] = useState(() => {
    try {
      const saved = localStorage.getItem(ATS_RESULT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const updateTargetJobDescription = (jd) => {
    setTargetJobDescription(jd);
    try {
      localStorage.setItem(TARGET_JD_STORAGE_KEY, jd);
    } catch (e) {
      console.warn('Failed to save target JD:', e);
    }
  };

  const updateAtsScoreResult = (result) => {
    setAtsScoreResult(result);
    try {
      if (result) {
        localStorage.setItem(ATS_RESULT_STORAGE_KEY, JSON.stringify(result));
      } else {
        localStorage.removeItem(ATS_RESULT_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Failed to save ATS result:', e);
    }
  };

  // 1-Click addition of a missing skill/keyword to the active resume
  const addSkillToResume = (skillName, categoryName = 'Technical Skills') => {
    if (!skillName || !skillName.trim()) return;
    const cleanSkill = skillName.trim();
    
    setResumeData(prev => {
      const categories = Array.isArray(prev.skillCategories) ? [...prev.skillCategories] : [];
      let targetCatIndex = categories.findIndex(c => 
        c.category && c.category.toLowerCase().includes(categoryName.toLowerCase().split(' ')[0])
      );

      if (targetCatIndex === -1 && categories.length > 0) {
        targetCatIndex = 0;
      }

      if (targetCatIndex >= 0) {
        const cat = categories[targetCatIndex];
        const existingSkills = Array.isArray(cat.skills) ? cat.skills : [];
        if (!existingSkills.some(s => s.toLowerCase() === cleanSkill.toLowerCase())) {
          categories[targetCatIndex] = {
            ...cat,
            skills: [...existingSkills, cleanSkill]
          };
        }
      } else {
        categories.push({
          id: `skills-${Date.now()}`,
          category: categoryName,
          skills: [cleanSkill]
        });
      }

      const nextResume = {
        ...prev,
        skillCategories: categories
      };

      // Keep active profile in profiles array in sync
      setProfiles(prevProfiles => prevProfiles.map(p => {
        if (p.id === activeProfileId) {
          return {
            ...p,
            resumeData: nextResume,
            updatedAt: Date.now()
          };
        }
        return p;
      }));

      return nextResume;
    });

    showToast(`Added "${cleanSkill}" to your resume skills!`, 'success');
  };

  // Global Toast Notification
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  // Sync to LocalStorage on changes
  useEffect(() => {
    try {
      const updatedProfiles = profiles.map(p => {
        if (p.id === activeProfileId) {
          return {
            ...p,
            ...profile,
            resumeData,
            selectedTemplate,
            selectedColor,
            resumeDensity,
            targetJobDescription,
            atsScoreResult,
            updatedAt: Date.now()
          };
        }
        return p;
      });

      const toSave = {
        profiles: updatedProfiles,
        activeProfileId,
        profile,
        resumeData,
        journalEntries,
        aiConfig,
        selectedTemplate,
        selectedColor,
        resumeDensity
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }, [profiles, activeProfileId, profile, resumeData, journalEntries, aiConfig, selectedTemplate, selectedColor, resumeDensity, targetJobDescription, atsScoreResult]);

  // Multi-Profile Management Actions
  const switchProfile = (targetProfileId) => {
    if (!targetProfileId || targetProfileId === activeProfileId) return;
    const target = profiles.find(p => p.id === targetProfileId);
    if (!target) {
      showToast('Profile not found', 'error');
      return;
    }

    // 1. Commit active state into profiles array
    setProfiles(prevProfiles => {
      return prevProfiles.map(p => {
        if (p.id === activeProfileId) {
          return {
            ...p,
            ...profile,
            resumeData,
            selectedTemplate,
            selectedColor,
            resumeDensity,
            targetJobDescription,
            atsScoreResult,
            updatedAt: Date.now()
          };
        }
        return p;
      });
    });

    // 2. Set new active profile and restore its associated resume & view state
    setActiveProfileId(targetProfileId);
    setProfile(target);

    if (target.resumeData) {
      setResumeData(JSON.parse(JSON.stringify(target.resumeData)));
    }
    if (target.selectedTemplate) {
      setSelectedTemplate(target.selectedTemplate);
    }
    if (target.selectedColor) {
      setSelectedColor(target.selectedColor);
    }
    if (target.resumeDensity) {
      setResumeDensity(target.resumeDensity);
    }
    if (target.targetJobDescription !== undefined) {
      setTargetJobDescription(target.targetJobDescription || '');
      try {
        localStorage.setItem(TARGET_JD_STORAGE_KEY, target.targetJobDescription || '');
      } catch (e) {}
    }
    if (target.atsScoreResult !== undefined) {
      setAtsScoreResult(target.atsScoreResult);
      try {
        if (target.atsScoreResult) {
          localStorage.setItem(ATS_RESULT_STORAGE_KEY, JSON.stringify(target.atsScoreResult));
        } else {
          localStorage.removeItem(ATS_RESULT_STORAGE_KEY);
        }
      } catch (e) {}
    }

    showToast(`Switched to profile: "${target.label || target.currentTitle || target.fullName}"`, 'info');
  };

  const createProfile = ({
    label = 'New Profile',
    cloneFromActive = false,
    customProfile = null,
    customResume = null,
    switchToNew = true
  } = {}) => {
    const newId = `prof-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    let newProfRecord;
    if (cloneFromActive) {
      newProfRecord = {
        ...profile,
        id: newId,
        label: label || `${profile.label || profile.currentTitle} (Copy)`,
        resumeData: JSON.parse(JSON.stringify(resumeData)),
        targetJobDescription,
        atsScoreResult,
        selectedTemplate,
        selectedColor,
        resumeDensity,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
    } else if (customProfile) {
      newProfRecord = normalizeProfile({
        ...customProfile,
        id: newId,
        label: label || customProfile.label || customProfile.currentTitle || 'New Profile',
        resumeData: customResume || customProfile.resumeData
      }, customResume || resumeData);
    } else {
      newProfRecord = normalizeProfile({
        id: newId,
        label: label.trim() || 'New Profile',
        fullName: profile.fullName || DEFAULT_PROFILE.fullName,
        currentTitle: 'Software Engineer',
        targetRole: 'Software Engineer',
        yearsOfExperience: '3+ years',
        email: profile.email || '',
        phone: profile.phone || '',
        location: profile.location || '',
        github: profile.github || '',
        linkedin: profile.linkedin || '',
        portfolio: profile.portfolio || '',
        summary: 'Software Engineer skilled in modern development practices and scalable system design.',
        coreSkills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Git']
      }, DEFAULT_RESUME);
    }

    setProfiles(prev => {
      const updatedExisting = prev.map(p => {
        if (p.id === activeProfileId) {
          return {
            ...p,
            ...profile,
            resumeData,
            selectedTemplate,
            selectedColor,
            resumeDensity,
            targetJobDescription,
            atsScoreResult,
            updatedAt: Date.now()
          };
        }
        return p;
      });
      return [...updatedExisting, newProfRecord];
    });

    if (switchToNew) {
      setActiveProfileId(newId);
      setProfile(newProfRecord);
      if (newProfRecord.resumeData) {
        setResumeData(JSON.parse(JSON.stringify(newProfRecord.resumeData)));
      }
      if (newProfRecord.selectedTemplate) setSelectedTemplate(newProfRecord.selectedTemplate);
      if (newProfRecord.selectedColor) setSelectedColor(newProfRecord.selectedColor);
      if (newProfRecord.resumeDensity) setResumeDensity(newProfRecord.resumeDensity);
      if (newProfRecord.targetJobDescription !== undefined) setTargetJobDescription(newProfRecord.targetJobDescription || '');
      if (newProfRecord.atsScoreResult !== undefined) setAtsScoreResult(newProfRecord.atsScoreResult);
    }

    showToast(`Created profile: "${newProfRecord.label}"`, 'success');
    return newId;
  };

  const duplicateProfile = (idToDuplicate) => {
    const targetId = idToDuplicate || activeProfileId;
    const source = profiles.find(p => p.id === targetId);
    if (!source) return;

    const sourceResume = targetId === activeProfileId ? resumeData : source.resumeData;
    const sourceProfile = targetId === activeProfileId ? profile : source;

    return createProfile({
      label: `${source.label || source.currentTitle || 'Profile'} (Copy)`,
      customProfile: {
        ...sourceProfile,
        coreSkills: [...(sourceProfile.coreSkills || [])],
        interests: [...(sourceProfile.interests || [])]
      },
      customResume: JSON.parse(JSON.stringify(sourceResume || DEFAULT_RESUME)),
      switchToNew: true
    });
  };

  const renameProfile = (profileId, newLabel) => {
    if (!newLabel || !newLabel.trim()) return;
    const cleanLabel = newLabel.trim();
    setProfiles(prev => prev.map(p => {
      if (p.id === profileId) {
        return { ...p, label: cleanLabel, updatedAt: Date.now() };
      }
      return p;
    }));
    if (profileId === activeProfileId) {
      setProfile(prev => ({ ...prev, label: cleanLabel }));
    }
    showToast(`Profile renamed to "${cleanLabel}"`, 'success');
  };

  const deleteProfile = (profileId) => {
    if (profiles.length <= 1) {
      showToast('Cannot delete the only remaining profile. You must have at least one profile.', 'warning');
      return false;
    }

    const targetProfile = profiles.find(p => p.id === profileId);
    const remaining = profiles.filter(p => p.id !== profileId);

    if (profileId === activeProfileId) {
      const nextProfile = remaining[0];
      setActiveProfileId(nextProfile.id);
      setProfile(nextProfile);
      if (nextProfile.resumeData) {
        setResumeData(JSON.parse(JSON.stringify(nextProfile.resumeData)));
      }
      if (nextProfile.selectedTemplate) setSelectedTemplate(nextProfile.selectedTemplate);
      if (nextProfile.selectedColor) setSelectedColor(nextProfile.selectedColor);
      if (nextProfile.resumeDensity) setResumeDensity(nextProfile.resumeDensity);
      if (nextProfile.targetJobDescription !== undefined) setTargetJobDescription(nextProfile.targetJobDescription || '');
      if (nextProfile.atsScoreResult !== undefined) setAtsScoreResult(nextProfile.atsScoreResult);
    }

    setProfiles(remaining);
    showToast(`Deleted profile "${targetProfile?.label || 'Profile'}"`, 'info');
    return true;
  };

  // Profile Form Updates
  const updateProfile = (newProfile) => {
    setProfile(newProfile);
    // Keep active profile in profiles list in sync
    setProfiles(prev => prev.map(p => {
      if (p.id === activeProfileId) {
        return {
          ...p,
          ...newProfile,
          updatedAt: Date.now()
        };
      }
      return p;
    }));

    // Keep resume personalInfo in sync
    setResumeData(prev => {
      const nextResume = {
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          fullName: newProfile.fullName,
          title: newProfile.currentTitle,
          email: newProfile.email,
          phone: newProfile.phone,
          location: newProfile.location,
          github: (newProfile.github || '').replace(/^https?:\/\//, ''),
          linkedin: (newProfile.linkedin || '').replace(/^https?:\/\//, ''),
          portfolio: (newProfile.portfolio || '').replace(/^https?:\/\//, '')
        }
      };

      setProfiles(prevProfiles => prevProfiles.map(p => {
        if (p.id === activeProfileId) {
          return {
            ...p,
            resumeData: nextResume
          };
        }
        return p;
      }));

      return nextResume;
    });

    showToast('Profile updated & synced to resume!', 'success');
  };

  const updateResumeData = (updater) => {
    setResumeData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next && Array.isArray(next.projects)) {
        return {
          ...next,
          projects: deduplicateProjects(next.projects)
        };
      }
      return next;
    });
  };

  const addJournalEntry = (entry, options = {}) => {
    setJournalEntries(prev => {
      const normTitle = (entry.title || '').trim().toLowerCase();
      const normLink = (entry.link || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');

      const existingIndex = prev.findIndex(e => {
        if (e.id === entry.id) return true;
        const eTitle = (e.title || '').trim().toLowerCase();
        const eLink = (e.link || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
        if (normTitle && eTitle === normTitle) return true;
        if (normLink && eLink && eLink === normLink) return true;
        return false;
      });

      if (existingIndex >= 0) {
        // Update existing entry instead of creating a duplicate
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], ...entry, id: updated[existingIndex].id };
        return deduplicateJournalEntries(updated);
      }
      return deduplicateJournalEntries([entry, ...prev]);
    });
    if (!options.silent) {
      showToast('Added entry to Dev Journal!', 'success');
    }
  };

  const deleteJournalEntry = (id) => {
    setJournalEntries(prev => prev.filter(e => e.id !== id));
    showToast('Journal entry deleted', 'info');
  };

  const updateJournalEntry = (updated) => {
    setJournalEntries(prev => prev.map(e => e.id === updated.id ? updated : e));
    showToast('Journal entry updated', 'success');
  };

  // Resume History Snapshot Operations
  const saveResumeSnapshot = ({
    title = 'Resume Snapshot',
    description = '',
    source = 'manual_snapshot',
    customResumeData = null
  } = {}) => {
    const targetResume = customResumeData || resumeData;
    const now = Date.now();

    const bulletCount = (targetResume?.experience || []).reduce((acc, exp) => acc + (exp.bullets?.length || 0), 0);
    const projectCount = targetResume?.projects?.length || 0;
    const skillCount = (targetResume?.skillCategories || []).reduce((acc, cat) => acc + (cat.skills?.length || 0), 0);

    let badgeText = 'Manual Snapshot';
    let badgeColor = 'emerald';
    if (source === 'ai_enhance') {
      badgeText = 'AI Enhanced';
      badgeColor = 'purple';
    } else if (source === 'pdf_import') {
      badgeText = 'PDF Import';
      badgeColor = 'blue';
    } else if (source === 'journal_import') {
      badgeText = 'Journal Import';
      badgeColor = 'teal';
    } else if (source === 'restoration') {
      badgeText = 'Restored';
      badgeColor = 'amber';
    } else if (source === 'auto_save') {
      badgeText = 'Auto-Save';
      badgeColor = 'slate';
    } else if (source === 'demo_data') {
      badgeText = 'Demo Profile';
      badgeColor = 'emerald';
    }

    const newSnapshot = {
      id: `snap-${now}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: now,
      dateFormatted: new Date(now).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }),
      title,
      description,
      source,
      badgeText,
      badgeColor,
      stats: {
        experienceCount: targetResume?.experience?.length || 0,
        bulletCount,
        projectCount,
        skillCount
      },
      resumeData: JSON.parse(JSON.stringify(targetResume)),
      template: selectedTemplate,
      color: selectedColor
    };

    setResumeHistory(prev => {
      // Avoid duplicate consecutive snapshots if resume content is 100% identical and not a manual snapshot
      if (prev.length > 0 && source !== 'manual_snapshot') {
        const latest = prev[0];
        if (JSON.stringify(latest.resumeData) === JSON.stringify(newSnapshot.resumeData)) {
          return prev;
        }
      }
      const updated = [newSnapshot, ...prev].slice(0, 35);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save history to localStorage:', e);
      }
      return updated;
    });

    return newSnapshot;
  };

  const restoreResumeSnapshot = (snapshotId) => {
    const snapshot = resumeHistory.find(s => s.id === snapshotId);
    if (!snapshot) {
      showToast('Snapshot not found in history', 'error');
      return false;
    }

    // Auto-save current state before restoring so user never loses current work
    saveResumeSnapshot({
      title: `Pre-Rollback State`,
      description: `Auto-saved before restoring "${snapshot.title}"`,
      source: 'auto_save',
      customResumeData: resumeData
    });

    setResumeData(JSON.parse(JSON.stringify(snapshot.resumeData)));
    if (snapshot.template) setSelectedTemplate(snapshot.template);
    if (snapshot.color) setSelectedColor(snapshot.color);

    showToast(`Restored version: "${snapshot.title}"`, 'success');
    return true;
  };

  const deleteResumeSnapshot = (snapshotId) => {
    setResumeHistory(prev => {
      const updated = prev.filter(s => s.id !== snapshotId);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    showToast('Snapshot removed from history', 'info');
  };

  const renameResumeSnapshot = (snapshotId, newTitle) => {
    if (!newTitle || !newTitle.trim()) return;
    setResumeHistory(prev => {
      const updated = prev.map(s => s.id === snapshotId ? { ...s, title: newTitle.trim() } : s);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    showToast('Version renamed successfully', 'success');
  };

  const clearResumeHistory = () => {
    const baseline = loadInitialHistory(resumeData);
    setResumeHistory(baseline);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(baseline));
    } catch (e) {}
    showToast('Resume history cleared. Reset to baseline snapshot.', 'info');
  };

  const loadSampleData = () => {
    const demoProf = normalizeProfile({
      ...DEFAULT_PROFILE,
      id: activeProfileId,
      label: 'Senior Backend Engineer (Demo)'
    }, DEFAULT_RESUME);
    setProfile(demoProf);
    setResumeData(DEFAULT_RESUME);
    setJournalEntries(DEFAULT_JOURNAL_ENTRIES);
    setSelectedTemplate('modern_swe');
    setSelectedColor('#0284c7');
    setProfiles(prev => prev.map(p => p.id === activeProfileId ? demoProf : p));
    saveResumeSnapshot({
      title: 'Loaded Demo SWE Profile',
      description: 'Default senior backend engineer sample data',
      source: 'demo_data',
      customResumeData: DEFAULT_RESUME
    });
    showToast('Loaded demo SWE profile and resume data!', 'success');
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    localStorage.removeItem(LEGACY_HISTORY_KEY);
    const initialProf = normalizeProfile(DEFAULT_PROFILE, DEFAULT_RESUME);
    initialProf.id = 'prof-default';
    initialProf.label = 'Senior Backend Engineer';
    setProfiles([initialProf]);
    setActiveProfileId(initialProf.id);
    setProfile(initialProf);
    setResumeData(DEFAULT_RESUME);
    setJournalEntries(DEFAULT_JOURNAL_ENTRIES);
    const baseline = loadInitialHistory(DEFAULT_RESUME);
    setResumeHistory(baseline);
    showToast('Reset all data to defaults', 'info');
  };

  const exportFullBackup = () => {
    const currentProfiles = profiles.map(p => {
      if (p.id === activeProfileId) {
        return {
          ...p,
          ...profile,
          resumeData,
          selectedTemplate,
          selectedColor,
          resumeDensity,
          targetJobDescription,
          atsScoreResult,
          updatedAt: Date.now()
        };
      }
      return p;
    });

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ 
        profiles: currentProfiles, 
        activeProfileId, 
        profile, 
        resumeData, 
        resumeHistory, 
        journalEntries, 
        aiConfig 
      }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `devsignal_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Backup downloaded successfully as JSON!', 'success');
  };

  const importFullBackup = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const importedProfiles = parsed.profiles.map(p => normalizeProfile(p));
        setProfiles(importedProfiles);
        const activeId = parsed.activeProfileId && importedProfiles.some(p => p.id === parsed.activeProfileId)
          ? parsed.activeProfileId
          : importedProfiles[0].id;
        setActiveProfileId(activeId);
        const activeProf = importedProfiles.find(p => p.id === activeId) || importedProfiles[0];
        setProfile(activeProf);
        if (activeProf.resumeData) setResumeData(activeProf.resumeData);
        if (activeProf.selectedTemplate) setSelectedTemplate(activeProf.selectedTemplate);
        if (activeProf.selectedColor) setSelectedColor(activeProf.selectedColor);
      } else if (parsed.profile) {
        const legacyProf = normalizeProfile(parsed.profile, parsed.resumeData);
        setProfiles([legacyProf]);
        setActiveProfileId(legacyProf.id);
        setProfile(legacyProf);
        if (parsed.resumeData) setResumeData(parsed.resumeData);
      }
      if (parsed.resumeHistory && Array.isArray(parsed.resumeHistory)) {
        setResumeHistory(parsed.resumeHistory);
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(parsed.resumeHistory));
      }
      if (parsed.journalEntries) setJournalEntries(parsed.journalEntries);
      if (parsed.aiConfig) setAiConfig(parsed.aiConfig);
      showToast('Backup restored successfully!', 'success');
    } catch (e) {
      showToast('Failed to import backup: invalid JSON format.', 'error');
    }
  };

  const enhanceEntireResume = () => {
    setIsAiEnhanceOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        currentRoute: getRouteForTab(activeTab),
        navigateToRoute,
        isProfileOpen,
        setIsProfileOpen,
        isAiConfigOpen,
        setIsAiConfigOpen,
        // Multi-Profile State & Actions
        profiles,
        activeProfileId,
        switchProfile,
        createProfile,
        duplicateProfile,
        renameProfile,
        deleteProfile,
        profile,
        updateProfile,
        resumeData,
        updateResumeData,
        resumeHistory,
        saveResumeSnapshot,
        restoreResumeSnapshot,
        deleteResumeSnapshot,
        renameResumeSnapshot,
        clearResumeHistory,
        isHistoryOpen,
        setIsHistoryOpen,
        journalEntries,
        setJournalEntries,
        addJournalEntry,
        deleteJournalEntry,
        updateJournalEntry,
        aiConfig,
        setAiConfig,
        selectedTemplate,
        setSelectedTemplate,
        selectedColor,
        setSelectedColor,
        resumeDensity,
        setResumeDensity,
        isEnhancingResume,
        isAiEnhanceOpen,
        setIsAiEnhanceOpen,
        enhanceEntireResume,
        toast,
        showToast,
        loadSampleData,
        resetAllData,
        exportFullBackup,
        importFullBackup,
        // ATS Matcher State & Actions
        isAtsModalOpen,
        setIsAtsModalOpen,
        targetJobDescription,
        updateTargetJobDescription,
        atsScoreResult,
        updateAtsScoreResult,
        addSkillToResume,
        // Socratic Learning & Prompt Mentorship
        learningModalSkill,
        openLearnModal,
        closeLearnModal
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
