export interface SiteConfig {
  repoUrl: string | null;
  correctionsEmail: string;
  officialFacebookUrl: string;
  popularServiceIds: string[];
}

export const siteConfig: SiteConfig = {
  repoUrl: 'https://github.com/yenprof/better-ubay',
  correctionsEmail: 'better-ubay@proton.me',
  officialFacebookUrl: 'https://www.facebook.com/municipalityofubay/',
  popularServiceIds: [],
};
