import { createRemoteJWKSet, jwtVerify } from "jose";

const MODEL = "@cf/zai-org/glm-4.7-flash";
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Cache-Control": "no-store"
    }
  });
}

async function verifyUser(request, projectId) {
  const header = request.headers.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) throw new Error("LOGIN_REQUIRED");

  const token = header.slice(7);
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
    algorithms: ["RS256"]
  });

  if (!payload.sub || payload.sub.length > 128) {
    throw new Error("INVALID_USER");
  }
  return payload.sub;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization"
        }
      });
    }

    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return reply({ ok: true, service: "Raees Studio AI", status: "ready" });
    }

    if (url.pathname !== "/api/ai/script" || request.method !== "POST") {
      return reply({ error: "Endpoint not found or method not allowed." }, 404);
    }

    try {
      if (!env.FIREBASE_PROJECT_ID || !env.AI) {
        return reply({ error: "AI backend configuration incomplete." }, 503);
      }

      await verifyUser(request, env.FIREBASE_PROJECT_ID);

      const body = await request.json();
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      const language = body.language === "English" ? "English" : "Urdu";

      if (!prompt) return reply({ error: "Please enter a prompt." }, 400);
      if (prompt.length > 4000) {
        return reply({ error: "Prompt maximum 4000 characters ka ho sakta hai." }, 413);
      }

      const result = await env.AI.run(MODEL, {
        messages: [
          {
            role: "system",
            content: `You are Raees Studio's professional video script writer. Write useful, original scripts for YouTube, Shorts and Reels. Use ${language}. Include a strong hook, scene-by-scene narration, and a clear ending. Follow the user's requested topic and format.`
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 1200,
        temperature: 0.7
      });

      console.log("AI_DIAGNOSTIC", typeof result, Object.keys(result || {}));
      const content = result?.choices?.[0]?.message?.content;
      const choiceText = Array.isArray(content)
        ? content.map(part => typeof part === "string" ? part : part?.text || "").join("")
        : content;

      const output = (
        typeof result === "string" ? result :
        result?.response ||
        result?.output_text ||
        choiceText ||
        result?.choices?.[0]?.text ||
        result?.result?.response ||
        ""
      ).trim();

      if (!output) {
        const debug = {
          type: typeof result,
          keys: Object.keys(result || {}),
          responseType: typeof result?.response,
          choicesType: typeof result?.choices,
          choicesLength: result?.choices?.length ?? null,
          firstChoiceKeys: Object.keys(result?.choices?.[0] || {}),
          finishReason: result?.choices?.[0]?.finish_reason ?? null,
          messageKeys: Object.keys(result?.choices?.[0]?.message || {}),
          contentType: typeof result?.choices?.[0]?.message?.content
        };
        return reply({
          error: "AI_EMPTY_DIAGNOSTIC " + JSON.stringify(debug)
        }, 502);
      }

      return reply({ ok: true, tool: "script", result: output });
    } catch (error) {
      if (error.message === "LOGIN_REQUIRED") {
        return reply({ error: "AI use karne ke liye pehle login karein." }, 401);
      }
      if (error.code === "ERR_JWT_EXPIRED") {
        return reply({ error: "Login session expire ho gaya. Dobara login karein." }, 401);
      }
      if (error.code === "ERR_JWS_SIGNATURE_VERIFICATION_FAILED" ||
          error.code === "ERR_JWT_CLAIM_VALIDATION_FAILED") {
        return reply({ error: "Login verification failed. Dobara login karein." }, 401);
      }

      console.error("Raees AI error:", error);
      return reply({ error: "AI service abhi response nahi de rahi. Thori dair baad try karein." }, 500);
    }
  }
};
