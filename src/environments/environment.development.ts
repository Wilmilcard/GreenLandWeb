// En desarrollo las peticiones pasan por el proxy de `ng serve` (proxy.conf.json)
// hacia https://localhost:7233/api, evitando problemas de CORS y de certificados locales.
export const environment = {
  production: false,
  apiUrl: '/api',
};
