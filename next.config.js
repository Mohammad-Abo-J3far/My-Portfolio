/** @type {import('next').NextConfig} */
const securityHeaders = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    // No `preload`: the site currently runs on *.vercel.app, which is already on the
    // browser HSTS preload list, so `preload` here is inert. It becomes meaningful on a
    // custom domain, where it signals a months-long commitment baked into browser
    // binaries -- add it deliberately then, not by default.
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains',
    },
];

const nextConfig = {
    images: {
        unoptimized: false,
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        formats: ['image/avif', 'image/webp'],
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    async headers() {
        return [{ source: '/:path*', headers: securityHeaders }];
    },
    async redirects() {
        return [
            { source: '/Contact_Us', destination: '/contact', permanent: true },
            { source: '/ar/Contact_Us', destination: '/ar/contact', permanent: true },
        ];
    },
};

module.exports = nextConfig;
