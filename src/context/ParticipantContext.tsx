import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiClient, clearParticipantToken, getParticipantToken } from '../services/apiClient';
import type { AttemptStateResponse } from '../types';

interface ParticipantContextValue {
  state: AttemptStateResponse | null;
  loading: boolean;
  remainingSeconds: number;
  refreshState: () => Promise<AttemptStateResponse | null>;
  logoutParticipant: () => void;
}

const ParticipantContext = createContext<ParticipantContextValue | null>(null);

export function ParticipantProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AttemptStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const serverOffsetMsRef = useRef(0);
  const expiringRef = useRef(false);

  const refreshState = useCallback(async (): Promise<AttemptStateResponse | null> => {
    const token = getParticipantToken();
    if (!token) {
      setState(null);
      setRemainingSeconds(0);
      setLoading(false);
      return null;
    }
    try {
      const data = await apiClient.getAttemptState();
      const serverNowMs = new Date(data.server_now).getTime();
      serverOffsetMsRef.current = serverNowMs - Date.now();
      setState(data);
      setRemainingSeconds(data.remaining_seconds ?? 0);
      return data;
    } catch {
      clearParticipantToken();
      setState(null);
      setRemainingSeconds(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  // Authoritative server-synced countdown ticker
  useEffect(() => {
    const attempt = state?.attempt;
    if (!attempt || attempt.status !== 'in_progress' || !attempt.deadline_at) return;
    const deadlineMs = new Date(attempt.deadline_at).getTime();

    const tick = () => {
      const approxServerNow = Date.now() + serverOffsetMsRef.current;
      const secs = Math.max(0, Math.floor((deadlineMs - approxServerNow) / 1000));
      setRemainingSeconds(secs);

      if (secs <= 0 && !expiringRef.current) {
        expiringRef.current = true;
        void apiClient
          .expireAttempt()
          .catch(() => undefined)
          .finally(() => {
            expiringRef.current = false;
            void refreshState();
          });
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [state?.attempt, refreshState]);

  const logoutParticipant = useCallback(() => {
    clearParticipantToken();
    setState(null);
    setRemainingSeconds(0);
  }, []);

  return (
    <ParticipantContext.Provider
      value={{
        state,
        loading,
        remainingSeconds,
        refreshState,
        logoutParticipant,
      }}
    >
      {children}
    </ParticipantContext.Provider>
  );
}

export function useParticipant() {
  const ctx = useContext(ParticipantContext);
  if (!ctx) throw new Error('useParticipant must be used within ParticipantProvider');
  return ctx;
}
