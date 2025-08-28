// src/routes/api/sandbox/utils.ts
// Shared utilities for sandbox API endpoints

export const SANDBOX_CONSTANTS = {
	JWT_SECRET: 'sandbox-jwt-secret-key-for-testing-only-not-secure-at-all',
	JWT_ALG: 'HS512' as const,
	JWT_TTL_SECONDS: 60 * 10, // 10 minutes
	JWT_ISSUER: 'sandbox.hawaiian.gg',
	JWT_AUDIENCE: 'sandbox.auth.hawaiian.gg'
};

export const FAKE_USER_DATA = {
	discord: {
		id: "123456789012345678",
		username: "sandbox_user",
		discriminator: "0001", 
		avatar: "abc123def456ghi789",
		email: "sandbox@discord.com",
		verified: true,
		locale: "en-US",
		flags: 0,
		premium_type: 0,
		public_flags: 0
	},
	google: {
		id: "987654321098765432",
		email: "sandbox@gmail.com",
		verified_email: true,
		name: "Sandbox User",
		given_name: "Sandbox",
		family_name: "User", 
		picture: "https://lh3.googleusercontent.com/a/sandbox-profile-pic",
		locale: "en"
	},
	roblox: {
		sub: "555666777888999000",
		name: "SandboxPlayer123",
		nickname: "SandboxPlayer123",
		preferred_username: "SandboxPlayer123",
		created_at: 1234567890,
		profile: "https://www.roblox.com/users/555666777888999000/profile",
		picture: "https://tr.rbxcdn.com/38c6edcb50633730ff4cf39ac8859840/420/420/Hat/Png"
	}
};

export function addSandboxDelay(ms: number = 300): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms));
}

export function createSandboxResponse(data: any, status: number = 200) {
	return new Response(JSON.stringify({ ...data, sandbox: true }), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

export function createSandboxError(message: string, status: number = 500, details?: string) {
	return new Response(JSON.stringify({ 
		error: message,
		...(details && { details }),
		sandbox: true 
	}), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

export function logSandboxAction(action: string, data?: any) {
	console.log(`[SANDBOX] ${action}`, data ? data : '');
}
