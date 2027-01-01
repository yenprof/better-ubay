export interface SiteConfig {
  repoUrl: string | null;
  correctionsEmail: string;
  municipalAddress: string;
  municipalEmail: string;
  officialFacebookUrl: string;
  popularServiceIds: string[];
}

export const siteConfig: SiteConfig = {
  repoUrl: 'https://github.com/yenprof/better-ubay',
  correctionsEmail: 'better-ubay@proton.me',
  municipalAddress: 'Barangay Poblacion, Ubay, Philippines, 06315',
  municipalEmail: 'lguofubay@gmail.com',
  officialFacebookUrl: 'https://www.facebook.com/municipalityofubay/',
  popularServiceIds: [],
};
