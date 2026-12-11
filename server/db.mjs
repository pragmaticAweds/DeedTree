import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

function normalizeHandle(identifier) {
  const base = String(identifier || 'traveler')
    .trim()
    .toLowerCase()
    .split('@')[0]
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 24);
  return base || `keeper-${crypto.randomBytes(2).toString('hex')}`;
}

function normalizeCircleCode(code) {
  return String(code || 'TREE-786')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 12) || 'TREE-786';
}

function generateToken() {
  return crypto.randomBytes(24).toString('hex');
}

function computeStageFromPoints(points) {
  if (points >= 140) return 5;
  if (points >= 85) return 4;
  if (points >= 45) return 3;
  if (points >= 15) return 2;
  return 1;
}

function extractMemberSnapshot(user, stateObj) {
  const s = stateObj || {};
  const deeds = Array.isArray(s.deeds) ? s.deeds : [];
  const totalPoints = deeds.reduce((sum, d) => sum + (d.growthPoints || 0), 0);
  const latest = deeds[0];
  const todayStr = new Date().toDateString();
  const loggedToday = Boolean(
    latest && new Date(latest.timestamp).toDateString() === todayStr
  );
  return {
    userId: user.id,
    handle: user.handle,
    keeperName: s.keeperName || user.displayName || 'Traveler',
    dedication: s.dedication || '',
    species: s.species || 'olive',
    stage: computeStageFromPoints(totalPoints),
    streakDays: s.istiqamahDays || 1,
    deedCount: deeds.length,
    totalPoints,
    loggedToday,
    latestDeedText: latest
      ? latest.isSecret
        ? 'Nurture in secret ✨'
        : latest.title
      : 'Tending their living sanctuary',
    latestDeedSecret: Boolean(latest?.isSecret),
    niyyah:
      s.dailyNiyyah || 'To plant one sincere act of mercy and steadiness each day.',
    location: s.prayerLocation?.city || 'Shared Grove',
  };
}

/**
 * Dual-driver persistent storage:
 * 1. PostgreSQL (`pg`) when DATABASE_URL is configured (Replit Postgres, Neon, Supabase, Render).
 * 2. Built-in Node SQLite (`node:sqlite`) at server/data/deedtree.sqlite for zero-config local SQL persistence.
 * 3. Atomic JSON fallback if running on an older Node without node:sqlite.
 */
