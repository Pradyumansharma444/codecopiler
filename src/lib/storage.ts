// IndexedDB-based project storage
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Project, EditorSettings } from '@/types';

interface CodeCraftDB extends DBSchema {
  projects: {
    key: string;
    value: Project;
    indexes: { 'by-updated': number };
  };
  settings: {
    key: string;
    value: EditorSettings;
  };
}

const DB_NAME = 'codecraft-db';
const DB_VERSION = 1;

let db: IDBPDatabase<CodeCraftDB> | null = null;

async function getDB(): Promise<IDBPDatabase<CodeCraftDB>> {
  if (db) return db;
  db = await openDB<CodeCraftDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
      projectStore.createIndex('by-updated', 'updatedAt', { unique: false });
      db.createObjectStore('settings');
    },
  });
  return db;
}

export async function saveProject(project: Project): Promise<void> {
  const db = await getDB();
  project.updatedAt = Date.now();
  await db.put('projects', project);
}

export async function loadProject(id: string): Promise<Project | undefined> {
  const db = await getDB();
  return db.get('projects', id);
}

export async function getAllProjects(): Promise<Project[]> {
  const db = await getDB();
  const projects = await db.getAllFromIndex('projects', 'by-updated');
  return projects.reverse();
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('projects', id);
}

export async function saveSettings(settings: EditorSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', settings, 'global');
}

export async function loadSettings(): Promise<EditorSettings> {
  const db = await getDB();
  const stored = await db.get('settings', 'global');
  return (
    stored || {
      theme: 'dark',
      fontSize: 14,
      tabSize: 4,
      wordWrap: true,
      minimap: true,
      autoRun: false,
    }
  );
}

// Generate a unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Create a default project
export function createDefaultProject(): Project {
  const id = generateId();
  const { defaultCode } = getLanguageConfig('python');
  return {
    id,
    name: 'Untitled Project',
    language: 'python',
    files: [
      {
        id: generateId(),
        name: 'main.py',
        content: defaultCode,
        language: 'python' as const,
        isEntryPoint: true,
      },
    ],
    activeFileId: '',
    settings: {
      theme: 'dark',
      fontSize: 14,
      tabSize: 4,
      wordWrap: true,
      minimap: true,
      autoRun: false,
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

import { getLanguageConfig } from './languages';
