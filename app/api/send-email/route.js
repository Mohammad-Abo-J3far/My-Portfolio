import { NextResponse } from 'next/server';
import emailjs from '@emailjs/nodejs';
import { createRateLimiter } from '@/lib/rate-limit';

// Force this route to always run on the Node.js runtime (the EmailJS Node SDK
// is not Edge-compatible) and never get statically optimised.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;

// 5 requests per client per 10 minutes (per-instance memory; see lib/rate-limit.js).
const rateLimit = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function clientKey(req) {
    const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0].trim();
    return forwarded || req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function POST(req) {
    const limited = rateLimit(clientKey(req));
    if (!limited.allowed) {
        return NextResponse.json(
            { success: false, error: 'Too many requests' },
            { status: 429, headers: { 'Retry-After': String(limited.retryAfterSec) } }
        );
    }

    try {
        const {
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            EMAILJS_PUBLIC_KEY,
            EMAILJS_PRIVATE_KEY,
        } = process.env;

        if (
            !EMAILJS_SERVICE_ID ||
            !EMAILJS_TEMPLATE_ID ||
            !EMAILJS_PUBLIC_KEY ||
            !EMAILJS_PRIVATE_KEY
        ) {
            console.error('EmailJS environment variables are not configured.');
            return NextResponse.json(
                { success: false, error: 'Email service is not configured.' },
                { status: 500 }
            );
        }

        let body;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json(
                { success: false, error: 'Invalid JSON body' },
                { status: 400 }
            );
        }

        const { name, email, message, website } = body || {};

        // Honeypot: real users never fill this hidden field.
        if (typeof website === 'string' && website.trim() !== '') {
            // Pretend success so bots don't retry.
            return NextResponse.json({ success: true }, { status: 200 });
        }

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof message !== 'string'
        ) {
            return NextResponse.json(
                { success: false, error: 'Invalid fields' },
                { status: 400 }
            );
        }

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const trimmedMessage = message.trim();

        if (!trimmedName || !trimmedEmail || !trimmedMessage) {
            return NextResponse.json(
                { success: false, error: 'Missing fields' },
                { status: 400 }
            );
        }

        if (
            trimmedName.length > MAX_NAME ||
            trimmedEmail.length > MAX_EMAIL ||
            trimmedMessage.length > MAX_MESSAGE
        ) {
            return NextResponse.json(
                { success: false, error: 'Field too long' },
                { status: 400 }
            );
        }

        if (!EMAIL_REGEX.test(trimmedEmail)) {
            return NextResponse.json(
                { success: false, error: 'Invalid email address' },
                { status: 400 }
            );
        }

        await emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            {
                title: trimmedName,
                name: trimmedName,
                email: trimmedEmail,
                message: trimmedMessage,
            },
            {
                publicKey: EMAILJS_PUBLIC_KEY,
                privateKey: EMAILJS_PRIVATE_KEY,
            }
        );

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (err) {
        console.error('Error sending email:', err);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
