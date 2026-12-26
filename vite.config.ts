import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Claude에 올릴 때 거절되는 특수 문자를 안전한 표기로 바꿉니다.
const safeChars: Plugin = { name: 'safe-chars', generateBundle(_o, b) { for (const f of Object.values(b)) if (f.type === 'chunk') f.code = f.code.replaceAll('\uFFFD', '\\uFFFD') } }
// 공개용 빌드에서는 카카오톡 등에 링크를 보낼 때 나오는 미리보기 사진 주소를 넣습니다.
// CF_PAGES_URL은 https://임시번호.프로젝트.pages.dev 모양이라 임시번호를 떼어 냅니다.
const base = process.env.SITE_BASE ?? '/' // GitHub Pages는 /저장소이름/ 아래에 놓입니다
const host = process.env.SITE_HOST ?? process.env.CF_PAGES_URL?.replace(/^https?:\/\//, '').split('.').slice(-3).join('.')
const preview: Plugin = { name: 'og-image', transformIndexHtml: () => (host ? [{ tag: 'meta', attrs: { property: 'og:image', content: `https://${host}${base}thumb.jpg` }, injectTo: 'head' }] : []) }
// 보통은 여러 파일로, SINGLE=1이면 Claude용 한 파일로 만듭니다.
export default defineConfig({ base, plugins: [react(), safeChars, preview, ...(process.env.SINGLE ? [viteSingleFile()] : [])] })
