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
  route('privacy', './routes/privacy.tsx'),
  route('accessibility', './routes/accessibility.tsx'),
  route('emergency', './routes/emergency.tsx'),
  route('search', './routes/search.tsx'),
  route('*', './routes/not-found.tsx'),
] satisfies RouteConfig;
