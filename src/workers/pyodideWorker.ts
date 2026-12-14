// Isolated Web Worker for client-side Python execution via Pyodide.
// Terminated by the host hook if an infinite loop exceeds execution timeout.

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (msg: string) => void }) => void;
  setStderr: (opts: { batched: (msg: string) => void }) => void;
}

let pyodideReady: Promise<PyodideInstance> | null = null;

async function initPyodide(): Promise<PyodideInstance> {
  if (pyodideReady) return pyodideReady;
  pyodideReady = (async () => {
    const pyodideEntryUrl = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs';
    const mod = (await import(/* @vite-ignore */ pyodideEntryUrl)) as {
      loadPyodide: (cfg: { indexURL: string }) => Promise<PyodideInstance>;
    };
    return mod.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
    });
  })();
  return pyodideReady;
}

self.onmessage = async (event: MessageEvent<{ type: 'init' | 'run'; id?: number; code?: string }>) => {
  const { type, id, code } = event.data;

  if (type === 'init') {
    try {
      await initPyodide();
      self.postMessage({ type: 'ready' });
    } catch (err) {
      self.postMessage({
        type: 'init_error',
        error: err instanceof Error ? err.message : 'Failed to load Python runtime',
      });
    }
    return;
  }

  if (type === 'run' && typeof code === 'string') {
    const stdoutLines: string[] = [];
    const stderrLines: string[] = [];
    try {
      const py = await initPyodide();
      py.setStdout({ batched: (msg: string) => stdoutLines.push(msg) });
      py.setStderr({ batched: (msg: string) => stderrLines.push(msg) });

      await py.runPythonAsync(code);
      self.postMessage({
        type: 'result',
        id,
        stdout: stdoutLines.join('\n'),
        stderr: stderrLines.join('\n'),
      });
    } catch (err) {
      self.postMessage({
        type: 'result',
        id,
        stdout: stdoutLines.join('\n'),
        stderr: stderrLines.join('\n'),
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
};
