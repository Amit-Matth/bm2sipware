import { col } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const c = await col('globalConfigs');
  const doc = await c.findOne({}, { projection: { sale_title: 1, shareTag: 1 } });
  return NextResponse.json(doc || { sale_title: '', shareTag: '' });
}
