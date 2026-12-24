import { NextResponse } from 'next/server';
import { col } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function logMetricsSample(activeCount, now) {
  try {
    const logsCol = await col('activeUserLogs');
    // Fetch the most recent log sample point
    const lastSample = await logsCol.findOne({}, { sort: { t: -1 } });
    // Throttle logging to max 1 sample per 30 seconds unless user count changes
    if (!lastSample || now - lastSample.t >= 30000 || lastSample.v !== activeCount) {
      await logsCol.insertOne({ t: now, v: activeCount });
    }
  } catch (err) {
    console.error('Error logging active user metrics sample to MongoDB:', err);
  }
}

export async function POST(req) {
  try {
    const { sessionId, path, name, email } = await req.json();
    if (!sessionId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const sessionsCol = await col('activeSessions');
    const now = Date.now();

    const updateData = { lastActive: now };
    if (path) updateData.path = path;
    if (email) updateData.email = email;
    if (name) updateData.name = name;

    await sessionsCol.updateOne(
      { sessionId },
      { $set: updateData },
      { upsert: true }
    );

    const threshold = now - 90000; // 90 seconds strict real-time window
    await sessionsCol.deleteMany({ lastActive: { $lt: threshold } });

    const activeCount = await sessionsCol.countDocuments();
    const sessions = await sessionsCol.find({}, { projection: { _id: 0, sessionId: 0 } }).toArray();

    const globalCol = await col('globalConfigs');
    const existing = await globalCol.findOne({});
    let peakCount = Number(existing?.peak_active_count) || 0;
    if (activeCount > peakCount) {
      peakCount = activeCount;
    }

    if (existing) {
      await globalCol.updateOne({ _id: existing._id }, { $set: { active_count: activeCount, peak_active_count: peakCount } });
    } else {
      await globalCol.insertOne({ active_count: activeCount, peak_active_count: peakCount });
    }

    // Persist history sample point into MongoDB
    await logMetricsSample(activeCount, now);

    // Log unique daily visitor session (deduplicated by date + sessionId)
    const dateKey = new Date(now).toISOString().split('T')[0];
    const dailyCol = await col('dailyUniqueVisitors');
    await dailyCol.updateOne(
      { date: dateKey, sessionId },
      { $set: { lastActive: now, email: email || '', name: name || '' } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, activeCount, peakCount, sessions });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const sessionsCol = await col('activeSessions');
    const now = Date.now();
    const threshold = now - 90000;
    await sessionsCol.deleteMany({ lastActive: { $lt: threshold } });
    const sessions = await sessionsCol.find({}, { projection: { _id: 0, sessionId: 0 } }).toArray();

    const globalCol = await col('globalConfigs');
    const cfg = await globalCol.findOne({});
    const peakCount = Number(cfg?.peak_active_count) || sessions.length;

    // Fetch metric sample points from MongoDB for historical graphing (default: 365 days / 1 year)
    const url = new URL(req.url);
    const days = Number(url.searchParams.get('days') || 365);
    const since = now - days * 24 * 60 * 60 * 1000;

    const logsCol = await col('activeUserLogs');
    const historyLogs = await logsCol
      .find({ t: { $gte: since } }, { projection: { _id: 0, t: 1, v: 1 } })
      .sort({ t: 1 })
      .toArray();

    // Fetch unique daily visitor counts
    const dailyCol = await col('dailyUniqueVisitors');
    const dailyVisitsRaw = await dailyCol.aggregate([
      { $group: { _id: '$date', uniqueCount: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]).toArray();

    const dailyVisits = {};
    for (const d of dailyVisitsRaw) {
      if (d._id) dailyVisits[d._id] = d.uniqueCount;
    }

    return NextResponse.json({ ok: true, activeCount: sessions.length, peakCount, sessions, history: historyLogs, dailyVisits });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
