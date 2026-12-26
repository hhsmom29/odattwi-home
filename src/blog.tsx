// 블로그: 목록, 읽기, 글쓰기 화면
import {useEffect, useRef, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Selector} from '@astryxdesign/core/Selector';
import {AlertDialog} from '@astryxdesign/core/AlertDialog';
import {Banner} from '@astryxdesign/core/Banner';
import {Divider} from '@astryxdesign/core/Divider';
import {day, key, src, type Block, type Blog, type Entry} from './store';
import {Band, PostCard, Rule, Title} from './parts';
import {BLOG, POSTS, type Category, type Post} from './posts';

const media = {width: '100%', height: 'auto', display: 'block'} as const;
const Media = ({b}: {b: Block}) => (b.type === 'video' ? <video src={src(b.id)} controls playsInline preload="metadata" style={media} /> : <img src={src(b.id)} alt="" style={media} />);

export const BlogList = ({blog, mine}: {blog: Blog; mine: Post[]}) => (
  <>
    <Band>
      <HStack gap={4} wrap="wrap" hAlign="between" vAlign="center">
        <VStack gap={2}><Title>블로그</Title><Text color="secondary">밥상, 알뜰한 살림, 하루 끝에 쓴 글을 모았습니다.</Text></VStack>
        {blog.canWrite && <Button label="글쓰기" variant="primary" size="lg" href="#blog-write" />}
      </HStack>
      {mine.length ? (
        <Grid columns={{minWidth: 148, max: 3}} columnGap={5} rowGap={8}>{mine.map(p => <PostCard key={p.title + p.href} p={p} />)}</Grid>
      ) : blog.status === 'loading' ? <Text color="secondary">글을 불러오고 있어요.</Text>
        : blog.status === 'slow' ? <Text color="secondary">연결이 늦어지고 있어요. 잠시만 기다려 주세요.</Text>
        : blog.status === 'off' ? <Text color="secondary">지금은 이곳에 쓴 글을 불러올 수 없어요. 로그인한 뒤 다시 열어 보거나, 아래 네이버 블로그 글을 읽어 주세요.</Text>
        : (
          <VStack gap={3} padding={8} style={{background: 'var(--site-stone)'}}>
            <Heading level={3}>아직 이곳에 쓴 글이 없어요</Heading>
            <Text>{blog.canWrite ? '글쓰기를 눌러 첫 글을 남겨 보세요. 두세 문장이면 충분합니다.' : '첫 글을 준비하고 있습니다.'}</Text>
          </VStack>
        )}
    </Band>
    <Band bg="var(--site-stone)">
      <HStack gap={4} wrap="wrap" hAlign="between" vAlign="center"><Title>네이버 블로그에 쓴 글</Title><Button label="네이버 블로그 가기" href={BLOG} target="_blank" /></HStack>
      <Grid columns={{minWidth: 148, max: 3}} columnGap={5} rowGap={8}>{POSTS.map(p => <PostCard key={p.title} p={p} />)}</Grid>
    </Band>
  </>
);

export const PostPage = ({blog, id}: {blog: Blog; id: string}) => {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const e = blog.entries.find(x => x.id === id);
  if (!e) return <Band><Text color="secondary">{blog.status === 'loading' ? '글을 불러오고 있어요.' : '글을 찾을 수 없어요. 지워졌거나 아직 불러오지 못했습니다.'}</Text><HStack><Button label="블로그로 가기" href="#blog" /></HStack></Band>;
  return (
    <Band>
      <VStack as="article" gap={6} width="100%" maxWidth={720} style={{marginInline: 'auto'}}>
        <Link href="#blog">블로그 목록</Link>
        <VStack gap={3}>
          <Text color="accent" weight="medium">{e.category}</Text>
          <Heading level={1} textWrap="pretty" style={{fontSize: 'var(--site-title)', lineHeight: 1.45}}>{e.title}</Heading>
          <Text type="supporting" color="secondary">{day(e.createdAt)}</Text>
          <Rule />
        </VStack>
        {e.blocks.map(b => b.type === 'text'
          ? <Text key={b.k} type="large" weight="normal" as="p" display="block" style={{whiteSpace: 'pre-wrap', lineHeight: 1.95}}>{b.text}</Text>
          : <Media key={b.k} b={b} />)}
        <Divider />
        {err && <Banner status="error" title="글을 지우지 못했어요. 잠시 뒤 다시 눌러 주세요." />}
        <HStack gap={3} wrap="wrap" hAlign="between">
          <Button label="목록으로" href="#blog" />
          {blog.canWrite && <HStack gap={3}><Button label="수정" href={`#blog-edit-${e.id}`} /><Button label="삭제" variant="ghost" onClick={() => setAsk(true)} /></HStack>}
        </HStack>
      </VStack>
      <AlertDialog isOpen={ask} onOpenChange={setAsk} title="이 글을 지울까요?" description="글과 사진이 함께 지워지고 되돌릴 수 없습니다." actionLabel="지우기" cancelLabel="그만두기" isActionLoading={busy}
        onAction={async () => { setBusy(true); setErr(false); try { await blog.remove(e); location.hash = '#blog'; } catch { setErr(true); } setAsk(false); setBusy(false); }} />
    </Band>
  );
};

type Draft = {title: string; category: Category; blocks: Block[]};
const blank = (): Draft => ({title: '', category: '짧은 글', blocks: [{k: key(), type: 'text', text: ''}]});
const load = (k: string): Draft | null => { try { const d = JSON.parse(localStorage.getItem(k) ?? 'null') as Draft | null; return d && Array.isArray(d.blocks) ? d : null; } catch { return null; } };
const keep = (k: string, d: Draft | null) => { try { if (d) localStorage.setItem(k, JSON.stringify(d)); else localStorage.removeItem(k); } catch { /* 보관이 안 되는 브라우저 */ } };

