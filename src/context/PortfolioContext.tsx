import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  PORTFOLIO_CONFIG,
  SKILL_CATEGORIES,
  SKILL_CERTIFICATES,
  PROJECTS_DATA,
  EDUCATION_DATA,
  ACHIEVEMENTS_DATA,
  ARTICLES_DATA,
} from '../config/portfolio.ts';
import type {
  Project,
  SkillCategory,
  CertificateItem,
  EducationItem,
  AchievementItem,
  TechnicalArticle,
} from '../types/portfolio.ts';

export interface PortfolioDataState {
  profile: typeof PORTFOLIO_CONFIG.profile;
  donation: typeof PORTFOLIO_CONFIG.donation;
  contact: typeof PORTFOLIO_CONFIG.contact;
  skillCategories: SkillCategory[];
  certificates: CertificateItem[];
  projects: Project[];
  education: EducationItem[];
  achievements: AchievementItem[];
  articles: TechnicalArticle[];
}

interface PortfolioContextValue {
  data: PortfolioDataState;
  source: 'google_sheets' | 'local_cache' | 'default_config';
  updatedAt: string | null;
  isLoading: boolean;
  refreshPortfolio: (fresh?: boolean) => Promise<void>;
  setLocalData: (next: PortfolioDataState, source?: PortfolioContextValue['source'], updatedAt?: string) => void;
}

export const INITIAL_PORTFOLIO_DATA: PortfolioDataState = {
  profile: PORTFOLIO_CONFIG.profile,
  donation: PORTFOLIO_CONFIG.donation,
  contact: PORTFOLIO_CONFIG.contact,
  skillCategories: SKILL_CATEGORIES,
  certificates: SKILL_CERTIFICATES,
  projects: PROJECTS_DATA,
  education: EDUCATION_DATA,
  achievements: ACHIEVEMENTS_DATA,
  articles: ARTICLES_DATA,
};

const PortfolioContext = createContext<PortfolioContextValue>({
  data: INITIAL_PORTFOLIO_DATA,
  source: 'default_config',
  updatedAt: null,
  isLoading: false,
  refreshPortfolio: async () => {},
  setLocalData: () => {},
});

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioDataState>(INITIAL_PORTFOLIO_DATA);
  const [source, setSource] = useState<PortfolioContextValue['source']>('default_config');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshPortfolio = useCallback(async (fresh = false) => {
    setIsLoading(true);
    try {
      const resp = await fetch(`/api/portfolio${fresh ? '?fresh=1' : ''}`);
      if (!resp.ok) return;
      const json = await resp.json();
      if (json?.success && json?.data) {
        setData(json.data);
        setSource(json.source || 'default_config');
        setUpdatedAt(json.updatedAt || null);
      }
    } catch {
      // Keep default/current data gracefully if API unavailable
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio(false);
  }, [refreshPortfolio]);

  const setLocalData = useCallback(
    (next: PortfolioDataState, nextSource: PortfolioContextValue['source'] = 'local_cache', nextUpdatedAt?: string) => {
      setData(next);
      setSource(nextSource);
      if (nextUpdatedAt) setUpdatedAt(nextUpdatedAt);
    },
    []
  );

  return (
    <PortfolioContext.Provider value={{ data, source, updatedAt, isLoading, refreshPortfolio, setLocalData }}>
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  return useContext(PortfolioContext);
}
