import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isLocalBackendMode } from '../lib/supabaseClient';
import { apiClient } from '../services/apiClient';
import type { Announcement, EventInfo, EventSettings } from '../types';

interface EventContextValue {
  event: EventInfo | null;
  settings: EventSettings | null;
  announcement: Announcement | null;
  loading: boolean;
  error: string | null;
  isLocalMode: boolean;
  refreshEvent: () => Promise<void>;
}

const EventContext = createContext<EventContextValue | null>(null);

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [settings, setSettings] = useState<EventSettings | null>(null);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshEvent = useCallback(async () => {
    try {
      const data = await apiClient.fetchPublicEvent();
      setEvent(data.event);
      setSettings(data.settings);
      setAnnouncement(data.announcement);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshEvent();
    const interval = window.setInterval(() => {
      void refreshEvent();
    }, 20000);
    return () => window.clearInterval(interval);
  }, [refreshEvent]);

  return (
    <EventContext.Provider
      value={{
        event,
        settings,
        announcement,
        loading,
        error,
        isLocalMode: isLocalBackendMode,
        refreshEvent,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvent must be used within EventProvider');
  return ctx;
}
