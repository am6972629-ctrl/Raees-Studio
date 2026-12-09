
import { getTracks, addClip, removeClip, clearTimeline } from './timeline.js'

export function mountTimeline() {
  const section = document.querySelector('.timeline-section')

  if (!section) {
    console.error('Timeline section not found')
    return
  }

  const panel = document.createElement('div')
  panel.id = 'vibex-track-panel'

  panel.innerHTML = `
    <h3>VibeX Multi-Track Timeline</h3>
    <div class="track-actions">
      <button data-add="audio">+ Audio</button>
      <button data-add="text">+ Text</button>
      <button data-add="effects">+ Effect</button>
      <button data-clear="true">Clear All</button>
    </div>
    <div id="vibex-tracks"></div>
  `

  section.appendChild(panel)

  const tracksBox = panel.querySelector('#vibex-tracks')

  function renderTracks() {
    tracksBox.innerHTML = ''

    getTracks().forEach(track => {
      const row = document.createElement('div')
      row.className = 'vibex-track'

      const clips = track.clips.map(clip => `
        <div class="vibex-clip">
          ${clip.name} (${clip.duration}s)
          <button data-remove="${track.id}:${clip.id}">×</button>
        </div>
      `).join('')

      row.innerHTML = `<strong>${track.name}</strong>${clips || '<span>Empty</span>'}`
      tracksBox.appendChild(row)
    })
  }

  panel.addEventListener('click', event => {
    const addType = event.target.dataset.add

    if (addType) {
      const names = {
        audio: 'New Audio',
        text: 'New Text',
        effects: 'New Effect'
      }

      addClip(addType, names[addType], 5)
      renderTracks()
    }

    if (event.target.dataset.clear) {
      clearTimeline()
      renderTracks()
    }

    const remove = event.target.dataset.remove

    if (remove) {
      const [trackId, clipId] = remove.split(':')
      removeClip(trackId, Number(clipId))
      renderTracks()
    }
  })

  renderTracks()
}

