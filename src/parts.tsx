// 여러 화면이 함께 쓰는 조각들
import type {ReactNode} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {Theme} from '@astryxdesign/core/theme';
import {blogTheme} from './theme';
import {BLOG, type Post} from './posts';

export const Band = ({id, bg, children}: {id?: string; bg?: string; children: ReactNode}) => (
  <VStack as="section" id={id} style={{background: bg, paddingInline: 'var(--site-gutter)', paddingBlock: 'var(--site-band)'}}>
    <VStack gap={8} width="100%" style={{maxWidth: 'var(--site-max)', marginInline: 'auto'}}>{children}</VStack>
  </VStack>
);
// 짙은 녹색 구역: 글자는 밝게, 버튼은 황토색으로 바뀝니다
export const Green = ({children}: {children: ReactNode}) => (
  <Theme theme={blogTheme} mode="dark"><VStack style={{background: 'var(--site-green)', color: 'var(--color-text-primary)'}}>{children}</VStack></Theme>
);
export const Title = ({children}: {children: ReactNode}) => (
  <Heading level={2} textWrap="balance" style={{fontSize: 'var(--site-title)', lineHeight: 1.4}}>{children}</Heading>
);
export const Rule = () => <VStack style={{width: 'var(--spacing-10)', height: 'var(--spacing-0-5)', background: 'var(--site-ochre)'}}>{null}</VStack>;

const COVER: Record<string, [string, string]> = {
  '소소한 한 끼': ['#dcd8cb', '#2f3b35'], '알뜰 생활': ['#c9d0c8', '#2f3b35'], '짧은 글': ['#2f3b35', '#f4ecdc'], '매일 챌린지': ['#d9bd86', '#2f3b35'], 소설: ['#4a4038', '#f4ecdc'],
};
const Cover = ({p}: {p: Post}) => {
  const [bg, ink] = COVER[p.category];
  return p.photo ? <img src={p.photo} alt="" style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : (
    <VStack vAlign="center" hAlign="center" gap={3} padding={4} width="100%" height="100%" style={{background: bg, color: ink}}>
      <Heading level={3} accessibilityLevel={4} color="inherit" justify="center" maxLines={3} hasTruncateTooltip={false} style={{fontSize: 'var(--site-cover)'}} aria-hidden="true">{p.cover}</Heading>
      <Rule />
    </VStack>
  );
};

export const PostCard = ({p}: {p: Post}) => (
  <ClickableCard label={p.title} href={p.href || p.url || BLOG} target={p.href ? undefined : '_blank'} padding={0} variant="transparent">
    <VStack gap={3}>
      <AspectRatio ratio={4 / 3} fit="cover"><Cover p={p} /></AspectRatio>
      <VStack gap={1}>
        <Text type="supporting" color="accent" weight="medium">{p.category}</Text>
        <Heading level={3} textWrap="pretty" style={{fontSize: 'var(--font-size-base)', lineHeight: 1.55}}>{p.title}</Heading>
        <Text type="supporting" color="secondary">{p.date}</Text>
      </VStack>
    </VStack>
  </ClickableCard>
);
