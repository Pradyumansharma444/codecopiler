// Unified runner factory - manages all language runners
import type { Runner, ExecutionResult, ProjectFile, Language } from '@/types';
import { pythonRunner } from './python';
import { javascriptRunner } from './javascript';
import { sqlRunner } from './sql';

// Placeholder runners for languages that need external APIs or are not yet implemented
class PlaceholderRunner implements Runner {
  private language: string;
  private initialized = false;

  constructor(language: string) {
    this.language = language;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async initialize(): Promise<void> {
    this.initialized = true;
  }

  async run(
    code: string,
    _stdin?: string,
    _files?: ProjectFile[]
  ): Promise<ExecutionResult> {
    const startTime = performance.now();

    // For Rust, try the Rust Playground API
    if (this.language === 'rust') {
      return this.runRust(code, startTime);
    }

    return {
      stdout: '',
      stderr: `⚠️ ${this.language.toUpperCase()} runner is not yet available in the browser.\n\nThis language requires a server-side compiler. We're working on adding WebAssembly support!\n\nIn the meantime, try: Python, JavaScript, or SQL — they run entirely in your browser!`,
      images: [],
      exitCode: 1,
      executionTime: Math.round(performance.now() - startTime),
    };
  }

  private async runRust(code: string, startTime: number): Promise<ExecutionResult> {
    try {
      const response = await fetch('https://play.rust-lang.org/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'stable',
          mode: 'debug',
          edition: '2021',
          crateType: 'bin',
          tests: false,
          code,
          backtrace: false,
        }),
      });

      const data = await response.json();

      return {
        stdout: data.stdout || '',
        stderr: data.stderr || '',
        images: [],
        exitCode: data.success ? 0 : 1,
        executionTime: Math.round(performance.now() - startTime),
      };
    } catch (error: any) {
      return {
        stdout: '',
        stderr: `Failed to connect to Rust Playground API: ${error.message}`,
        images: [],
        exitCode: 1,
        executionTime: Math.round(performance.now() - startTime),
      };
    }
  }
}

// Simple C runner using a basic wasm approach
class WandboxRunner implements Runner {
  private compilerId: string;
  private initialized = false;

  constructor(compilerId: string) {
    this.compilerId = compilerId;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async initialize(): Promise<void> {
    this.initialized = true;
  }

  async run(
    code: string,
    stdin?: string,
    _files?: ProjectFile[]
  ): Promise<ExecutionResult> {
    const startTime = performance.now();

    try {
      const response = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          compiler: this.compilerId,
          code: code,
          stdin: stdin || '',
          save: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Wandbox API returned HTTP ${response.status}`);
      }

      const data = await response.json();
      
      const exitCode = parseInt(data.status, 10) || 0;
      let stderr = data.compiler_error || data.program_error || '';
      
      // If program exited with error but stderr is empty (e.g. Segfault)
      if (exitCode !== 0 && !stderr) {
        if (exitCode === 139) {
          stderr = '⚠️ Segmentation Fault (Core Dumped)';
        } else if (exitCode === 136) {
          stderr = '⚠️ Floating Point Exception (e.g. Division by zero)';
        } else {
          stderr = `⚠️ Program exited with non-zero status: ${exitCode}`;
        }
      }

      return {
        stdout: data.program_output || '',
        stderr: stderr.trim(),
        images: [],
        exitCode,
        executionTime: Math.round(performance.now() - startTime),
      };
    } catch (error: any) {
      return {
        stdout: '',
        stderr: `Failed to compile/execute via Wandbox: ${error.message}`,
        images: [],
        exitCode: 1,
        executionTime: Math.round(performance.now() - startTime),
      };
    }
  }
}

const runners: Record<string, Runner> = {
  python: pythonRunner,
  javascript: javascriptRunner,
  sql: sqlRunner,
  typescript: new WandboxRunner('typescript-5.6.2'),
  c: new WandboxRunner('gcc-13.2.0-c'),
  cpp: new WandboxRunner('gcc-13.2.0'),
  rust: new PlaceholderRunner('rust'),
  go: new WandboxRunner('go-1.23.2'),
  php: new WandboxRunner('php-8.3.12'),
  ruby: new WandboxRunner('ruby-3.4.9'),
  lua: new WandboxRunner('lua-5.4.7'),
  r: new WandboxRunner('r-4.4.1'),
  zig: new WandboxRunner('zig-0.13.0'),
};

export function getRunner(language: Language): Runner {
  return runners[language] || runners['python'];
}

export async function initializeRunner(language: Language): Promise<void> {
  const runner = getRunner(language);
  if (runner.initialize) {
    await runner.initialize();
  }
}

export function isRunnerInitialized(language: Language): boolean {
  return getRunner(language).isInitialized();
}

export async function runCode(
  language: Language,
  code: string,
  stdin?: string,
  files?: ProjectFile[]
): Promise<ExecutionResult> {
  const runner = getRunner(language);

  if (!runner.isInitialized() && runner.initialize) {
    await runner.initialize();
  }

  return runner.run(code, stdin, files);
}

export { pythonRunner, javascriptRunner, sqlRunner };
