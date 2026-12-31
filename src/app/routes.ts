import {
  index,
  route,
  type RouteConfig,
} from '@react-router/dev/routes';

export default [
  index('./routes/home.tsx'),
  route('services', './routes/services.tsx'),
  route('services/:slug', './routes/service-detail.tsx'),
  route('government', './routes/government.tsx'),
  route('government/offices/:slug', './routes/office-detail.tsx'),
  route('barangays', './routes/barangays.tsx'),
  route('barangays/:slug', './routes/barangay-detail.tsx'),
  route('news', './routes/news.tsx'),
  route('transparency', './routes/transparency.tsx'),
  route('transparency/:slug', './routes/document-detail.tsx'),
  route('about', './routes/about.tsx'),
  route('sources', './routes/sources.tsx'),
  route('corrections', './routes/corrections.tsx'),
  route('feedback-and-complaints', './routes/feedback.tsx'),
  route('privacy', './routes/privacy.tsx'),
  route('accessibility', './routes/accessibility.tsx'),
  route('emergency', './routes/emergency.tsx'),
  route('search', './routes/search.tsx'),
  route('ceb', './routes/home.tsx', { id: 'ceb-home' }),
  route('ceb/services', './routes/services.tsx', { id: 'ceb-services' }),
  route('ceb/services/:slug', './routes/service-detail.tsx', {
    id: 'ceb-service-detail',
  }),
  route('ceb/government', './routes/government.tsx', {
    id: 'ceb-government',
  }),
  route('ceb/government/offices/:slug', './routes/office-detail.tsx', {
    id: 'ceb-office-detail',
  }),
  route('ceb/barangays', './routes/barangays.tsx', {
    id: 'ceb-barangays',
  }),
  route('ceb/barangays/:slug', './routes/barangay-detail.tsx', {
    id: 'ceb-barangay-detail',
  }),
  route('ceb/news', './routes/news.tsx', { id: 'ceb-news' }),
  route('ceb/transparency', './routes/transparency.tsx', {
    id: 'ceb-transparency',
  }),
  route('ceb/transparency/:slug', './routes/document-detail.tsx', {
    id: 'ceb-document-detail',
  }),
  route('ceb/about', './routes/about.tsx', { id: 'ceb-about' }),
  route('ceb/sources', './routes/sources.tsx', { id: 'ceb-sources' }),
  route('ceb/corrections', './routes/corrections.tsx', {
    id: 'ceb-corrections',
  }),
  route('ceb/feedback-and-complaints', './routes/feedback.tsx', {
    id: 'ceb-feedback',
  }),
  route('ceb/privacy', './routes/privacy.tsx', { id: 'ceb-privacy' }),
  route('ceb/accessibility', './routes/accessibility.tsx', {
    id: 'ceb-accessibility',
  }),
  route('ceb/emergency', './routes/emergency.tsx', {
    id: 'ceb-emergency',
  }),
  route('ceb/search', './routes/search.tsx', { id: 'ceb-search' }),
  route('*', './routes/not-found.tsx'),
] satisfies RouteConfig;
