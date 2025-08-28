// src/routes/api/sandbox/auth/authorize/+server.ts
// Sandbox version of the auth authorize endpoint - returns fake JWT tokens
import type { RequestHandler } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Fake secrets for sandbox - never use in production!
const SANDBOX_SECRET = 'sandbox-jwt-secret-key-for-testing-only-not-secure-at-all';
const JWT_ALG = 'HS512'; 
const JWT_TTL_SECONDS = 60 * 10; // 10 min
const JWT_ISSUER = 'sandbox.hawaiian.gg';
const JWT_AUDIENCE = 'sandbox.auth.hawaiian.gg';

const availableScopes = new Set(['identify', 'email', 'profile', 'google', 'discord', 'roblox']);

function sanitizeScopes(scopes: unknown): string[] {
	if (!Array.isArray(scopes)) return [];
	return scopes.filter(s => typeof s === 'string' && availableScopes.has(s));
}

function sanitizeProviderData(provider: any, fieldMap: Record<string, string>) {
	if (!provider || typeof provider !== 'object') return undefined;
	const safe: Record<string, any> = {};
	for (const [safeKey, providerKey] of Object.entries(fieldMap)) {
		if (provider?.[providerKey] !== undefined) {
			// Only include primitive-ish values (avoid nesting secrets)
			const val = provider[providerKey];
			if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
				safe[safeKey] = val;
			}
		}
	}
	return Object.keys(safe).length ? safe : undefined;
}

function makeJTI() {
	if (typeof (crypto as any).randomUUID === 'function') return (crypto as any).randomUUID();
	return crypto.randomBytes(16).toString('hex');
}

// Generate fake provider data if none provided
function generateFakeProviderData(type: string) {
	switch (type) {
		case 'discord':
			return {
				id: '123456789012345678',
				username: 'sandbox_user',
				avatar: 'abc123def456ghi789'
			};
		case 'google':
			return {
				id: '987654321098765432',
				email: 'sandbox@gmail.com',
				name: 'Sandbox User',
				picture: 'https://lh3.googleusercontent.com/a/sandbox-profile-pic'
			};
		case 'roblox':
			return {
				sub: '555666777888999000',
				name: 'SandboxPlayer123'
			};
		default:
			return null;
	}
}

export const POST: RequestHandler = async ({ request }) => {
	try {
		const contentType = request.headers.get('content-type') || '';
		if (!contentType.includes('application/json')) {
			return new Response(JSON.stringify({ error: 'Content-Type must be application/json', sandbox: true }), { status: 400 });
		}

		const incoming = await request.json().catch(() => null);
		if (!incoming) {
			return new Response(JSON.stringify({ error: 'Missing JSON body', sandbox: true }), { status: 400 });
		}

		// Only accept known providers: discord, roblox, google
		const { discord, roblox, google, scopes } = incoming as Record<string, unknown>;

		if (!discord && !roblox && !google) {
			return new Response(JSON.stringify({ error: 'No provider data supplied', sandbox: true }), { status: 400 });
		}

		const safeScopes = sanitizeScopes(scopes);

		// Use provided data or generate fake data
		const safeDiscord = discord ? sanitizeProviderData(discord, {
			id: 'id',
			username: 'username',
			avatar: 'avatar'
		}) : (discord !== undefined ? generateFakeProviderData('discord') : undefined);

		const safeGoogle = google ? sanitizeProviderData((google as any)?.user ?? google, {
			id: 'id',
			email: 'email',
			name: 'name',
			picture: 'picture'
		}) : (google !== undefined ? generateFakeProviderData('google') : undefined);

		const safeRoblox = roblox ? sanitizeProviderData((roblox as any)?.user ?? roblox, {
			id: 'sub',
			username: 'name'
		}) : (roblox !== undefined ? generateFakeProviderData('roblox') : undefined);

		// Build minimal payload claims 
		const jti = makeJTI();

		const claims: Record<string, any> = {
			iss: JWT_ISSUER,
			aud: JWT_AUDIENCE,
			jti,
			scopes: safeScopes,
			providers: {
				...(safeDiscord && { discord: safeDiscord }),
				...(safeRoblox && { roblox: safeRoblox }),
				...(safeGoogle && { google: safeGoogle })
			},
			metadata: {
				createdAt: new Date().toISOString(),
				authorizer: 'sandbox.hawaiian.gg',
				sandbox: true
			}
		};

		// Sign token with sandbox secret
		const token = jwt.sign(claims, SANDBOX_SECRET, {
			algorithm: JWT_ALG as jwt.Algorithm,
			expiresIn: JWT_TTL_SECONDS
		});

		console.log('[SANDBOX] Generated fake JWT token for providers:', Object.keys(claims.providers));

		return new Response(JSON.stringify({ token, sandbox: true }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (err) {
		console.error('[SANDBOX] authorize error', err);
		return new Response(JSON.stringify({ error: 'Internal server error', sandbox: true }), { status: 500 });
	}
};
