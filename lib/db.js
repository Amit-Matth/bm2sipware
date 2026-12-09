import {MongoClient} from 'mongodb';
export {inr,SHIPPING,COD_FEE} from './format';
const g=globalThis;
export const getDb=async()=>{
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI not defined');
    if (!g._mongo) {
      g._mongo = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 }).connect();
    }
    return (await g._mongo).db(process.env.MONGODB_DB || 'sipware');
  } catch (e) {
    g._mongo = null;
    console.warn('MongoDB connection error:', e.message);
    return null;
  }
};

export const col=async n=>{
  const db = await getDb();
  if (!db) throw new Error('Database connection unavailable');
  return db.collection(n);
};
export const list=async(n,q={},sort={created_at:-1},limit=0)=>{
  const c = await col(n);
  const docs = await c.find(q).sort(sort).limit(limit).toArray();
  return docs.map(d => ({ ...d, _id: d._id?.toString?.() ?? d._id }));
};
export const one=async(n,q)=>{
  const c = await col(n);
  const d = await c.findOne(q);
  return d ? { ...d, _id: d._id?.toString?.() ?? d._id } : null;
};
export const now=()=>new Date().toISOString();
