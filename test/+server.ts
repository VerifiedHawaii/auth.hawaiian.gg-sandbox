// src/routes/api/sandbox/test/+server.ts
// Test endpoint to verify sandbox API is working

export const GET = async () => {
	return new Response(JSON.stringify({
		message: "Sandbox API is working!",
		timestamp: new Date().toISOString(),
		sandbox: true,
		endpoints: {
			"POST /api/sandbox/auth/link": "Simulate OAuth linking",
			"POST /api/sandbox/auth/authorize": "Generate fake JWT tokens", 
			"POST /api/sandbox/auth/callback": "Simulate OAuth callbacks",
			"GET /api/sandbox/auth/roblox/link": "Generate fake Roblox OAuth URLs",
			"GET /api/sandbox/auth/@users/verify": "Verify fake JWT tokens"
		},
		fake_data_available: {
			discord: {
				id: "123456789012345678",
				username: "sandbox_user",
				avatar: "abc123def456ghi789"
			},
			google: {
				id: "987654321098765432", 
				email: "sandbox@gmail.com",
				name: "Sandbox User"
			},
			roblox: {
				sub: "555666777888999000",
				name: "SandboxPlayer123"
			}
		}
	}), {
		status: 200,
		headers: { 'Content-Type': 'application/json' }
	});
};
