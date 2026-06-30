// Shareable URL compression using LZ-String
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { Project } from '@/types';

interface ShareableState {
  language: string;
  files: Array<{ name: string; content: string }>;
  activeFileName?: string;
}

export function projectToUrl(project: Project): string {
  const state: ShareableState = {
    language: project.language,
    files: project.files.map((f) => ({ name: f.name, content: f.content })),
    activeFileName: project.files.find((f) => f.id === project.activeFileId)?.name,
  };

  const json = JSON.stringify(state);
  const compressed = compressToEncodedURIComponent(json);

  // Update URL hash without reloading
  const url = new URL(window.location.href);
  url.hash = `code=${compressed}`;
  return url.toString();
}

export function urlToProject(): ShareableState | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.includes('code=')) return null;

    const code = hash.split('code=')[1];
    if (!code) return null;

    const decompressed = decompressFromEncodedURIComponent(code);
    if (!decompressed) return null;

    return JSON.parse(decompressed);
  } catch {
    return null;
  }
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function clearUrlHash(): void {
  if (window.history.replaceState) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}
