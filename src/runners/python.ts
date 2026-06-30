// Python runner using Pyodide (WebAssembly)
import type { Runner, ExecutionResult, ProjectFile } from '@/types';

let pyodideInstance: any = null;
let isLoading = false;
let loadProgress = 0;
let capturedImages: string[] = [];

export class PythonRunner implements Runner {
  private initialized = false;

  isInitialized(): boolean {
    return this.initialized;
  }

  getLoadProgress(): number {
    return loadProgress;
  }

  async initialize(): Promise<void> {
    if (this.initialized || isLoading) return;
    isLoading = true;
    loadProgress = 0;

    try {
      // Dynamic import to keep bundle small
      const { loadPyodide } = await import('pyodide');
      loadProgress = 10;

      pyodideInstance = await loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v314.0.0/full',
      });
      loadProgress = 50;

      // Pre-load common packages
      await pyodideInstance.loadPackage([
        'numpy',
        'pandas',
        'matplotlib',
        'scipy',
        'scikit-learn',
        'pillow',
      ]);
      loadProgress = 90;

      // Setup matplotlib backend to capture plots
      pyodideInstance.runPython(`
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from io import BytesIO
import base64

_original_show = plt.show
_original_savefig = plt.savefig

def _capture_show(*args, **kwargs):
    buf = BytesIO()
    plt.savefig(buf, format='png', dpi=100, bbox_inches='tight')
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    print(f"__PLOT_IMAGE__{img_base64}")
    plt.close()

def _capture_savefig(path, *args, **kwargs):
    if path.endswith('.png') or path.endswith('.jpg'):
        _original_savefig(path, *args, **kwargs)
        with open(path, 'rb') as f:
            img_base64 = base64.b64encode(f.read()).decode('utf-8')
        print(f"__PLOT_IMAGE__{img_base64}")
    else:
        _original_savefig(path, *args, **kwargs)

plt.show = _capture_show
plt.savefig = _capture_savefig
`);
      loadProgress = 100;
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize Pyodide:', error);
      throw error;
    } finally {
      isLoading = false;
    }
  }

  async run(
    code: string,
    _stdin: string = '',
    files: ProjectFile[] = []
  ): Promise<ExecutionResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    const startTime = performance.now();
    let stdout = '';
    let stderr = '';
    capturedImages = [];

    try {
      // Write files to Pyodide FS
      if (files.length > 0) {
        for (const file of files) {
          if (file.content) {
            pyodideInstance.FS.writeFile(file.name, file.content);
          }
        }
      }

      // Redirect stdout/stderr
      const outputs: string[] = [];
      const errors: string[] = [];

      pyodideInstance.setStdout({ batched: (text: string) => outputs.push(text) });
      pyodideInstance.setStderr({ batched: (text: string) => errors.push(text) });

      // Run the code
      await pyodideInstance.runPythonAsync(code);

      stdout = outputs.join('\n');
      stderr = errors.join('\n');

      // Extract captured images
      const imageRegex = /__PLOT_IMAGE__([A-Za-z0-9+/=]+)/g;
      let match;
      while ((match = imageRegex.exec(stdout)) !== null) {
        capturedImages.push(`data:image/png;base64,${match[1]}`);
      }
      // Remove image markers from stdout
      stdout = stdout.replace(/__PLOT_IMAGE__[A-Za-z0-9+/=]+\n?/g, '');

      return {
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        images: capturedImages,
        exitCode: stderr ? 1 : 0,
        executionTime: Math.round(performance.now() - startTime),
      };
    } catch (error: any) {
      return {
        stdout: stdout.trim(),
        stderr: error.message || String(error),
        images: capturedImages,
        exitCode: 1,
        executionTime: Math.round(performance.now() - startTime),
      };
    }
  }
}

export const pythonRunner = new PythonRunner();