export const Editor = ({blog, entry}: {blog: Blog; entry?: Entry}) => {
  const slot = `odattwi-draft-${entry?.id ?? 'new'}`;
  const [start] = useState(() => load(slot));
  const [d, setD] = useState<Draft>(() => start ?? (entry ? {title: entry.title, category: entry.category, blocks: entry.blocks.map(b => ({...b}))} : blank()));
  const [busy, setBusy] = useState<'' | 'save' | 'file'>('');
  const [msg, setMsg] = useState('');
  const dirty = useRef(!!start);
  const done = useRef(false);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { if (dirty.current && !done.current) keep(slot, d); }, [d, slot]);
  const edit = (f: (d: Draft) => Draft) => { dirty.current = true; setD(f); };
  const blocks = (f: (b: Block[]) => Block[]) => edit(x => ({...x, blocks: f(x.blocks)}));
  const move = (i: number, by: number) => blocks(b => { const n = [...b]; [n[i], n[i + by]] = [n[i + by], n[i]]; return n; });

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy('file'); setMsg('');
    for (const f of Array.from(files)) {
      if (f.size > 32 * 1024 * 1024 && f.type.startsWith('video/')) { setMsg(`"${f.name}"은 너무 커요. 동영상은 32MB까지 올릴 수 있으니 짧게 잘라 주세요.`); continue; }
      try { const b = await blog.upload(f); blocks(x => [...x, b, {k: key(), type: 'text', text: ''}]); }
      catch (e) { setMsg((e as Error).message === 'photo' ? `"${f.name}"을 열 수 없어요. JPG나 PNG 사진으로 바꿔서 올려 주세요.` : `"${f.name}"을 올리지 못했어요. 잠시 뒤 다시 해 보세요.`); }
    }
    setBusy(''); if (file.current) file.current.value = '';
  };
  const save = async () => {
    const body = d.blocks.filter(b => b.type !== 'text' || b.text?.trim());
    if (!d.title.trim()) return setMsg('제목을 적어 주세요.');
    if (!body.length) return setMsg('내용을 한 줄이라도 적거나 사진을 넣어 주세요.');
    setBusy('save'); setMsg('');
    const now = new Date().toISOString();
    const id = entry?.id ?? `p${Date.now().toString(36)}`;
    try {
      await blog.save({id, title: d.title.trim(), category: d.category, blocks: body, createdAt: entry?.createdAt ?? now, ...(entry ? {updatedAt: now} : {})});
      done.current = true; keep(slot, null); location.hash = `#post-${id}`;
    } catch { setMsg('저장하지 못했어요. 쓰던 글은 이 브라우저에 남아 있으니 잠시 뒤 다시 눌러 주세요.'); setBusy(''); }
  };

  return (
    <Band>
      <VStack gap={6} width="100%" maxWidth={720} style={{marginInline: 'auto'}}>
        <Title>{entry ? '글 고치기' : '새 글 쓰기'}</Title>
        <TextInput id="post-title" label="제목" size="lg" width="100%" value={d.title} onChange={v => edit(x => ({...x, title: v}))} placeholder="예: 과자를 하루도 못 끊는 사람" />
        <Selector label="카테고리" options={['알뜰 생활', '소소한 한 끼', '짧은 글', '매일 챌린지', '소설']} value={d.category} onChange={v => { if (v) edit(x => ({...x, category: v as Category})); }} />
        <VStack gap={5}>
          {d.blocks.map((b, i) => (
            <VStack key={b.k} gap={2}>
              {b.type === 'text'
                ? <TextArea id={`text-${b.k}`} label={i ? '이어지는 내용' : '내용'} rows={i ? 4 : 9} value={b.text ?? ''} onChange={v => blocks(x => x.map(y => (y.k === b.k ? {...y, text: v} : y)))} placeholder={i ? '' : '오늘 있었던 일을 두세 문장만 적어 보세요.'} />
                : <Media b={b} />}
              {d.blocks.length > 1 && (
                <HStack gap={1} hAlign="end">
                  <Button label="위로" size="sm" variant="ghost" isDisabled={!i} onClick={() => move(i, -1)} />
                  <Button label="아래로" size="sm" variant="ghost" isDisabled={i === d.blocks.length - 1} onClick={() => move(i, 1)} />
                  <Button label="빼기" size="sm" variant="ghost" onClick={() => blocks(x => x.filter(y => y.k !== b.k))} />
                </HStack>
              )}
            </VStack>
          ))}
        </VStack>
        <HStack gap={3} wrap="wrap">
          <Button label="사진·동영상 넣기" isLoading={busy === 'file'} onClick={() => file.current?.click()} />
          <Button label="글 칸 더하기" onClick={() => blocks(x => [...x, {k: key(), type: 'text', text: ''}])} />
          <input ref={file} id="post-files" type="file" accept="image/*,video/*" multiple hidden onChange={e => void add(e.target.files)} />
        </HStack>
        {msg && <Banner status="warning" title={msg} />}
        <Divider />
        <HStack gap={3} wrap="wrap" vAlign="center">
          <Button label={entry ? '고친 글 올리기' : '글 올리기'} variant="primary" size="lg" isLoading={busy === 'save'} isDisabled={busy === 'file'} onClick={() => void save()} />
          <Button label="취소" size="lg" href={entry ? `#post-${entry.id}` : '#blog'} />
          <Text type="supporting" color="secondary">쓰던 글은 이 브라우저에 자동으로 보관돼요.</Text>
        </HStack>
      </VStack>
    </Band>
  );
};
