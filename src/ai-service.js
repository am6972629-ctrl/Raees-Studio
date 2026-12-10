import { getCurrentIdToken } from './firebase-auth.js'

// Replace this with your deployed Cloudflare Worker URL.
const AI_API_BASE = 'https://raees-studio-ai.am6972629.workers.dev'

export async function runScriptAI(prompt) {
  if (AI_API_BASE.includes('YOUR-WORKER-URL')) {
    throw new Error('Cloudflare AI backend URL abhi configure nahi hua.')
  }

  const token = await getCurrentIdToken()
  const response = await fetch(`${AI_API_BASE}/api/ai/script`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ prompt, language: 'Urdu' })
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || `AI server error (${response.status})`)
  }

  const result = data.result
  if (typeof result === 'string') return result
  if (result && typeof result === 'object') {
    return result.response || result.text || JSON.stringify(result, null, 2)
  }
  return 'AI ne empty response diya.'
}

export async function createVideoAI(prompt, seconds = "5", aspectRatio = "16:9") {
  const token = await getCurrentIdToken();

  const response = await fetch(`${AI_API_BASE}/api/ai/video`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      prompt,
      seconds: String(seconds),
      aspect_ratio: aspectRatio
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Video server error (${response.status})`);
  }
  return data;
}

export async function getVideoAIStatus(videoId) {
  const token = await getCurrentIdToken();

  const response = await fetch(
    `${AI_API_BASE}/api/ai/video/status?video_id=${encodeURIComponent(videoId)}`,
    {
      headers: { Authorization: `Bearer ${token}` }
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Status error (${response.status})`);
  }
  return data;
}
