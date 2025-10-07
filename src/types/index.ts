// src/types/index.ts

export interface PatternStep {
  id: string;
  stepNumber: number;
  instruction: string;
}

export interface Pattern {
  id: string;
  name: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  materials: string[];
  hookSize: string;
  steps: PatternStep[];
  images: string[]; // base64 encoded images
  notes: string;
  status: 'not-started' | 'in-progress' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export type PatternFormData = Omit<Pattern, 'id' | 'createdAt' | 'updatedAt'>;