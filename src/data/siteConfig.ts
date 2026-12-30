export interface SiteConfig {
  repoUrl: string | null;
  officialFacebookUrl: string;
  popularServiceIds: string[];
}

export const siteConfig: SiteConfig = {
  repoUrl: 'https://github.com/yenprof/better-ubay',
  officialFacebookUrl: 'https://www.facebook.com/municipalityofubay/',
  popularServiceIds: [],
};
