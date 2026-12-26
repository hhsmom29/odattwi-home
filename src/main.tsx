import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {blogTheme} from './theme';
import App from './App';
createRoot(document.getElementById('root')!).render(<Theme theme={blogTheme} mode="light"><App /></Theme>);
