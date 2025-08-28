// src/routes/api/sandbox/auth/link/+server.ts
// Sandbox version of the auth link endpoint - returns fake data instead of real API calls

export const POST = async ({ request }) => {
    try {
        const body = await request.json();
        const { data, type, verifier } = body;

        if (!data || !type) {
            return new Response(JSON.stringify({ error: 'Missing data or type' }), { status: 200 });
        }

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 500));

        if (type == "discord") {
            console.log('[SANDBOX] Received Discord token:', data);
            
            // Return fake Discord user data
            const fakeDiscordUser = {
                id: "123456789012345678",
                username: "sandbox_user",
                discriminator: "0001",
                avatar: "abc123def456ghi789",
                email: "sandbox@discord.com",
                verified: true
            };

            return new Response(JSON.stringify({
                status: "success",
                user: fakeDiscordUser,
                sandbox: true
            }), {
                status: 200,
                headers: { "Content-Type": "application/json" }
            });
        }
        else if (type === "google") {
            console.log("[SANDBOX] Received Google token (auth code):", data);
            
            // Return fake Google user data
            const fakeGoogleUser = {
                id: "987654321098765432",
                name: "Sandbox User",
                email: "sandbox@gmail.com",
                picture: "https://lh3.googleusercontent.com/a/sandbox-profile-pic",
                verified_email: true,
                locale: "en"
            };

            return new Response(JSON.stringify({
                status: "success",
                user: {
                    id: fakeGoogleUser.id,
                    name: fakeGoogleUser.name,
                    email: fakeGoogleUser.email,
                    picture: fakeGoogleUser.picture,
                },
                sandbox: true
            }), {
                status: 200,
                headers: {
                    "Content-Type": "application/json",
                    // Set fake cookie for 90 days
                    "Set-Cookie": `googleLinked=${encodeURIComponent(JSON.stringify({
                        status: "success",
                        user: {
                            id: fakeGoogleUser.id,
                            name: fakeGoogleUser.name,
                            email: fakeGoogleUser.email,
                            picture: fakeGoogleUser.picture,
                        },
                        sandbox: true
                    }))}; Path=/; Max-Age=${90 * 24 * 60 * 60}; SameSite=Lax`
                }
            });
        } else {
            // Roblox sandbox data
            console.log('[SANDBOX] Received Roblox token:', data);
            console.log('[SANDBOX] Verifier:', verifier);
            
            // Return fake Roblox user data
            const fakeRobloxUser = {
                sub: "555666777888999000",
                name: "SandboxPlayer123",
                nickname: "SandboxPlayer123",
                preferred_username: "SandboxPlayer123",
                created_at: 1234567890,
                profile: "https://www.roblox.com/users/555666777888999000/profile",
                picture: "https://tr.rbxcdn.com/38c6edcb50633730ff4cf39ac8859840/420/420/Hat/Png"
            };

            return new Response(JSON.stringify({
                status: "success",
                user: fakeRobloxUser,
                sandbox: true
            }), {
                status: 200,
                headers: { "Content-Type": "application/json" }
            });
        }
    } catch (err: any) {
        const errorMessage = typeof err === 'object' && err !== null && 'message' in err ? err.message : String(err);
        return new Response(JSON.stringify({ 
            error: 'Internal Server Error', 
            details: errorMessage,
            sandbox: true 
        }), {
            status: 500
        });
    }
}
