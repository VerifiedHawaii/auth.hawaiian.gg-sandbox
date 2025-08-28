// src/routes/api/sandbox/auth/@users/verify/+server.ts
// Sandbox version of the user verification endpoint - verifies fake tokens
import type { RequestHandler } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from 'jsonwebtoken';

// Sandbox secret (same as used in authorize)
const SANDBOX_SECRET = 'sandbox-jwt-secret-key-for-testing-only-not-secure-at-all';
import type { Algorithm } from 'jsonwebtoken';
const EXPECTED_ALGO: Algorithm = 'HS512';
const EXPECTED_ISS = 'sandbox.hawaiian.gg';
const EXPECTED_AUD = 'sandbox.auth.hawaiian.gg';

export const GET: RequestHandler = async ({ url, request }) => {
	let token: string | null = extractToken(request, url);

	if (!token) {
		return jsonError('No token provided', 400, true);
	}

	try {
		// Try to verify sandbox token first
		let decoded: JwtPayload;
		try {
			decoded = jwt.verify(token, SANDBOX_SECRET, {
				algorithms: [EXPECTED_ALGO],
				issuer: EXPECTED_ISS,
				audience: EXPECTED_AUD
			}) as JwtPayload;
		} catch (sandboxError) {
			// If sandbox verification fails, return fake data for any token
			console.log('[SANDBOX] Token verification failed, returning fake user data');
			
			const fakeSafePayload = {
				iss: EXPECTED_ISS,
				aud: EXPECTED_AUD,
				iat: Math.floor(Date.now() / 1000) - 300, // 5 minutes ago
				exp: Math.floor(Date.now() / 1000) + 600, // 10 minutes from now
				jti: 'fake-jti-' + Math.random().toString(36).substr(2, 9),
				scopes: ['identify', 'email', 'profile'],
				providers: {
					discord: {
						id: '123456789012345678',
						username: 'sandbox_user',
						avatar: 'abc123def456ghi789'
					},
					google: {
						id: '987654321098765432',
						email: 'sandbox@gmail.com',
						name: 'Sandbox User',
						picture: 'https://lh3.googleusercontent.com/a/sandbox-profile-pic'
					},
					roblox: {
						id: '555666777888999000',
						username: 'SandboxPlayer123'
					}
				},
				metadata: {
					createdAt: new Date().toISOString(),
					authorizer: 'sandbox.hawaiian.gg',
					sandbox: true
				},
				sub: 'sandbox-user-123',
				sandbox: true
			};

			return new Response(JSON.stringify(fakeSafePayload), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		// Provider sanitization for real sandbox tokens
		const safeProviders = {
			discord: sanitizeProvider(decoded.providers?.discord, ['id', 'username', 'avatar']),
			google: sanitizeProvider(decoded.providers?.google, ['id', 'email', 'name', 'picture']),
			roblox: sanitizeProvider(decoded.providers?.roblox, ['id', 'username'])
		};

		const safePayload = {
			iss: decoded.iss,
			aud: decoded.aud,
			iat: decoded.iat,
			exp: decoded.exp,
			jti: decoded.jti ?? null,
			scopes: Array.isArray(decoded.scopes) ? decoded.scopes : [],
			providers: safeProviders,
			metadata: { ...decoded.metadata, sandbox: true },
			sub: decoded.sub ?? null,
			sandbox: true
		};

		console.log('[SANDBOX] Successfully verified sandbox token');

		return new Response(JSON.stringify(safePayload), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (err: any) {
		if (err.name === 'TokenExpiredError') {
			return jsonError('Token expired', 401, true);
		}
		if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
			return jsonError('Invalid token', 401, true);
		}
		console.error('[SANDBOX] Token verification error:', err);
		return jsonError('Internal server error', 500, true);
	}
};

function extractToken(request: Request, url: URL): string | null {
	const authHeader = request.headers.get('authorization');
	if (authHeader?.startsWith('Bearer ')) {
		return authHeader.slice(7).trim();
	}

	const queryToken = url.searchParams.get('token');
	if (queryToken) return queryToken.trim();

	const cookieToken = parseCookie(request.headers.get('cookie') ?? '')['auth_token'];
	if (cookieToken) return cookieToken.trim();

	return null;
}

function jsonError(message: string, status: number, sandbox: boolean = false) {
	return new Response(JSON.stringify({ error: message, sandbox }), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

function parseCookie(cookieHeader: string) {
	const out: Record<string, string> = {};
	cookieHeader.split(';').forEach(pair => {
		const [k, v] = pair.split('=').map(x => x && x.trim());
		if (k) out[k] = decodeURIComponent(v ?? '');
	});
	return out;
}

function sanitizeProvider(provider: any, allowedKeys: string[]) {
	if (!provider || typeof provider !== 'object') return null;
	const out: Record<string, any> = {};
	for (const key of allowedKeys) {
		if (provider[key] !== undefined) out[key] = provider[key];
	}
	return Object.keys(out).length ? out : null;
}
