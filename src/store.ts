// 홈페이지에서 쓴 글을 저장하고 불러오는 곳
import {useEffect, useState} from 'react';
import type {Category} from './posts';
import saved from './saved-posts.json';

// Claude 밖(Cloudflare 등)에서는 저장소 대신 saved-posts.json에 담긴 글을 보여 줍니다
const INSIDE = !!(window as unknown as {claude?: unknown}).claude;

export type Block = {k: string; type: 'text' | 'photo' | 'video'; text?: string; id?: string};
export type Entry = {id: string; title: string; category: Category; blocks: Block[]; createdAt: string; updatedAt?: string};

type Snap = {id: string; exists: boolean; data(): Record<string, unknown> | undefined};
type QSnap = {docs: Snap[]; metadata: {fromCache: boolean}};
type DB = {
  doc(p: string): {set(d: object): Promise<void>; delete(): Promise<void>};
  collection(p: string): {orderBy(f: string, d: 'desc'): {limit(n: number): {onSnapshot(n: (s: QSnap) => void, e: (e: {code: string}) => void): () => void}}};
};
type Assets = {upload(b: Blob): Promise<{id: string}>; delete(id: string): Promise<void>};
type User = {canEdit(): Promise<boolean | null>};
const use = <T,>(n: string): Promise<T | null> => {
  const c = (window as unknown as {claude?: {use?: (n: string) => Promise<unknown>}}).claude;
  return c?.use ? (c.use(n) as Promise<T | null>).catch(() => null) : Promise.resolve(null);
};

const CATS: string[] = ['알뜰 생활', '소소한 한 끼', '짧은 글', '매일 챌린지', '소설'];
const read = (s: Snap): Entry | null => {
  const d = s.data();
  if (!d || typeof d.title !== 'string' || !Array.isArray(d.blocks)) return null;
  return {id: s.id, title: d.title, category: (CATS.includes(String(d.category)) ? d.category : '짧은 글') as Category, blocks: d.blocks as Block[],
    createdAt: String(d.createdAt ?? ''), updatedAt: d.updatedAt ? String(d.updatedAt) : undefined};
};

export type Blog = {status: 'loading' | 'ready' | 'slow' | 'off'; entries: Entry[]; canWrite: boolean; save(e: Entry): Promise<void>; remove(e: Entry): Promise<void>; upload(f: File): Promise<Block>};

const need = async <T,>(n: string) => { const x = await use<T>(n); if (!x) throw new Error('off'); return x; };

export function useBlog(): Blog {
  const [status, setStatus] = useState<Blog['status']>(INSIDE ? 'loading' : 'ready');
  const [entries, setEntries] = useState<Entry[]>(INSIDE ? [] : (saved as Entry[]));
  const [canWrite, setCanWrite] = useState(false);
  useEffect(() => {
    if (!INSIDE) return;
    let stop = () => {}, dead = false;
    const timer = setTimeout(() => setStatus(s => (s === 'loading' ? 'slow' : s)), 10000);
    use<DB>('db').then(db => {
      if (dead) return;
      if (!db) { clearTimeout(timer); setStatus('off'); return; }
      stop = db.collection('posts').orderBy('createdAt', 'desc').limit(300).onSnapshot(s => {
        setEntries(s.docs.map(read).filter(e => e !== null));
        if (!s.metadata.fromCache) { clearTimeout(timer); setStatus('ready'); }
      }, () => { clearTimeout(timer); setStatus('off'); });
    });
    Promise.all([use<User>('user').then(u => u?.canEdit()), use<Assets>('assets')]).then(([edit, a]) => { if (!dead) setCanWrite(edit ?? !!a); }).catch(() => {});
    return () => { dead = true; clearTimeout(timer); stop(); };
  }, []);
  return {
    status, entries, canWrite,
    save: async ({id, ...d}) => {
      const db = await need<DB>('db');
      await db.doc(`posts/${id}`).set(JSON.parse(JSON.stringify(d)) as object);
    },
    remove: async e => {
      const db = await need<DB>('db');
      await db.doc(`posts/${e.id}`).delete();
      const a = await use<Assets>('assets');
      for (const b of e.blocks) if (b.id) await a?.delete(b.id).catch(() => {});
    },
    upload: async f => {
      const a = await need<Assets>('assets');
      const video = f.type.startsWith('video/');
      const {id} = await a.upload(video ? f : await shrink(f));
      return {k: key(), type: video ? 'video' : 'photo', id};
    },
  };
}

// 사진을 알맞은 크기로 줄입니다. 이 과정에서 촬영 위치 정보도 지워집니다.
async function shrink(f: File): Promise<Blob> {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(f); } catch { throw new Error('photo'); }
  const r = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('photo'))), 'image/jpeg', 0.86));
}

export const key = () => Math.random().toString(36).slice(2, 9);
export const src = (id?: string) => `/_blob/${encodeURIComponent(id ?? '')}`;
export const day = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? '' : `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getDate()).padStart(2, '0')}.`; };
export const firstText = (e: Entry) => e.blocks.find(b => b.type === 'text' && b.text?.trim())?.text?.trim() ?? '';
