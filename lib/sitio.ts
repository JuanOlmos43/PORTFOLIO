/*
  Dirección pública del sitio. Vercel la completa con el dominio de producción del proyecto: si se suma un
  dominio propio, cambia sola en el próximo deploy. En la compu es localhost.
*/
export const URL_SITIO = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
