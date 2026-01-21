export interface Entity {
  name: string;
  value: string;
  unit: string;
  type: 'CONSTANT' | 'VARIABLE' | 'MATERIAL' | 'DEVICE' | 'UNKNOWN';
}

export interface Claim {
  statement: string;
  confidence: number;
  type: 'MEASUREMENT' | 'THEORETICAL' | 'HYPOTHESIS';
}

export interface Conflict {
  parameter: string;
  description: string;
  sourceIds: string[];
}

export interface DocumentData {
  id: string;
  filename: string;
  content: string;
  uploadDate: number;
  status: 'processing' | 'analyzed' | 'error';
  entities: Entity[];
  claims: Claim[];
  conflicts: Conflict[];
  summary?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface SpecSection {
  title: string;
  content: string;
  type: 'TEXT' | 'EQUATION' | 'LIST';
}

export interface CanonicalSpec {
  title: string;
  version: string;
  sections: SpecSection[];
  assumptions: string[];
  openQuestions: string[];
}

export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  NOTEBOOK = 'NOTEBOOK',
  SPEC = 'SPEC',
  DOCUMENTS = 'DOCUMENTS'
}