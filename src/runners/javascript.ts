// JavaScript runner - executes in a sandboxed iframe with console proxy
import type { Runner, ExecutionResult, ProjectFile } from '@/types';

export class JavaScriptRunner implements Runner {
  private iframe: HTMLIFrameElement | null = null;

  isInitialized(): boolean {
    return true;
  }

  async initialize(): Promise<void> {
    // JS runner is always ready
  }

  private getIframe(): HTMLIFrameElement {
    if (!this.iframe) {
      this.iframe = document.createElement('iframe');
      this.iframe.style.display = 'none';
      this.iframe.sandbox.add(
        'allow-scripts',
        'allow-same-origin'
      );
      document.body.appendChild(this.iframe);
    }
    return this.iframe;
  }

  async run(
    code: string,
    _stdin: string = '',
    _files: ProjectFile[] = []
  ): Promise<ExecutionResult> {
    const startTime = performance.now();

    try {
      const iframe = this.getIframe();
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

      if (!iframeDoc || !iframe.contentWindow) {
        throw new Error('Failed to create sandbox iframe');
      }

      // Capture console output
      const script = iframeDoc.createElement('script');
      script.textContent = `
        (function() {
          const logs = [];
          const errors = [];
          
          const origLog = console.log;
          const origError = console.error;
          const origWarn = console.warn;
          const origInfo = console.info;
          
          console.log = function(...args) {
            logs.push(args.map(a => 
              typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)
            ).join(' '));
            origLog.apply(console, args);
          };
          
          console.error = function(...args) {
            errors.push(args.map(a => 
              typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)
            ).join(' '));
            origError.apply(console, args);
          };
          
          console.warn = function(...args) {
            errors.push('[warn] ' + args.map(a => String(a)).join(' '));
            origWarn.apply(console, args);
          };
          
          console.info = function(...args) {
            logs.push('[info] ' + args.map(a => String(a)).join(' '));
            origInfo.apply(console, args);
          };
          
          // Redirect stdout
          let stdoutBuffer = '';
          const origWrite = process?.stdout?.write;
          
          window.__getLogs = function() { return logs; };
          window.__getErrors = function() { return errors; };
          
          try {
            ${code}
          } catch(e) {
            errors.push(e.name + ': ' + e.message);
            if (e.stack) errors.push(e.stack);
          }
          
          window.__executionDone = true;
        })();
      `;

      // Clear previous content
      iframeDoc.open();
      iframeDoc.write('<!DOCTYPE html><html><body></body></html>');
      iframeDoc.close();

      // Inject and run
      iframeDoc.body.appendChild(script);

      // Collect results
      const win = iframe.contentWindow as any;
      const outputLogs = win.__getLogs ? win.__getLogs() : [];
      const errorLogs = win.__getErrors ? win.__getErrors() : [];

      return {
        stdout: outputLogs.join('\n').trim(),
        stderr: errorLogs.join('\n').trim(),
        images: [],
        exitCode: errorLogs.length > 0 ? 1 : 0,
        executionTime: Math.round(performance.now() - startTime),
      };
    } catch (error: any) {
      return {
        stdout: '',
        stderr: error.message || String(error),
        images: [],
        exitCode: 1,
        executionTime: Math.round(performance.now() - startTime),
      };
    }
  }

  dispose(): void {
    if (this.iframe) {
      this.iframe.remove();
      this.iframe = null;
    }
  }
}

export const javascriptRunner = new JavaScriptRunner();
