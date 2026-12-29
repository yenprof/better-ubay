/// <reference types="vite/client" />

declare const __SITE_URL__: string | undefined;

declare module 'virtual:listed-offices' {
  const offices: unknown[];
  export default offices;
}

declare module 'virtual:listed-services' {
  const services: unknown[];
  export default services;
}
