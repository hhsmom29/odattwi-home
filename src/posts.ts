import breakfast from './breakfast.jpg';
import lunch from './lunch.jpg';
import pancake from './pancake.jpg';
import weekend from './weekend.jpg';
import rice from './rice.jpg';
import pasta from './pasta.jpg';
import egg from './egg.jpg';
import cereal from './cereal.jpg';
import serum from './serum.jpg';

// ─────────────────────────────────────────────
// 글을 바꾸는 곳입니다. 한 줄이 글 하나예요.
// url    : 네이버 블로그 글 주소 (비워 두면 블로그 첫 화면으로 연결)
// photo  : 사진 (비워 두면 cover 낱말이 책 표지처럼 나옵니다)
// ─────────────────────────────────────────────
export const BLOG = 'https://blog.naver.com/hhsnaver';
export const INSTA = 'https://www.instagram.com/odattwi.log/';

export type Category = '알뜰 생활' | '소소한 한 끼' | '짧은 글' | '매일 챌린지' | '소설';
export type Post = {category: Category; keyword: string; title: string; cover: string; date?: string; excerpt?: string; url?: string; href?: string; photo?: string};

export const CATEGORIES: {name: Category | '전체'; note: string}[] = [
  {name: '전체', note: '최근 글부터'},
  {name: '알뜰 생활', note: '써 보고 남기는 후기'},
  {name: '소소한 한 끼', note: '집에서 먹는 밥상'},
  {name: '짧은 글', note: '하루 끝의 산문'},
  {name: '매일 챌린지', note: '작게, 꾸준히'},
  {name: '소설', note: '준비하고 있어요'},
];

export const POSTS: Post[] = [
  {category: '소소한 한 끼', keyword: '아이 밥상', title: '근 1년째 고정된 큰아이 아침상, 두유랑 요거트 그리고 과일', cover: '아침상', url: `${BLOG}/224528655096`, date: '2026. 12. 26.', excerpt: '아침에 밥을 무겁게 차려주기보다 속 편하게 먹을 수 있는 것들로 짝을 맞췄다.', photo: breakfast},
  {category: '소소한 한 끼', keyword: '아이 밥상', title: '고등학생 간단 점심상, 한우 삼각살 구이랑 후식까지', cover: '점심상', url: `${BLOG}/224530518690`, date: '2026. 12. 25.', excerpt: '프라이팬에 구워서 참기름이랑 같이 밥 반찬으로 냈다.', photo: lunch},
  {category: '소소한 한 끼', keyword: '간단 반찬', title: '밀가루 없이 계란만으로 부친 배추전, 차게 먹어도 맛있다', cover: '배추전', url: `${BLOG}/224528648153`, date: '2026. 12. 25.', excerpt: '차게 식은 채로 먹어도 배추가 달달해서 맛있다.', photo: pancake},
  {category: '소소한 한 끼', keyword: '내 밥상', title: '내 주말 밥상, 데친 배추 들깨가루랑 곤약밥', cover: '주말 밥상', url: `${BLOG}/224525814201`, date: '2026. 12. 24.', excerpt: '이런 식단은 우리 집에서 나만 먹는다.', photo: weekend},
  {category: '소소한 한 끼', keyword: '밥 준비', title: '일요일마다 일주일치 곤약밥 짓기, 5분도미랑 파로·렌틸콩 조합', cover: '곤약밥', url: `${BLOG}/224525804805`, date: '2026. 12. 23.', excerpt: '일요일에 한 솥 해두고 식혀서 냉장고에 보관한다.', photo: rice},
  {category: '소소한 한 끼', keyword: '아이 밥상', title: '고딩 아들 주말 점심, 시판 소스로 만든 치즈 파스타랑 마늘바게트', cover: '치즈 파스타', url: `${BLOG}/224525774246`, date: '2026. 12. 22.', excerpt: '다 비우는 걸 보니 해준 보람이 있다.', photo: pasta},
  {category: '소소한 한 끼', keyword: '내 밥상', title: '일요일 아침, 삶은 계란에 올리브유 뿌려 먹는 요즘', cover: '삶은 계란', url: `${BLOG}/224525690425`, date: '2026. 12. 21.', excerpt: '노른자 자리에 올리브유를 조금씩 부어 먹으면 고소하다.', photo: egg},
  {category: '소소한 한 끼', keyword: '아이 밥상', title: '아침밥 안 먹는 고등학생 요즘 챙겨 먹이는 초간단 조합', cover: '초간단 조합', url: `${BLOG}/224524311843`, date: '2026. 12. 20.', excerpt: '이것저것 차려줘 봐도 안 먹다가 요즘 그나마 꾸준히 먹는 조합을 찾았다.', photo: cereal},
  {category: '알뜰 생활', keyword: '화장품', title: 'GS25 1+1으로 집어온 이츠비 레이샷 부스팅 세럼 100샷, 니들샷 처음 써본 후기', cover: '1+1 세럼', url: `${BLOG}/224523291398`, date: '2026. 12. 19.', excerpt: '동네 GS25 편의점에 들렀다가 1+1 행사를 하길래 집어왔다.', photo: serum},
];

// 첫 화면에 크게 보여 줄 글 (cover 낱말로 고릅니다)
export const FEATURED = POSTS.find(p => p.cover === '주말 밥상') ?? POSTS[0];
