import {useEffect, useMemo, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ToggleButton, ToggleButtonGroup} from '@astryxdesign/core/ToggleButton';
import {Divider} from '@astryxdesign/core/Divider';
import {Band, Green, PostCard, Rule, Title} from './parts';
import {BlogList, Editor, PostPage} from './blog';
import {day, firstText, src, useBlog} from './store';
import {BLOG, INSTA, CATEGORIES, POSTS, FEATURED, type Post} from './posts';

type Hot = {snapshot: (f: () => unknown) => void; ready?: (f: (d: {cat?: string; kw?: string; q?: string}) => void) => void};
const hot = (window as unknown as {claude?: {hot?: Hot}}).claude?.hot;

const NAV = [['블로그', '#blog'], ['글 모음', '#posts'], ['짧은 글', '#essay'], ['소개', '#about'], ['광고·협업', '#ads']];
const SAVE = [['7일', 7], ['30일', 30], ['100일', 100], ['365일', 365]] as const;

const here = () => location.hash.slice(1);

export default function App() {
  const blog = useBlog();
  const [hash, setHash] = useState(here);
  useEffect(() => { const f = () => setHash(here()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const inBlog = /^(blog|post-)/.test(hash);
  useEffect(() => { if (inBlog || !hash) scrollTo(0, 0); else document.getElementById(hash)?.scrollIntoView(); }, [hash, inBlog]);
  const [cat, setCat] = useState('전체');
  const [kw, setKw] = useState('전체');
  const [q, setQ] = useState('');
  useEffect(() => { hot?.ready?.(d => { if (d?.cat) setCat(d.cat); if (d?.kw) setKw(d.kw); if (d?.q) setQ(d.q); }); }, []);
  useEffect(() => { hot?.snapshot(() => ({cat, kw, q})); }, [cat, kw, q]);

  // 홈페이지에서 쓴 글을 네이버 글과 같은 카드 모양으로 바꿔 함께 보여 줍니다
  const mine = useMemo<Post[]>(() => blog.entries.map(e => {
    const pic = e.blocks.find(b => b.type === 'photo');
    return {category: e.category, keyword: e.category, title: e.title, cover: e.title, date: day(e.createdAt), excerpt: firstText(e), href: `#post-${e.id}`, photo: pic && src(pic.id)};
  }), [blog.entries]);
  const all = useMemo(() => [...mine, ...POSTS].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')), [mine]);
  const HAS_CHALLENGE = all.some(p => p.category === '매일 챌린지');
  const essay = blog.entries.find(e => e.category === '짧은 글');
  const inCat = useMemo(() => all.filter(p => cat === '전체' || p.category === cat), [all, cat]);
  const kws = useMemo(() => [...new Set(inCat.map(p => p.keyword))], [inCat]);
  const list = inCat.filter(p => (kw === '전체' || p.keyword === kw) && (p.title + (p.excerpt ?? '') + p.keyword + p.category).includes(q.trim()));

  const page = () => {
    if (hash.startsWith('post-')) return <PostPage key={hash} blog={blog} id={hash.slice(5)} />;
    const edit = hash.startsWith('blog-edit-') ? blog.entries.find(e => e.id === hash.slice(10)) : undefined;
    if (blog.canWrite && (hash === 'blog-write' || edit)) return <Editor key={hash} blog={blog} entry={edit} />;
    return <BlogList blog={blog} mine={mine} />;
  };

  return (
    <VStack style={{wordBreak: 'keep-all', overflowWrap: 'anywhere', overflowX: 'clip', color: 'var(--color-text-primary)'}}>
      <Green>
        <VStack as="header" style={{paddingInline: 'var(--site-gutter)'}}>
          <HStack gap={3} paddingBlock={5} vAlign="center" hAlign="between" wrap="wrap" width="100%" style={{maxWidth: 'var(--site-max)', marginInline: 'auto'}}>
            <Link href="#" color="primary"><Heading level={3} accessibilityLevel={2} display="inline">오다뛰</Heading></Link>
            <HStack as="nav" gap={5} vAlign="center" wrap="wrap" aria-label="주요 메뉴">
              {NAV.map(([t, h]) => <Link key={h} href={h} color="primary">{t}</Link>)}
            </HStack>
          </HStack>
        </VStack>
        {!inBlog && <VStack as="section" style={{paddingInline: 'var(--site-gutter)', paddingBlock: 'var(--spacing-8) var(--site-band)'}}>
          <Grid columns={{minWidth: 300, max: 2}} gap={10} align="center" width="100%" style={{maxWidth: 'var(--site-max)', marginInline: 'auto'}}>
            <VStack gap={6}>
              <Heading level={1} style={{fontSize: 'var(--site-hero-title)', lineHeight: 1.35}}>접시 위의 산문,<br />숟가락 위의 기록</Heading>
              <Rule />
              <Text type="large" weight="normal" as="p" display="block" textWrap="pretty" style={{lineHeight: 1.75}}>버티기도 버겁고 이후도 궁금한 직장인. 알뜰하게 써 보고 먹어 본 솔직 후기와 하루 끝의 짧은 글을 남깁니다.</Text>
              <HStack gap={3} wrap="wrap">
                <Button label="글 골라 읽기" variant="primary" size="lg" href="#posts" />
                <Button label="네이버 블로그 가기" size="lg" href={BLOG} target="_blank" />
              </HStack>
            </VStack>
            <ClickableCard label={FEATURED.title} href={FEATURED.url || BLOG} target="_blank" padding={0} variant="transparent">
              <VStack gap={4}>
                <AspectRatio ratio={4 / 3} fit="cover"><img src={FEATURED.photo} alt="데친 배추와 당근 볶음, 김장김치, 두부, 곤약밥을 차린 주말 밥상" style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AspectRatio>
                <VStack gap={1}>
                  <Text type="supporting" color="accent">추천 글 · {FEATURED.category}</Text>
                  <Heading level={3} accessibilityLevel={2} textWrap="pretty">{FEATURED.title}</Heading>
                </VStack>
              </VStack>
            </ClickableCard>
          </Grid>
        </VStack>}
      </Green>

      {inBlog ? <VStack as="main" style={{minHeight: '70vh'}}>{page()}</VStack> : <VStack as="main">
        <Band id="posts">
          <Title>글 모음</Title>
          <Grid columns={{minWidth: 140, max: HAS_CHALLENGE ? 6 : 5}} gap={3}>
            {CATEGORIES.filter(c => HAS_CHALLENGE || c.name !== '매일 챌린지').map(c => {
              const on = cat === c.name;
              return (
                <ClickableCard key={c.name} label={`${c.name} 글 보기`} padding={0} variant="transparent" aria-current={on ? 'true' : undefined}
                  onClick={() => { setCat(c.name); setKw('전체'); }}>
                  <VStack gap={1} paddingBlock={4} paddingInline={on ? 4 : 0} style={{background: on ? 'var(--site-stone)' : undefined, borderTop: `var(--spacing-0-5) solid ${on ? 'var(--site-ochre)' : 'var(--color-border)'}`}}>
                    <Heading level={3}>{c.name}</Heading>
                    <Text type="supporting" color="secondary">{c.note}</Text>
                  </VStack>
                </ClickableCard>
              );
            })}
          </Grid>
          <HStack gap={4} wrap="wrap" vAlign="center" hAlign="between">
            {/* 글이 30편을 넘으면 키워드 줄이 나타납니다 */}
            {all.length >= 30 && kws.length > 0 && (
              <ToggleButtonGroup label="키워드" value={kw} onChange={(v: string | null) => setKw(v ?? '전체')} style={{flexWrap: 'wrap'}}>
                {['전체', ...kws].map(k => <ToggleButton key={k} value={k} label={k} />)}
              </ToggleButtonGroup>
            )}
            <TextInput label="글 검색" isLabelHidden placeholder="글 검색" startIcon="search" value={q} onChange={setQ} hasClear width={240} id="post-search" />
          </HStack>
          {list.length ? (
            <VStack gap={4}>
              <Grid columns={{minWidth: 148, max: 3}} columnGap={5} rowGap={8}>{list.map(p => <PostCard key={p.title + (p.href ?? '')} p={p} />)}</Grid>
            </VStack>
          ) : (
            <VStack gap={2} paddingBlock={8}>
              <Heading level={3}>{inCat.length ? '찾는 글이 없어요' : '첫 글을 준비하고 있어요'}</Heading>
              <Text color="secondary">{cat === '소설' ? '짧은 글을 차곡차곡 쌓아, 언젠가 이 자리에 첫 회를 올리려고 합니다.' : inCat.length ? '다른 낱말로 찾거나 키워드를 전체로 바꿔 보세요.' : '글이 올라오면 이 자리에서 바로 읽을 수 있습니다.'}</Text>
            </VStack>
          )}
        </Band>

        {HAS_CHALLENGE && <Band id="challenge" bg="var(--site-stone)">
          <Grid columns={{minWidth: 300, max: 2}} gap={10} align="center">
            <VStack gap={4}>
              <Title>과자를 안 먹은 날엔 2천 원을 모읍니다</Title>
              <Text type="large" weight="normal" as="p" display="block">참기만 하면 억울하니까, 성공한 날마다 2천 원씩 저축하는 챌린지예요. 영어와 베트남어도 매일 조금씩 같이 합니다.</Text>
            </VStack>
            <VStack gap={4}>
              {SAVE.map(([d, n]) => (
                <VStack key={d} gap={1}>
                  <HStack hAlign="between" vAlign="end"><Text weight="medium">{d} 성공하면</Text><Text size="xl" weight="bold" hasTabularNumbers>{(n * 2000).toLocaleString('ko-KR')}원</Text></HStack>
                  <VStack style={{height: 'var(--spacing-2)', background: 'var(--color-background-surface)'}}><VStack height="100%" style={{width: `${n / 3.65}%`, background: 'var(--site-ochre)'}}>{null}</VStack></VStack>
                </VStack>
              ))}
            </VStack>
          </Grid>
        </Band>}

        <Green><Band id="essay">
          <Grid columns={{minWidth: 300, max: 2}} gap={10}>
            <VStack gap={5}>
              <Title>하루 끝의 짧은 글</Title>
              <Text type="large" weight="normal" as="p" display="block" color="inherit" maxLines={5} hasTruncateTooltip={false} style={{lineHeight: 1.9}}>{essay ? firstText(essay) || essay.title : '하루를 마치고 떠오른 생각을 짧은 산문으로 적으려고 합니다. 첫 글을 준비하고 있어요.'}</Text>
              {essay && <HStack><Button label={`"${essay.title}" 읽기`} variant="primary" href={`#post-${essay.id}`} /></HStack>}
            </VStack>
            <VStack gap={5}>
              <Title>그리고 언젠가, 소설</Title>
              {[['지금', '짧은 글을 꾸준히 써서 문장을 단련합니다.'], ['다음', '이어지는 이야기를 몇 편씩 묶어 봅니다.'], ['언젠가', '이 홈페이지에 소설 첫 회를 올립니다.']].map(([a, b]) => (
                <VStack key={a} gap={1} paddingBlock={3} style={{borderTop: '1px solid currentColor'}}>
                  <Text size="xl" weight="bold" color="inherit">{a}</Text><Text color="inherit">{b}</Text>
                </VStack>
              ))}
            </VStack>
          </Grid>
        </Band></Green>

        <Band id="about">
          <Grid columns={{minWidth: 300, max: 2}} gap={10}>
            <VStack gap={4}>
              <Title>오늘도 다시 뛰자, 줄여서 오다뛰</Title>
              <Text type="large" weight="normal" as="p" display="block" textWrap="pretty">25년 넘게 개발자로 일했습니다. 회사 생활을 버티면서 그다음도 궁금해하는, 어디에나 있는 직장인이에요.</Text>
              <Text as="p" display="block" textWrap="pretty">비싼 물건은 잘 안 삽니다. 대신 저렴한 것을 끝까지 써 보고, 소소하게 해 먹고, 느낀 대로 적습니다. 비슷한 마음으로 하루를 버티는 분께 도움이 되면 좋겠습니다.</Text>
            </VStack>
            <VStack gap={3}>
              {[['네이버 블로그', '밥상과 살림 이야기의 원문이 있는 곳', BLOG], ['인스타그램 @odattwi.log', '새 글 소식을 가볍게 받아 보는 곳', INSTA]].map(([a, b, u]) => (
                <ClickableCard key={a} label={a} href={u} target="_blank" padding={5} variant="muted">
                  <VStack gap={1}><Heading level={3}>{a}</Heading><Text>{b}</Text></VStack>
                </ClickableCard>
              ))}
            </VStack>
          </Grid>
        </Band>

        <Band id="ads" bg="var(--site-stone)">
          <VStack gap={3} maxWidth={680}>
            <Title>광고·협업을 기다립니다</Title>
            <Text type="large" weight="normal" as="p" display="block">4050 직장인을 위한 생활 블로그입니다. 직접 써 보고 솔직하게 쓰며, 대가를 받은 글에는 받았다고 분명히 적습니다.</Text>
          </VStack>
          <Grid columns={{minWidth: 220, max: 3}} gap={6}>
            {[['제품 체험 후기', '생활용품, 화장품, 먹거리를 직접 써 보고 장단점을 함께 적습니다.'], ['배너 광고', '글 모음 아래와 글 본문 사이에 배너를 싣습니다.'], ['글 기고', '일, 버티는 마음, 알뜰한 생활을 주제로 짧은 글을 씁니다.']].map(([a, b]) => (
              <VStack key={a} gap={2}><Divider /><Heading level={3}>{a}</Heading><Text>{b}</Text></VStack>
            ))}
          </Grid>
          <HStack gap={3} wrap="wrap">
            <Button label="인스타그램으로 문의" variant="primary" size="lg" href={INSTA} target="_blank" />
            <Button label="블로그에서 문의" size="lg" href={BLOG} target="_blank" />
          </HStack>
        </Band>
      </VStack>}

      <Green>
      <VStack as="footer" style={{paddingInline: 'var(--site-gutter)', paddingBlock: 'var(--spacing-10)'}}>
        <HStack gap={5} wrap="wrap" hAlign="between" vAlign="center" width="100%" style={{maxWidth: 'var(--site-max)', marginInline: 'auto'}}>
          <VStack gap={1}><Heading level={3} accessibilityLevel={2}>접시 위의 산문, 숟가락 위의 기록</Heading><Text type="supporting" color="primary">© 2026 오다뛰</Text></VStack>
          <HStack gap={5} wrap="wrap">{NAV.map(([t, h]) => <Link key={h} href={h} color="primary">{t}</Link>)}</HStack>
        </HStack>
      </VStack>
      </Green>
    </VStack>
  );
}
