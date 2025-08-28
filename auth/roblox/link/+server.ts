// src/routes/api/sandbox/auth/roblox/link/+server.ts
// Sandbox version of the Roblox link endpoint - returns fake authorization URLs

import { randomBytes, createHash } from 'crypto';

function base64encode(data: Buffer): string {
	return data.toString('base64')
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=/g, '');
}

function sha256(buffer: any): any {
	return createHash('sha256').update(buffer).digest();
}

export const GET = async () => {
	const code_verifier = base64encode(randomBytes(32));
	const code_challenge = base64encode(sha256(code_verifier));

	// Use sandbox parameters instead of real ones
	const params = new URLSearchParams({
		client_id: 'sandbox_client_id_123456789',
		code_challenge,
		code_challenge_method: 'S256',
		redirect_uri: 'https://sandbox.auth.hawaiian.gg/auth/link',
		scope: 'openid profile',
		response_type: 'code',
		state: code_verifier
	});

	// Return a fake authorization URL that won't actually work
	const authUrl = `https://sandbox.apis.roblox.com/oauth/v1/authorize?${params.toString()}`;

	console.log('[SANDBOX] Generated fake Roblox authorization URL');

	return new Response(JSON.stringify({ 
		link: authUrl, 
		verifier: code_verifier,
		sandbox: true,
		note: "This is a sandbox URL and will not work with real Roblox OAuth"
	}), {
		status: 200,
		headers: {
			'Content-Type': 'application/json'
		}
	});
};
