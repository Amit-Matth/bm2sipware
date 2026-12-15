import { NextResponse } from 'next/server';
import { col } from '@/lib/db';

export async function POST(req) {
  try {
    const { sessionId } = await req.json();
    if (!sessionId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const sessionsCol = await col('activeSessions');
    const now = Date.now();

    // Upsert session with current timestamp
    await sessionsCol.updateOne(
      { sessionId },
      { $set: { lastActive: now } },
      { upsert: true }
    );

    // Clean up sessions older than 45 seconds
    const threshold = now - 45000;
    await sessionsCol.deleteMany({ lastActive: { $lt: threshold } });

    // Count remaining active sessions
    const activeCount = await sessionsCol.countDocuments();

    // Update globalConfigs active_count
    const globalCol = await col('globalConfigs');
    const existing = await globalCol.findOne({});
    if (existing) {
      await globalCol.updateOne({ _id: existing._id }, { $set: { active_count: activeCount } });
    } else {
      await globalCol.insertOne({ active_count: activeCount });
    }

    return NextResponse.json({ ok: true, activeCount });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
