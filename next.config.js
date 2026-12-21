/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: '/catalogue', destination: '/catalogue/index.html', permanent: false },
    ]
  },
  // Headers de sécurité
  async headers() {
    const policy = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://connect.facebook.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co https://*.upstash.io https://www.facebook.com https://connect.facebook.net; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
    return [
      {
        source: '/:path*',
        headers: [
          // Empêche le clickjacking
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          // Prévient les attaques XSS (legacy)
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // MIME type sniffing protection
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // Referrer Policy
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // Permissions Policy (Feature Policy)
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), payment=()',
          },
          // HSTS - force HTTPS
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
      // CSP pour les routes non-API
      {
        source: '/:path((?!api).*)*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: policy,
          },
        ],
      },
      // The local video preview used to validate a spot is confined to the control room.
      {
        source: '/admin/live',
        headers: [{key:'Content-Security-Policy', value: policy + "; media-src 'self' blob:"}],
      },
    ]
  },
}

module.exports = nextConfig
