/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: '/:path*', has: [{ type: 'host', value: 'www.rys-media.com' }], destination: 'https://rys-media.com/:path*', permanent: true }]
  },
  async headers() { return [{ source:'/:path*', headers:[
    { key:'X-Content-Type-Options', value:'nosniff' },
    { key:'Referrer-Policy', value:'strict-origin-when-cross-origin' },
    { key:'Strict-Transport-Security', value:'max-age=63072000' },
    { key:'Permissions-Policy', value:'camera=(), microphone=(), geolocation=()' },
    { key:'Content-Security-Policy-Report-Only', value:"default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com" }
  ]}] }
}
export default nextConfig
