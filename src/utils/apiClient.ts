import type {
  DeedTreeState,
  GroveCompanion,
  PublicDuaItem,
  PublicSeedProfile,
} from '../types/deed';

export interface AuthSession {
  id: string;
  identifier: string;
  handle: string;
  displayName: string;
  isGuest: boolean;
  sessionToken: string;
  driver: 'postgresql' | 'sqlite' | 'file' | 'local';
}

export interface LiveCircleResponse {
  circle: {
    code: string;
    name: string;
    goalTarget: number;
    goalTitle: string;
  };
  members: GroveCompanion[];
  driver?: string;
}

const SESSION_KEY = 'deedtree_auth_session_v1';

export function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AuthSession | null) {
  try {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage limits
  }
}

export async function loginWithIdentifier(
  identifier: string,
  displayName?: string
): Promise<{ session: AuthSession; remoteState: Partial<DeedTreeState> | null }> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, displayName }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const session: AuthSession = {
      ...json.user,
      driver: json.driver || 'sqlite',
    };
    saveStoredSession(session);
    return { session, remoteState: json.state ?? null };
  } catch {
    const cleanHandle =
      identifier
        .trim()
        .toLowerCase()
        .split('@')[0]
        .replace(/[^a-z0-9_-]/g, '') || 'keeper';
    const session: AuthSession = {
      id: `local_${cleanHandle}`,
      identifier: identifier.trim().toLowerCase(),
      handle: cleanHandle,
      displayName: displayName?.trim() || cleanHandle,
      isGuest: false,
      sessionToken: `local_${Date.now()}`,
      driver: 'local',
    };
    saveStoredSession(session);
    return { session, remoteState: null };
  }
}

export async function startGuestSession(): Promise<{
  session: AuthSession;
  remoteState: Partial<DeedTreeState> | null;
}> {
  try {
    const res = await fetch('/api/auth/guest', { method: 'POST' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const session: AuthSession = {
      ...json.user,
      driver: json.driver || 'sqlite',
    };
    saveStoredSession(session);
    return { session, remoteState: json.state ?? null };
  } catch {
    const suffix = Math.random().toString(36).slice(2, 6);
    const session: AuthSession = {
      id: `guest_${suffix}`,
      identifier: `guest-${suffix}@demo.deedtree`,
      handle: `guest-${suffix}`,
      displayName: 'Guest Traveler',
      isGuest: true,
      sessionToken: `guest_${Date.now()}`,
      driver: 'local',
    };
    saveStoredSession(session);
    return { session, remoteState: null };
  }
}

export async function fetchRemoteSanctuary(session: AuthSession): Promise<{
  state: Partial<DeedTreeState> | null;
  wateredCount: number;
  recentDuas: PublicDuaItem[];
} | null> {
  if (session.driver === 'local') return null;
  try {
    const res = await fetch('/api/sanctuary', {
      headers: { Authorization: `Bearer ${session.sessionToken}` },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return {
      state: json.state ?? null,
      wateredCount: Number(json.wateredCount || 0),
      recentDuas: Array.isArray(json.recentDuas) ? json.recentDuas : [],
    };
  } catch {
    return null;
  }
}

export async function syncRemoteSanctuary(
  session: AuthSession,
  state: DeedTreeState
): Promise<boolean> {
  if (session.driver === 'local') return true;
  try {
    const res = await fetch('/api/sanctuary', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.sessionToken}`,
      },
      body: JSON.stringify({ state }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchPublicSeed(
  handle: string
): Promise<PublicSeedProfile | null> {
  try {
    const res = await fetch(`/api/public/seed/${encodeURIComponent(handle)}`);
    if (!res.ok) return null;
    const json = await res.json();
    return json.seed ?? null;
  } catch {
    return null;
  }
}

export async function sendPublicWaterDua(
  handle: string,
  payload: { senderName?: string; message?: string; isSecret: boolean }
): Promise<{ wateredCount: number; recentDuas: PublicDuaItem[] } | null> {
  try {
    const res = await fetch(`/api/public/water/${encodeURIComponent(handle)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return {
      wateredCount: Number(json.wateredCount || 1),
      recentDuas: Array.isArray(json.recentDuas) ? json.recentDuas : [],
    };
  } catch {
    return null;
  }
}

export async function fetchLiveCircle(
  code: string
): Promise<LiveCircleResponse | null> {
  try {
    const res = await fetch(`/api/circles/${encodeURIComponent(code)}`);
    if (!res.ok) return null;
    return (await res.json()) as LiveCircleResponse;
  } catch {
    return null;
  }
}

export async function joinLiveCircle(
  session: AuthSession | null,
  code: string,
  name: string,
  state: DeedTreeState
): Promise<LiveCircleResponse | null> {
  if (!session || session.driver === 'local') return null;
  try {
    const res = await fetch('/api/circles/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.sessionToken}`,
      },
      body: JSON.stringify({ code, name, state }),
    });
    if (!res.ok) return null;
    return (await res.json()) as LiveCircleResponse;
  } catch {
    return null;
  }
}

export async function waterLiveCircleMember(
  code: string,
  targetUserId: string
): Promise<LiveCircleResponse | null> {
  try {
    const res = await fetch(
      `/api/circles/${encodeURIComponent(code)}/water`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId }),
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as LiveCircleResponse;
  } catch {
    return null;
  }
}
