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

    const isScriptRoute = url.pathname === "/api/ai/script" && request.method === "POST";
    const isVideoCreateRoute = url.pathname === "/api/ai/video" && request.method === "POST";
    const isVideoStatusRoute = url.pathname === "/api/ai/video/status" && request.method === "GET";

    if (!isScriptRoute && !isVideoCreateRoute && !isVideoStatusRoute) {
      return reply({ error: "Endpoint not found or method not allowed." }, 404);
    }

    try {
      if (isVideoCreateRoute || isVideoStatusRoute) {
        if (!env.FIREBASE_PROJECT_ID || !env.AGNES_API_KEY) {
          return reply({ error: "Video AI configuration incomplete." }, 503);
        }

        await verifyUser(request, env.FIREBASE_PROJECT_ID);

        if (isVideoCreateRoute) {
          const body = await request.json();
          const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
          const seconds = ["4", "5", "6", "7", "8", "9", "10", "11", "12"].includes(String(body.seconds))
            ? String(body.seconds) : "5";
          const aspectRatio = ["16:9", "9:16", "1:1"].includes(body.aspect_ratio)
            ? body.aspect_ratio : "16:9";

          if (!prompt) return reply({ error: "Video prompt likhein." }, 400);
          if (prompt.length > 2000) return reply({ error: "Video prompt maximum 2000 characters ka ho sakta hai." }, 413);

          const providerResponse = await fetch("https://apihub.agnes-ai.com/v1/videos", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${env.AGNES_API_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "agnes-video-2.5-flash",
              prompt,
              mode: "text",
              seconds,
              size: "720P",
              aspect_ratio: aspectRatio,
              n: 1
            })
          });

          const data = await providerResponse.json().catch(() => ({}));

          if (!providerResponse.ok) {
            const providerError = JSON.stringify(data).slice(0, 1200);
            const retryAfter = providerResponse.headers.get("Retry-After");

            console.error("Agnes video create failed:", JSON.stringify({
              status: providerResponse.status,
              retryAfter,
              body: providerError
            }));

            return reply({
              error: "Agnes API error (" + providerResponse.status + "). Please try again later.",
              retry_after: retryAfter
            }, providerResponse.status === 503 ? 503 : 502);
          }

          const videoId = data.video_id || data.data?.video_id || data.task_id || data.data?.task_id || data.id;

          if (!videoId) {
            console.error("Agnes response missing video ID");
            return reply({ error: "Video task ID nahi mila. Dobara try karein." }, 502);
          }

          return reply({ ok: true, video_id: String(videoId), status: data.status || "processing" });
        }

        const videoId = url.searchParams.get("video_id") || "";
        if (!videoId || videoId.length > 200) {
          return reply({ error: "Valid video ID required." }, 400);
        }

        const statusUrl = new URL("https://apihub.agnes-ai.com/agnesapi");
        statusUrl.searchParams.set("video_id", videoId);
        statusUrl.searchParams.set("model_name", "agnes-video-2.5-flash");

        const providerResponse = await fetch(statusUrl, {
          headers: { "Authorization": `Bearer ${env.AGNES_API_KEY}` }
        });
        const data = await providerResponse.json().catch(() => ({}));

        if (!providerResponse.ok) {
          console.error("Agnes video status failed:", providerResponse.status);
          return reply({ error: "Video status check nahi ho saka." }, 502);
        }

        return reply({
          ok: true,
          status: data.status || data.data?.status || "processing",
          url: data.url || data.data?.url || data.result?.url || null
        });
      }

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
        max_tokens: 2500,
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
