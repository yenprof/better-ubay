import type { Config } from '@react-router/dev/config';
import { getPrerenderPaths } from './src/data/prerenderPaths';

export default {
  appDirectory: 'src/app',
  ssr: false,
  prerender: () => getPrerenderPaths(),
} satisfies Config;
