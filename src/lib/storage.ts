// src/lib/storage.ts

import { Pattern } from '@/types';

const STORAGE_KEY = 'amigurumi_patterns';

export const savePatterns = (patterns: Pattern[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patterns));
  }
};

export const loadPatterns = (): Pattern[] => {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to parse patterns:', e);
    return [];
  }
};

export const addPattern = (pattern: Pattern): Pattern[] => {
  const patterns = loadPatterns();
  const newPatterns = [...patterns, pattern];
  savePatterns(newPatterns);
  return newPatterns;
};

export const updatePattern = (id: string, updates: Partial<Pattern>): Pattern[] => {
  const patterns = loadPatterns();
  const newPatterns = patterns.map(p => 
    p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
  );
  savePatterns(newPatterns);
  return newPatterns;
};

export const deletePattern = (id: string): Pattern[] => {
  const patterns = loadPatterns();
  const newPatterns = patterns.filter(p => p.id !== id);
  savePatterns(newPatterns);
  return newPatterns;
};