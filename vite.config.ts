import { defineConfig } from 'vite';
import { reactRouter } from '@react-router/dev/vite';
import { getSiteUrl } from './src/data/siteUrl';

export default defineConfig({
  plugins: [reactRouter()],
  define: {
    __SITE_URL__: JSON.stringify(getSiteUrl()),
  },
});