export async function createDatabase() {
  if (process.env.DATABASE_URL) {
    const pgMod = await import('pg');
    const Pool = pgMod.Pool || pgMod.default?.Pool;
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl:
        process.env.DATABASE_URL.includes('localhost') ||
        process.env.DATABASE_URL.includes('127.0.0.1')
          ? false
          : { rejectUnauthorized: false },
    });

    await pool.query(`
      CREATE TABLE IF NOT EXISTS deedtree_users (
        id TEXT PRIMARY KEY,
        identifier TEXT UNIQUE NOT NULL,
        handle TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        is_guest BOOLEAN NOT NULL DEFAULT FALSE,
        session_token TEXT UNIQUE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS deedtree_sanctuaries (
        user_id TEXT PRIMARY KEY REFERENCES deedtree_users(id) ON DELETE CASCADE,
        state_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS deedtree_duas (
        id TEXT PRIMARY KEY,
        target_handle TEXT NOT NULL,
        sender_name TEXT NOT NULL,
        message TEXT NOT NULL,
        is_secret BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS deedtree_circles (
        code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        goal_target INTEGER NOT NULL DEFAULT 150,
        goal_title TEXT NOT NULL DEFAULT 'Collective Orchard Goal · Fund Clean Water Together',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS deedtree_circle_members (
        circle_code TEXT NOT NULL REFERENCES deedtree_circles(code) ON DELETE CASCADE,
        user_id TEXT NOT NULL,
        handle TEXT NOT NULL,
        keeper_name TEXT NOT NULL,
        dedication TEXT NOT NULL DEFAULT '',
        species TEXT NOT NULL DEFAULT 'olive',
        stage INTEGER NOT NULL DEFAULT 1,
        streak_days INTEGER NOT NULL DEFAULT 1,
        deed_count INTEGER NOT NULL DEFAULT 0,
        logged_today BOOLEAN NOT NULL DEFAULT FALSE,
        latest_deed_text TEXT NOT NULL DEFAULT '',
        latest_deed_secret BOOLEAN NOT NULL DEFAULT FALSE,
        niyyah TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL DEFAULT 'Shared Grove',
        watered_by_friends INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (circle_code, user_id)
      );
    `);

    return {
      driver: 'postgresql',
      async loginOrCreate(identifier, displayName) {
        const cleanId = identifier.trim().toLowerCase();
        const existing = await pool.query(
          'SELECT * FROM deedtree_users WHERE identifier = $1',
          [cleanId]
        );
        if (existing.rows.length > 0) {
          const user = existing.rows[0];
          const sanc = await pool.query(
            'SELECT state_json FROM deedtree_sanctuaries WHERE user_id = $1',
            [user.id]
          );
          return {
            user: formatUser(user),
            state: sanc.rows[0]?.state_json ?? null,
            isNew: false,
          };
        }

        const id = `usr_${crypto.randomUUID()}`;
        const token = generateToken();
        let handle = normalizeHandle(cleanId);
        const clash = await pool.query(
          'SELECT id FROM deedtree_users WHERE handle = $1',
          [handle]
        );
        if (clash.rows.length > 0) {
          handle = `${handle}-${crypto.randomBytes(2).toString('hex')}`;
        }

        const niceName =
          displayName?.trim() ||
          handle.charAt(0).toUpperCase() + handle.slice(1);

        const inserted = await pool.query(
          `INSERT INTO deedtree_users (id, identifier, handle, display_name, is_guest, session_token)
           VALUES ($1, $2, $3, $4, FALSE, $5) RETURNING *`,
          [id, cleanId, handle, niceName, token]
        );

        return {
          user: formatUser(inserted.rows[0]),
          state: null,
          isNew: true,
        };
      },

      async createGuest() {
        const suffix = crypto.randomBytes(3).toString('hex');
        const id = `gst_${crypto.randomUUID()}`;
        const handle = `guest-${suffix}`;
        const identifier = `${handle}@guest.deedtree`;
        const token = generateToken();
        const inserted = await pool.query(
          `INSERT INTO deedtree_users (id, identifier, handle, display_name, is_guest, session_token)
           VALUES ($1, $2, $3, $4, TRUE, $5) RETURNING *`,
          [id, identifier, handle, 'Guest Traveler', token]
        );
        return { user: formatUser(inserted.rows[0]), state: null };
      },

      async getUserByToken(token) {
        const res = await pool.query(
          'SELECT * FROM deedtree_users WHERE session_token = $1',
          [token]
        );
        return res.rows[0] ? formatUser(res.rows[0]) : null;
      },

      async getSanctuary(userId) {
        const res = await pool.query(
          'SELECT state_json FROM deedtree_sanctuaries WHERE user_id = $1',
          [userId]
        );
        return res.rows[0]?.state_json ?? null;
      },

      async saveSanctuary(user, stateObj) {
        await pool.query(
          `INSERT INTO deedtree_sanctuaries (user_id, state_json, updated_at)
           VALUES ($1, $2::jsonb, NOW())
           ON CONFLICT (user_id)
           DO UPDATE SET state_json = EXCLUDED.state_json, updated_at = NOW()`,
          [user.id, JSON.stringify(stateObj)]
        );
        if (stateObj?.circle?.inviteCode) {
          await this.syncCircleMember(
            user,
            stateObj.circle.inviteCode,
            stateObj.circle.name,
            stateObj
          );
        }
      },

      async getPublicSeed(handle) {
        const clean = handle.toLowerCase();
        const res = await pool.query(
          `SELECT u.handle, u.display_name, s.state_json
           FROM deedtree_users u
           LEFT JOIN deedtree_sanctuaries s ON s.user_id = u.id
           WHERE u.handle = $1`,
          [clean]
        );
        const duasRes = await pool.query(
          `SELECT id, sender_name, message, is_secret, created_at
           FROM deedtree_duas
           WHERE target_handle = $1
           ORDER BY created_at DESC LIMIT 20`,
          [clean]
        );
        const countRes = await pool.query(
          'SELECT COUNT(*)::int AS cnt FROM deedtree_duas WHERE target_handle = $1',
          [clean]
        );
        const wateredCount = countRes.rows[0]?.cnt || 0;
        const recentDuas = duasRes.rows.map(formatDua);
        if (!res.rows[0]) return null;
        return buildPublicSeedSummary(res.rows[0], wateredCount, recentDuas);
      },

      async addPublicDua(handle, senderName, message, isSecret) {
        const clean = handle.toLowerCase();
        const id = `dua_${crypto.randomUUID()}`;
        const cleanSender = String(senderName || 'A Loved One').trim().slice(0, 48) || 'A Loved One';
        const cleanMsg =
          String(message || 'May Allah bless your tree and accept your deeds.').trim().slice(0, 180) ||
          'May Allah bless your tree and accept your deeds.';
        await pool.query(
          `INSERT INTO deedtree_duas (id, target_handle, sender_name, message, is_secret)
           VALUES ($1, $2, $3, $4, $5)`,
          [id, clean, cleanSender, cleanMsg, Boolean(isSecret)]
        );
        const countRes = await pool.query(
          'SELECT COUNT(*)::int AS cnt FROM deedtree_duas WHERE target_handle = $1',
          [clean]
        );
        const duasRes = await pool.query(
          `SELECT id, sender_name, message, is_secret, created_at
           FROM deedtree_duas
           WHERE target_handle = $1
           ORDER BY created_at DESC LIMIT 20`,
          [clean]
        );
        return {
          wateredCount: countRes.rows[0]?.cnt || 1,
          recentDuas: duasRes.rows.map(formatDua),
        };
      },

      async getDuasForHandle(handle) {
        const clean = handle.toLowerCase();
        const countRes = await pool.query(
          'SELECT COUNT(*)::int AS cnt FROM deedtree_duas WHERE target_handle = $1',
          [clean]
        );
        const duasRes = await pool.query(
          `SELECT id, sender_name, message, is_secret, created_at
           FROM deedtree_duas
           WHERE target_handle = $1
           ORDER BY created_at DESC LIMIT 12`,
          [clean]
        );
        return {
          wateredCount: countRes.rows[0]?.cnt || 0,
          recentDuas: duasRes.rows.map(formatDua),
        };
      },

      async syncCircleMember(user, rawCode, circleName, stateObj) {
        const code = normalizeCircleCode(rawCode);
        const name = String(circleName || `Circle ${code}`).trim().slice(0, 64);
        await pool.query(
          `INSERT INTO deedtree_circles (code, name)
           VALUES ($1, $2)
           ON CONFLICT (code) DO NOTHING`,
          [code, name]
        );
        const snap = extractMemberSnapshot(user, stateObj);
        await pool.query(
          `INSERT INTO deedtree_circle_members
            (circle_code, user_id, handle, keeper_name, dedication, species, stage, streak_days, deed_count, logged_today, latest_deed_text, latest_deed_secret, niyyah, location, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
           ON CONFLICT (circle_code, user_id) DO UPDATE SET
            keeper_name = EXCLUDED.keeper_name,
            dedication = EXCLUDED.dedication,
            species = EXCLUDED.species,
            stage = EXCLUDED.stage,
            streak_days = EXCLUDED.streak_days,
            deed_count = EXCLUDED.deed_count,
            logged_today = EXCLUDED.logged_today,
            latest_deed_text = EXCLUDED.latest_deed_text,
            latest_deed_secret = EXCLUDED.latest_deed_secret,
            niyyah = EXCLUDED.niyyah,
            location = EXCLUDED.location,
            updated_at = NOW()`,
          [
            code,
            snap.userId,
            snap.handle,
            snap.keeperName,
            snap.dedication,
            snap.species,
            snap.stage,
            snap.streakDays,
            snap.deedCount,
            snap.loggedToday,
            snap.latestDeedText,
            snap.latestDeedSecret,
            snap.niyyah,
            snap.location,
          ]
        );
        return this.getCircle(code);
      },

      async getCircle(rawCode) {
        const code = normalizeCircleCode(rawCode);
        const cRes = await pool.query(
          'SELECT * FROM deedtree_circles WHERE code = $1',
          [code]
        );
        const mRes = await pool.query(
          'SELECT * FROM deedtree_circle_members WHERE circle_code = $1 ORDER BY updated_at DESC LIMIT 24',
          [code]
        );
        const circle = cRes.rows[0]
          ? {
              code: cRes.rows[0].code,
              name: cRes.rows[0].name,
              goalTarget: cRes.rows[0].goal_target || 150,
              goalTitle:
                cRes.rows[0].goal_title ||
                'Collective Orchard Goal · Fund Clean Water Together',
            }
          : {
              code,
              name: code === 'TREE-786' ? 'Barakah Orchard Circle' : `Circle ${code}`,
              goalTarget: 150,
              goalTitle: 'Collective Orchard Goal · Fund Clean Water Together',
            };
        return {
          circle,
          members: mRes.rows.map(formatCircleMember),
        };
      },

      async waterCircleMember(rawCode, targetUserId) {
        const code = normalizeCircleCode(rawCode);
        await pool.query(
          `UPDATE deedtree_circle_members
           SET watered_by_friends = watered_by_friends + 1, updated_at = NOW()
           WHERE circle_code = $1 AND user_id = $2`,
          [code, targetUserId]
        );
        return this.getCircle(code);
      },
    };
  }

  // Built-in Node SQLite (Node 22+)
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const dbPath = path.join(DATA_DIR, 'deedtree.sqlite');
    const sqlite = new DatabaseSync(dbPath);

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS deedtree_users (
        id TEXT PRIMARY KEY,
        identifier TEXT UNIQUE NOT NULL,
        handle TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        is_guest INTEGER NOT NULL DEFAULT 0,
        session_token TEXT UNIQUE NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS deedtree_sanctuaries (
        user_id TEXT PRIMARY KEY,
        state_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES deedtree_users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS deedtree_duas (
        id TEXT PRIMARY KEY,
        target_handle TEXT NOT NULL,
        sender_name TEXT NOT NULL,
        message TEXT NOT NULL,
        is_secret INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS deedtree_circles (
        code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        goal_target INTEGER NOT NULL DEFAULT 150,
        goal_title TEXT NOT NULL DEFAULT 'Collective Orchard Goal · Fund Clean Water Together',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS deedtree_circle_members (
        circle_code TEXT NOT NULL,
        user_id TEXT NOT NULL,
        handle TEXT NOT NULL,
        keeper_name TEXT NOT NULL,
        dedication TEXT NOT NULL DEFAULT '',
        species TEXT NOT NULL DEFAULT 'olive',
        stage INTEGER NOT NULL DEFAULT 1,
        streak_days INTEGER NOT NULL DEFAULT 1,
        deed_count INTEGER NOT NULL DEFAULT 0,
        logged_today INTEGER NOT NULL DEFAULT 0,
        latest_deed_text TEXT NOT NULL DEFAULT '',
        latest_deed_secret INTEGER NOT NULL DEFAULT 0,
        niyyah TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL DEFAULT 'Shared Grove',
        watered_by_friends INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (circle_code, user_id)
      );
    `);

    return {
      driver: 'sqlite',
      async loginOrCreate(identifier, displayName) {
        const cleanId = identifier.trim().toLowerCase();
        const existing = sqlite
          .prepare('SELECT * FROM deedtree_users WHERE identifier = ?')
          .get(cleanId);

        if (existing) {
          const sanc = sqlite
            .prepare('SELECT state_json FROM deedtree_sanctuaries WHERE user_id = ?')
            .get(existing.id);
          return {
            user: formatUser(existing),
            state: sanc ? JSON.parse(sanc.state_json) : null,
            isNew: false,
          };
        }

        const id = `usr_${crypto.randomUUID()}`;
        const token = generateToken();
        let handle = normalizeHandle(cleanId);
        const clash = sqlite
          .prepare('SELECT id FROM deedtree_users WHERE handle = ?')
          .get(handle);
        if (clash) {
          handle = `${handle}-${crypto.randomBytes(2).toString('hex')}`;
        }

        const niceName =
          displayName?.trim() ||
          handle.charAt(0).toUpperCase() + handle.slice(1);
        const now = new Date().toISOString();

        sqlite
          .prepare(
            `INSERT INTO deedtree_users (id, identifier, handle, display_name, is_guest, session_token, created_at, updated_at)
             VALUES (?, ?, ?, ?, 0, ?, ?, ?)`
          )
          .run(id, cleanId, handle, niceName, token, now, now);

        const inserted = sqlite
          .prepare('SELECT * FROM deedtree_users WHERE id = ?')
          .get(id);

        return {
          user: formatUser(inserted),
          state: null,
          isNew: true,
        };
      },

      async createGuest() {
        const suffix = crypto.randomBytes(3).toString('hex');
        const id = `gst_${crypto.randomUUID()}`;
        const handle = `guest-${suffix}`;
        const identifier = `${handle}@guest.deedtree`;
        const token = generateToken();
        const now = new Date().toISOString();

        sqlite
          .prepare(
            `INSERT INTO deedtree_users (id, identifier, handle, display_name, is_guest, session_token, created_at, updated_at)
             VALUES (?, ?, ?, ?, 1, ?, ?, ?)`
          )
          .run(id, identifier, handle, 'Guest Traveler', token, now, now);

        const inserted = sqlite
          .prepare('SELECT * FROM deedtree_users WHERE id = ?')
          .get(id);
        return { user: formatUser(inserted), state: null };
      },

      async getUserByToken(token) {
        const row = sqlite
          .prepare('SELECT * FROM deedtree_users WHERE session_token = ?')
          .get(token);
        return row ? formatUser(row) : null;
      },

      async getSanctuary(userId) {
        const row = sqlite
          .prepare('SELECT state_json FROM deedtree_sanctuaries WHERE user_id = ?')
          .get(userId);
        return row ? JSON.parse(row.state_json) : null;
      },

      async saveSanctuary(user, stateObj) {
        const now = new Date().toISOString();
        sqlite
          .prepare(
            `INSERT INTO deedtree_sanctuaries (user_id, state_json, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(user_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`
          )
          .run(user.id, JSON.stringify(stateObj), now);

        if (stateObj?.circle?.inviteCode) {
          await this.syncCircleMember(
            user,
            stateObj.circle.inviteCode,
            stateObj.circle.name,
            stateObj
          );
        }
      },

      async getPublicSeed(handle) {
        const clean = handle.toLowerCase();
        const row = sqlite
          .prepare(
            `SELECT u.handle, u.display_name, s.state_json
             FROM deedtree_users u
             LEFT JOIN deedtree_sanctuaries s ON s.user_id = u.id
             WHERE u.handle = ?`
          )
          .get(clean);
        const countRow = sqlite
          .prepare('SELECT COUNT(*) AS cnt FROM deedtree_duas WHERE target_handle = ?')
          .get(clean);
        const duaRows = sqlite
          .prepare(
            `SELECT id, sender_name, message, is_secret, created_at
             FROM deedtree_duas
             WHERE target_handle = ?
             ORDER BY created_at DESC LIMIT 20`
          )
          .all(clean);
        if (!row) return null;
        return buildPublicSeedSummary(
          {
            ...row,
            state_json: row.state_json ? JSON.parse(row.state_json) : null,
          },
          Number(countRow?.cnt || 0),
          duaRows.map(formatDua)
        );
      },

      async addPublicDua(handle, senderName, message, isSecret) {
        const clean = handle.toLowerCase();
        const id = `dua_${crypto.randomUUID()}`;
        const now = new Date().toISOString();
        const cleanSender = String(senderName || 'A Loved One').trim().slice(0, 48) || 'A Loved One';
        const cleanMsg =
          String(message || 'May Allah bless your tree and accept your deeds.').trim().slice(0, 180) ||
          'May Allah bless your tree and accept your deeds.';

        sqlite
          .prepare(
            `INSERT INTO deedtree_duas (id, target_handle, sender_name, message, is_secret, created_at)
             VALUES (?, ?, ?, ?, ?, ?)`
          )
          .run(id, clean, cleanSender, cleanMsg, isSecret ? 1 : 0, now);

        return this.getDuasForHandle(clean);
      },

      async getDuasForHandle(handle) {
        const clean = handle.toLowerCase();
        const countRow = sqlite
          .prepare('SELECT COUNT(*) AS cnt FROM deedtree_duas WHERE target_handle = ?')
          .get(clean);
        const duaRows = sqlite
          .prepare(
            `SELECT id, sender_name, message, is_secret, created_at
             FROM deedtree_duas
             WHERE target_handle = ?
             ORDER BY created_at DESC LIMIT 12`
          )
          .all(clean);
        return {
          wateredCount: Number(countRow?.cnt || 0),
          recentDuas: duaRows.map(formatDua),
        };
      },

      async syncCircleMember(user, rawCode, circleName, stateObj) {
        const code = normalizeCircleCode(rawCode);
        const name = String(circleName || `Circle ${code}`).trim().slice(0, 64);
        const now = new Date().toISOString();

        sqlite
          .prepare(
            `INSERT OR IGNORE INTO deedtree_circles (code, name, goal_target, goal_title, created_at)
             VALUES (?, ?, 150, 'Collective Orchard Goal · Fund Clean Water Together', ?)`
          )
          .run(code, name, now);

        const snap = extractMemberSnapshot(user, stateObj);
        sqlite
          .prepare(
            `INSERT INTO deedtree_circle_members
              (circle_code, user_id, handle, keeper_name, dedication, species, stage, streak_days, deed_count, logged_today, latest_deed_text, latest_deed_secret, niyyah, location, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(circle_code, user_id) DO UPDATE SET
              keeper_name = excluded.keeper_name,
              dedication = excluded.dedication,
              species = excluded.species,
              stage = excluded.stage,
              streak_days = excluded.streak_days,
              deed_count = excluded.deed_count,
              logged_today = excluded.logged_today,
              latest_deed_text = excluded.latest_deed_text,
              latest_deed_secret = excluded.latest_deed_secret,
              niyyah = excluded.niyyah,
              location = excluded.location,
              updated_at = excluded.updated_at`
          )
          .run(
            code,
            snap.userId,
            snap.handle,
            snap.keeperName,
            snap.dedication,
            snap.species,
            snap.stage,
            snap.streakDays,
            snap.deedCount,
            snap.loggedToday ? 1 : 0,
            snap.latestDeedText,
            snap.latestDeedSecret ? 1 : 0,
            snap.niyyah,
            snap.location,
            now
          );

        return this.getCircle(code);
      },

      async getCircle(rawCode) {
        const code = normalizeCircleCode(rawCode);
        const cRow = sqlite
          .prepare('SELECT * FROM deedtree_circles WHERE code = ?')
          .get(code);
        const mRows = sqlite
          .prepare(
            'SELECT * FROM deedtree_circle_members WHERE circle_code = ? ORDER BY updated_at DESC LIMIT 24'
          )
          .all(code);
        const circle = cRow
          ? {
              code: cRow.code,
              name: cRow.name,
              goalTarget: Number(cRow.goal_target || 150),
              goalTitle:
                cRow.goal_title ||
                'Collective Orchard Goal · Fund Clean Water Together',
            }
          : {
              code,
              name: code === 'TREE-786' ? 'Barakah Orchard Circle' : `Circle ${code}`,
              goalTarget: 150,
              goalTitle: 'Collective Orchard Goal · Fund Clean Water Together',
            };
        return {
          circle,
          members: mRows.map(formatCircleMember),
        };
      },

      async waterCircleMember(rawCode, targetUserId) {
        const code = normalizeCircleCode(rawCode);
        const now = new Date().toISOString();
        sqlite
          .prepare(
            `UPDATE deedtree_circle_members
             SET watered_by_friends = watered_by_friends + 1, updated_at = ?
             WHERE circle_code = ? AND user_id = ?`
          )
          .run(now, code, targetUserId);
        return this.getCircle(code);
      },
    };
  } catch {
    // Fallback atomic JSON store for older Node runtimes
    const filePath = path.join(DATA_DIR, 'deedtree.db.json');
    const loadStore = () => {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return {
          users: parsed.users || [],
          sanctuaries: parsed.sanctuaries || {},
          duas: parsed.duas || [],
          circles: parsed.circles || {},
        };
      } catch {
        return { users: [], sanctuaries: {}, duas: [], circles: {} };
      }
    };
    const writeStore = (data) => {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    };

    return {
      driver: 'file',
      async loginOrCreate(identifier, displayName) {
        const store = loadStore();
        const cleanId = identifier.trim().toLowerCase();
        const existing = store.users.find((u) => u.identifier === cleanId);
        if (existing) {
          return {
            user: formatUser(existing),
            state: store.sanctuaries[existing.id] ?? null,
            isNew: false,
          };
        }
        const id = `usr_${crypto.randomUUID()}`;
        const token = generateToken();
        const handle = normalizeHandle(cleanId);
        const niceName =
          displayName?.trim() ||
          handle.charAt(0).toUpperCase() + handle.slice(1);
        const row = {
          id,
          identifier: cleanId,
          handle,
          display_name: niceName,
          is_guest: false,
          session_token: token,
        };
        store.users.push(row);
        writeStore(store);
        return { user: formatUser(row), state: null, isNew: true };
      },
      async createGuest() {
        const store = loadStore();
        const suffix = crypto.randomBytes(3).toString('hex');
        const id = `gst_${crypto.randomUUID()}`;
        const handle = `guest-${suffix}`;
        const row = {
          id,
          identifier: `${handle}@guest.deedtree`,
          handle,
          display_name: 'Guest Traveler',
          is_guest: true,
          session_token: generateToken(),
        };
        store.users.push(row);
        writeStore(store);
        return { user: formatUser(row), state: null };
      },
      async getUserByToken(token) {
        const store = loadStore();
        const row = store.users.find((u) => u.session_token === token);
        return row ? formatUser(row) : null;
      },
      async getSanctuary(userId) {
        const store = loadStore();
        return store.sanctuaries[userId] ?? null;
      },
      async saveSanctuary(user, stateObj) {
        const store = loadStore();
        store.sanctuaries[user.id] = stateObj;
        writeStore(store);
        if (stateObj?.circle?.inviteCode) {
          await this.syncCircleMember(
            user,
            stateObj.circle.inviteCode,
            stateObj.circle.name,
            stateObj
          );
        }
      },
      async getPublicSeed(handle) {
        const store = loadStore();
        const clean = handle.toLowerCase();
        const u = store.users.find((x) => x.handle === clean);
        if (!u) return null;
        const matchingDuas = store.duas.filter((d) => d.target_handle === clean);
        return buildPublicSeedSummary(
          {
            handle: u.handle,
            display_name: u.display_name,
            state_json: store.sanctuaries[u.id] ?? null,
          },
          matchingDuas.length,
          matchingDuas.slice(0, 20).map(formatDua)
        );
      },
      async addPublicDua(handle, senderName, message, isSecret) {
        const store = loadStore();
        const clean = handle.toLowerCase();
        store.duas.unshift({
          id: `dua_${crypto.randomUUID()}`,
          target_handle: clean,
          sender_name: String(senderName || 'A Loved One').trim().slice(0, 48),
          message: String(message || 'May Allah bless your tree.').trim().slice(0, 180),
          is_secret: Boolean(isSecret),
          created_at: new Date().toISOString(),
        });
        writeStore(store);
        return this.getDuasForHandle(clean);
      },
      async getDuasForHandle(handle) {
        const store = loadStore();
        const clean = handle.toLowerCase();
        const matchingDuas = store.duas.filter((d) => d.target_handle === clean);
        return {
          wateredCount: matchingDuas.length,
          recentDuas: matchingDuas.slice(0, 12).map(formatDua),
        };
      },
      async syncCircleMember(user, rawCode, circleName, stateObj) {
        const store = loadStore();
        const code = normalizeCircleCode(rawCode);
        if (!store.circles[code]) {
          store.circles[code] = {
            code,
            name: circleName || `Circle ${code}`,
            goalTarget: 150,
            goalTitle: 'Collective Orchard Goal · Fund Clean Water Together',
            members: {},
          };
        }
        const snap = extractMemberSnapshot(user, stateObj);
        const existingWatered = store.circles[code].members[user.id]?.watered_by_friends || 0;
        store.circles[code].members[user.id] = {
          circle_code: code,
          user_id: snap.userId,
          handle: snap.handle,
          keeper_name: snap.keeperName,
          dedication: snap.dedication,
          species: snap.species,
          stage: snap.stage,
          streak_days: snap.streakDays,
          deed_count: snap.deedCount,
          logged_today: snap.loggedToday,
          latest_deed_text: snap.latestDeedText,
          latest_deed_secret: snap.latestDeedSecret,
          niyyah: snap.niyyah,
          location: snap.location,
          watered_by_friends: existingWatered,
        };
        writeStore(store);
        return this.getCircle(code);
      },
      async getCircle(rawCode) {
        const store = loadStore();
        const code = normalizeCircleCode(rawCode);
        const c = store.circles[code];
        return {
          circle: c
            ? {
                code: c.code,
                name: c.name,
                goalTarget: c.goalTarget || 150,
                goalTitle: c.goalTitle,
              }
            : {
                code,
                name: code === 'TREE-786' ? 'Barakah Orchard Circle' : `Circle ${code}`,
                goalTarget: 150,
                goalTitle: 'Collective Orchard Goal · Fund Clean Water Together',
              },
          members: c ? Object.values(c.members).map(formatCircleMember) : [],
        };
      },
      async waterCircleMember(rawCode, targetUserId) {
        const store = loadStore();
        const code = normalizeCircleCode(rawCode);
        if (store.circles[code]?.members?.[targetUserId]) {
          store.circles[code].members[targetUserId].watered_by_friends += 1;
          writeStore(store);
        }
        return this.getCircle(code);
      },
    };
  }
}

function formatUser(row) {
  return {
    id: row.id,
    identifier: row.identifier,
    handle: row.handle,
    displayName: row.display_name,
    isGuest: Boolean(row.is_guest),
    sessionToken: row.session_token,
  };
}

function formatDua(row) {
  const isSecret = Boolean(row.is_secret);
  return {
    id: row.id,
    senderName: isSecret ? 'A Loved One (Secret Dua)' : row.sender_name,
    message: isSecret ? 'Sent rain & a quiet Dua in the unseen ✨' : row.message,
    isSecret,
    createdAt: row.created_at,
  };
}

function formatCircleMember(row) {
  return {
    id: `live-${row.user_id}`,
    userId: row.user_id,
    handle: row.handle,
    name: row.keeper_name,
    relation: 'Live Circle Member',
    dedication: row.dedication || undefined,
    species: row.species || 'olive',
    stage: Number(row.stage || 1),
    streakDays: Number(row.streak_days || 1),
    loggedToday: Boolean(row.logged_today),
    latestDeedText: row.latest_deed_text || 'Tending their living sanctuary',
    latestDeedSecret: Boolean(row.latest_deed_secret),
    niyyah: row.niyyah || 'Growing steadiness, generosity, and mercy together.',
    deedCount: Number(row.deed_count || 0),
    wateredByFriends: Number(row.watered_by_friends || 0),
    location: row.location || 'Shared Grove',
    isLiveMember: true,
  };
}

function buildPublicSeedSummary(row, wateredCount = 0, recentDuas = []) {
  const s = row.state_json || {};
  const deeds = Array.isArray(s.deeds) ? s.deeds : [];
  const totalPoints = deeds.reduce((sum, d) => sum + (d.growthPoints || 0), 0);
  return {
    handle: row.handle,
    keeperName: s.keeperName || row.display_name,
    dedication: s.dedication || '',
    species: s.species || 'olive',
    stage: computeStageFromPoints(totalPoints),
    istiqamahDays: s.istiqamahDays || 1,
    totalDeeds: deeds.length,
    totalPoints,
    dailyNiyyah: s.dailyNiyyah || 'To plant one sincere act of mercy each day.',
    wateredCount,
    recentDuas,
  };
}
