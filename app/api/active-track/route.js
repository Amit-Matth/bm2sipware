import { NextResponse } from 'next/server';
import { col } from '@/lib/db';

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

    return NextResponse.json({ ok: true, activeCount, peakCount, sessions });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const sessionsCol = await col('activeSessions');
    const now = Date.now();
    const threshold = now - 90000;
    await sessionsCol.deleteMany({ lastActive: { $lt: threshold } });
    const sessions = await sessionsCol.find({}, { projection: { _id: 0, sessionId: 0 } }).toArray();
    return NextResponse.json({ ok: true, sessions });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
