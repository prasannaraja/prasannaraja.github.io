import { useState, useEffect } from 'react';
import type { OverviewMetrics, TwinSession, SessionTrace, GeographyData, AcquisitionData } from './viewModel';

import { API_BASE, TWIN_APP_KEY } from '../../config/api';

/** The owner's telemetry key: typed once on the page, kept only in this browser (never in the site's code). */
export const ADMIN_KEY_STORAGE = 'twin.adminKey';
export const getAdminKey = () => {
  try { return localStorage.getItem(ADMIN_KEY_STORAGE) || ''; } catch { return ''; }
};
export const setAdminKey = (key: string) => {
  try { key ? localStorage.setItem(ADMIN_KEY_STORAGE, key.trim()) : localStorage.removeItem(ADMIN_KEY_STORAGE); } catch { /* private mode */ }
};

export class AdminKeyError extends Error {}

async function getJson(url: string) {
  const res = await fetch(url, { headers: { 'X-Twin-App-Key': TWIN_APP_KEY, 'X-Twin-Admin-Key': getAdminKey() } });
  if (res.status === 401) throw new AdminKeyError('The telemetry key is missing or wrong.');
  if (!res.ok) throw new Error(`Telemetry request failed (HTTP ${res.status}).`);
  return res.json();
}

const API_BASE_URL = `${API_BASE}/api/twin/analytics`;

export function useObservatory(keyVersion = 0) {
  const [overview, setOverview] = useState<OverviewMetrics | null>(null);
  const [sessions, setSessions] = useState<{data: TwinSession[], total: number, page: number, totalPages: number} | null>(null);
  const [geography, setGeography] = useState<GeographyData[]>([]);
  const [acquisition, setAcquisition] = useState<AcquisitionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsKey, setNeedsKey] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      setNeedsKey(false);
      try {
        const [overviewRes, sessionsRes, geoRes, acqRes] = await Promise.all([
          getJson(`${API_BASE_URL}/overview`),
          getJson(`${API_BASE_URL}/sessions?page=1`),
          getJson(`${API_BASE_URL}/geography`),
          getJson(`${API_BASE_URL}/acquisition`),
        ]);

        setOverview(overviewRes);
        setSessions(sessionsRes);
        setGeography(geoRes);
        setAcquisition(acqRes);
      } catch (err: any) {
        if (err instanceof AdminKeyError) setNeedsKey(true);
        setError(err.message || 'Failed to fetch analytics data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [keyVersion]);

  return { overview, sessions, geography, acquisition, loading, error, needsKey };
}

export function useSessionInspector(sessionId: string | null) {
  const [trace, setTrace] = useState<SessionTrace | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setTrace(null);
      return;
    }

    async function fetchTrace() {
      setLoading(true);
      try {
        const data = await getJson(`${API_BASE_URL}/sessions/${encodeURIComponent(sessionId!)}`);
        setTrace(data);
      } catch (err: any) {
        setError(err.message || 'Error fetching trace');
      } finally {
        setLoading(false);
      }
    }

    fetchTrace();
  }, [sessionId]);

  return { trace, loading, error };
}
