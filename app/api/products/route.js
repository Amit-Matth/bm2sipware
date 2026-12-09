import {list} from '@/lib/db';
import {NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(){return NextResponse.json(await list('products',{active: {$ne: false}}))}
