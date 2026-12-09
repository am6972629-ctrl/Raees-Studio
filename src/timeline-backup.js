let nextId = 1

const tracks = [
  { id: 'video', name: 'VIDEO', type: 'video', clips: [] },
  { id: 'overlay', name: 'OVERLAY', type: 'video', clips: [] },
  { id: 'audio', name: 'AUDIO', type: 'audio', clips: [] },
  { id: 'text', name: 'TEXT', type: 'text', clips: [] },
  { id: 'effects', name: 'EFFECTS', type: 'effect', clips: [] }
]

export function getTracks() {
  return tracks
}

export function addClip(trackId, name, duration = 5) {
  const track = tracks.find(t => t.id === trackId)
  if (!track) return null

  const clip = {
    id: nextId++,
    name,
    start: 0,
    duration: Math.max(0.1, Number(duration) || 5)
  }

  track.clips.push(clip)
  return clip
}

export function removeClip(trackId, clipId) {
  const track = tracks.find(t => t.id === trackId)
  if (!track) return false

  const index = track.clips.findIndex(c => c.id === clipId)
  if (index === -1) return false

  track.clips.splice(index, 1)
  return true
}

export function moveClip(trackId, clipId, newStart) {
  const track = tracks.find(t => t.id === trackId)
  const clip = track?.clips.find(c => c.id === clipId)

  if (!clip) return false

  clip.start = Math.max(0, Number(newStart) || 0)
  return true
}

export function clearTimeline() {
  tracks.forEach(track => track.clips.splice(0))
}
