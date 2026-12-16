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

    // Clean up sessions older than 3 minutes (180 seconds) for robust inactivity handling
    const threshold = now - 180000;
    await sessionsCol.deleteMany({ lastActive: { $lt: threshold } });

    // Count remaining active sessions
    const activeCount = await sessionsCol.countDocuments();

    // Update globalConfigs active_count and peak_active_count (history tracking)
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

    return NextResponse.json({ ok: true, activeCount, peakCount });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
