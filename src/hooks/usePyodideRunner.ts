import { useCallback, useEffect, useRef, useState } from 'react';

export interface PythonRunOutput {
  stdout: string;
  stderr: string;
  error?: string;
}

export function usePyodideRunner(preload = true) {
  const workerRef = useRef<Worker | null>(null);
  const [runtimeReady, setRuntimeReady] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const spawnWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }
    const worker = new Worker(new URL('../workers/pyodideWorker.ts', import.meta.url), {
      type: 'module',
    });
    worker.addEventListener('message', (ev: MessageEvent<{ type: string; error?: string }>) => {
      if (ev.data.type === 'ready') {
        setRuntimeReady(true);
        setRuntimeError(null);
      } else if (ev.data.type === 'init_error') {
        setRuntimeError(ev.data.error ?? 'Unable to initialize Pyodide runtime.');
      }
    });
    worker.postMessage({ type: 'init' });
    workerRef.current = worker;
    return worker;
  }, []);

  useEffect(() => {
    if (!preload || typeof Worker === 'undefined') return;
    const w = spawnWorker();
    return () => {
      w.terminate();
      workerRef.current = null;
    };
  }, [preload, spawnWorker]);

  const runCode = useCallback(
    (code: string, timeoutMs = 4500): Promise<PythonRunOutput> => {
      return new Promise((resolve) => {
        if (typeof Worker === 'undefined') {
          resolve({ stdout: '', stderr: '', error: 'Web Workers are not supported in this browser.' });
          return;
        }
        const worker = workerRef.current ?? spawnWorker();
        const reqId = Date.now() + Math.random();
        setRunning(true);

        const timer = window.setTimeout(() => {
          worker.terminate();
          workerRef.current = null;
          setRuntimeReady(false);
          setRunning(false);
          spawnWorker();
          resolve({
            stdout: '',
            stderr: '',
            error: `Execution timed out after ${timeoutMs / 1000}s (possible infinite loop terminated).`,
          });
        }, timeoutMs);

        const onMessage = (
          ev: MessageEvent<{ type: string; id?: number; stdout?: string; stderr?: string; error?: string }>,
        ) => {
          if (ev.data.type === 'result' && ev.data.id === reqId) {
            window.clearTimeout(timer);
            worker.removeEventListener('message', onMessage);
            setRunning(false);
            resolve({
              stdout: ev.data.stdout ?? '',
              stderr: ev.data.stderr ?? '',
              error: ev.data.error,
            });
          }
        };

        worker.addEventListener('message', onMessage);
        worker.postMessage({ type: 'run', id: reqId, code });
      });
    },
    [spawnWorker],
  );

  return { runCode, running, runtimeReady, runtimeError };
}
