// Project state management hook
import { useState, useEffect, useCallback } from 'react';
import type { Project, ProjectFile, Language, EditorSettings } from '@/types';
import {
  loadProject,
  saveProject,
  loadSettings,
  saveSettings,
  createDefaultProject,
  generateId,
} from '@/lib/storage';
import { projectToUrl, urlToProject } from '@/lib/share';
import { getLanguageConfig } from '@/lib/languages';

export function useProject() {
  const [project, setProject] = useState<Project | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load project on mount
  useEffect(() => {
    async function init() {
      // Try loading from URL hash first
      const shared = urlToProject();

      if (shared) {
        // Create project from shared URL
        const newProject = createDefaultProject();
        newProject.language = shared.language as Language;
        newProject.files = shared.files.map((f) => ({
          id: generateId(),
          name: f.name,
          content: f.content,
          language: shared.language as Language,
          isEntryPoint: f.name.startsWith('main'),
        }));
        newProject.activeFileId =
          newProject.files.find((f) => f.name === shared.activeFileName)?.id ||
          newProject.files[0]?.id ||
          '';

        const settings = await loadSettings();
        newProject.settings = settings;
        setProject(newProject);
      } else {
        // Try loading last project from IndexedDB
        const settings = await loadSettings();
        const projects = await loadProject('last');

        if (projects) {
          projects.settings = settings;
          setProject(projects);
        } else {
          const newProject = createDefaultProject();
          newProject.settings = settings;
          setProject(newProject);
        }
      }
      setIsLoaded(true);
    }

    init();
  }, []);

  // Auto-save project
  useEffect(() => {
    if (!project) return;

    const timeout = setTimeout(() => {
      saveProject(project);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [project]);

  const setLanguage = useCallback(
    (language: Language) => {
      setProject((prev) => {
        if (!prev) return prev;

        const config = getLanguageConfig(language);
        const newFiles = prev.files.map((f) => ({
          ...f,
          language,
        }));

        // If files are empty or only have default content, create a starter file
        if (newFiles.length === 0 || (newFiles.length === 1 && newFiles[0].content === getLanguageConfig(prev.language).defaultCode)) {
          return {
            ...prev,
            language,
            files: [
              {
                id: generateId(),
                name: `main.${config.extension}`,
                content: config.defaultCode,
                language,
                isEntryPoint: true,
              },
            ],
            activeFileId: newFiles[0]?.id || generateId(),
            updatedAt: Date.now(),
          };
        }

        return { ...prev, language, files: newFiles, updatedAt: Date.now() };
      });
    },
    []
  );

  const updateFile = useCallback((fileId: string, content: string) => {
    setProject((prev) => {
      if (!prev) return prev;
      const newFiles = prev.files.map((f) =>
        f.id === fileId ? { ...f, content } : f
      );
      return { ...prev, files: newFiles, updatedAt: Date.now() };
    });
  }, []);

  const setActiveFile = useCallback((fileId: string) => {
    setProject((prev) => (prev ? { ...prev, activeFileId: fileId } : prev));
  }, []);

  const addFile = useCallback(
    (name: string) => {
      setProject((prev) => {
        if (!prev) return prev;
        const newFile: ProjectFile = {
          id: generateId(),
          name,
          content: '',
          language: prev.language,
          isEntryPoint: prev.files.length === 0,
        };
        return {
          ...prev,
          files: [...prev.files, newFile],
          activeFileId: newFile.id,
          updatedAt: Date.now(),
        };
      });
    },
    []
  );

  const deleteFile = useCallback(
    (fileId: string) => {
      setProject((prev) => {
        if (!prev) return prev;
        const newFiles = prev.files.filter((f) => f.id !== fileId);
        const newActiveId =
          prev.activeFileId === fileId
            ? newFiles[0]?.id || ''
            : prev.activeFileId;
        return {
          ...prev,
          files: newFiles,
          activeFileId: newActiveId,
          updatedAt: Date.now(),
        };
      });
    },
    []
  );

  const renameFile = useCallback(
    (fileId: string, newName: string) => {
      setProject((prev) => {
        if (!prev) return prev;
        const newFiles = prev.files.map((f) =>
          f.id === fileId ? { ...f, name: newName } : f
        );
        return { ...prev, files: newFiles, updatedAt: Date.now() };
      });
    },
    []
  );

  const updateSettings = useCallback(
    (settings: Partial<EditorSettings>) => {
      setProject((prev) => {
        if (!prev) return prev;
        const newSettings = { ...prev.settings, ...settings };
        saveSettings(newSettings);
        return { ...prev, settings: newSettings };
      });
    },
    []
  );

  const getShareUrl = useCallback(() => {
    if (!project) return '';
    return projectToUrl(project);
  }, [project]);

  const getActiveFile = useCallback(() => {
    if (!project) return null;
    return project.files.find((f) => f.id === project.activeFileId) || project.files[0] || null;
  }, [project]);

  return {
    project,
    isLoaded,
    setLanguage,
    updateFile,
    setActiveFile,
    addFile,
    deleteFile,
    renameFile,
    updateSettings,
    getShareUrl,
    getActiveFile,
  };
}
