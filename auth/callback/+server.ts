// src/routes/api/sandbox/auth/callback/+server.ts
// Sandbox version of the auth callback endpoint - returns fake user data

export const POST = async ({ request }) => {
	try {
		const body = await request.json();
		const token = body.token;
		const type = body.type;

		if (!token || !type) {
			return new Response(JSON.stringify({ error: 'Missing token or type', sandbox: true }), {
				status: 400
			});
		}

		// Simulate processing delay
		await new Promise(resolve => setTimeout(resolve, 300));

		if (type == "discord") {
			console.log('[SANDBOX] Received Discord token:', token);
			console.log('[SANDBOX] Body:', body);

			// Return fake Discord user data
			const fakeUserData = {
				id: "123456789012345678",
				username: "sandbox_user",
				discriminator: "0001",
				avatar: "abc123def456ghi789",
				email: "sandbox@discord.com",
				verified: true,
				locale: "en-US",
				flags: 0,
				premium_type: 0,
				public_flags: 0,
				sandbox: true
			};

			return new Response(JSON.stringify(fakeUserData), {
				status: 200,
				headers: {
					'Content-Type': 'application/json'
				}
			});
		} else if (type == "google") {
			console.log('[SANDBOX] Received Google token:', token);
			
			// Return fake Google user data
			const fakeUserData = {
				id: "987654321098765432",
				email: "sandbox@gmail.com",
				verified_email: true,
				name: "Sandbox User",
				given_name: "Sandbox",
				family_name: "User",
				picture: "https://lh3.googleusercontent.com/a/sandbox-profile-pic",
				locale: "en",
				sandbox: true
			};

			return new Response(JSON.stringify(fakeUserData), {
				status: 200,
				headers: {
					'Content-Type': 'application/json'
				}
			});
		} else if (type == "roblox") {
			console.log('[SANDBOX] Received Roblox token:', token);
			
			// Return fake Roblox user data
			const fakeUserData = {
				sub: "555666777888999000",
				name: "SandboxPlayer123",
				nickname: "SandboxPlayer123", 
				preferred_username: "SandboxPlayer123",
				created_at: 1234567890,
				profile: "https://www.roblox.com/users/555666777888999000/profile",
				picture: "https://tr.rbxcdn.com/38c6edcb50633730ff4cf39ac8859840/420/420/Hat/Png",
				sandbox: true
			};

			return new Response(JSON.stringify(fakeUserData), {
				status: 200,
				headers: {
					'Content-Type': 'application/json'
				}
			});
		} else {
			return new Response(JSON.stringify({ 
				error: 'Unsupported provider type', 
				sandbox: true 
			}), {
				status: 400
			});
		}
	} catch (err) {
		const errorMessage = typeof err === 'object' && err !== null && 'message' in err ? (err as { message: string }).message : String(err);
		return new Response(JSON.stringify({ 
			error: 'Internal Server Error', 
			details: errorMessage,
			sandbox: true 
		}), {
			status: 500
		});
	}
};
