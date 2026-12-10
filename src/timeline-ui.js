import {
  getTracks,
  addClip,
  removeClip,
  clearTimeline,
  moveClip,
  trimClip,
  splitClip
} from './timeline.js'

export function mountTimeline() {
  const section = document.querySelector('.timeline-section')
  if (!section || document.querySelector('#vibex-track-panel')) return

  const panel = document.createElement('div')
  panel.id = 'vibex-track-panel'

  panel.innerHTML = `
    <h3>Raees Studio Multi-Track Timeline</h3>
    <div class="track-actions">
      <button data-add="audio">+ Audio</button>
      <button data-add="text">+ Text</button>
      <button data-add="effects">+ Effect</button>
      <button data-clear="true">Clear All</button>
    </div>
    <div style="display:flex;gap:8px;margin:10px 0">
      <button data-split="true">✂ Split Selected</button>
      <button data-delete="true">Delete Selected</button>
    </div>
    <div id="vibex-tracks"></div>
    <small>Drag clips to move • Drag edges to trim • Select a clip to split</small>
  `

  section.appendChild(panel)

  const tracksBox = panel.querySelector('#vibex-tracks')
  let selected = null
  const scale = 24

  function renderTracks() {
    tracksBox.innerHTML = ''

    getTracks().forEach(track => {
      const row = document.createElement('div')
      row.className = 'vibex-track'
      row.style.cssText = 'display:flex;align-items:center;gap:8px;margin:10px 0;min-height:58px;'

      const name = document.createElement('strong')
      name.textContent = track.name
      name.style.cssText = 'min-width:75px;font-size:12px;'

      const lane = document.createElement('div')
      lane.style.cssText = 'position:relative;flex:1;min-width:220px;height:52px;background:#20232b;border-radius:6px;overflow-x:auto;'

      const content = document.createElement('div')
      content.style.cssText = 'position:relative;height:52px;min-width:100%;'

      track.clips.forEach(clip => {
        const item = document.createElement('div')
        item.className = 'vibex-clip'
        item.dataset.track = track.id
        item.dataset.clip = clip.id
        item.style.cssText = `
          position:absolute;left:${clip.start * scale}px;
          top:5px;width:${Math.max(45, clip.duration * scale)}px;
          height:42px;background:${selected?.clipId === clip.id && selected?.trackId === track.id ? '#1677ff' : '#635bdb'};
          border:2px solid ${selected?.clipId === clip.id && selected?.trackId === track.id ? '#fff' : '#aaa'};
          border-radius:6px;box-sizing:border-box;color:white;
          display:flex;align-items:center;justify-content:space-between;
          font-size:11px;overflow:hidden;touch-action:none;
        `

        const left = document.createElement('span')
        left.textContent = '◀'
        left.dataset.edge = 'left'
        left.style.cssText = 'padding:8px 5px;cursor:ew-resize;'

        const label = document.createElement('span')
        label.textContent = `${clip.name} ${clip.duration.toFixed(1)}s`
        label.style.cssText = 'flex:1;text-align:center;overflow:hidden;white-space:nowrap;'

        const right = document.createElement('span')
        right.textContent = '▶'
        right.dataset.edge = 'right'
        right.style.cssText = 'padding:8px 5px;cursor:ew-resize;'

        item.append(left, label, right)
        content.appendChild(item)
      })

      content.style.width = Math.max(220, ...track.clips.map(c => (c.start + c.duration) * scale + 30)) + 'px'
      lane.appendChild(content)
      row.append(name, lane)
      tracksBox.appendChild(row)
    })
  }

  let gesture = null

  tracksBox.addEventListener('pointerdown', event => {
    const item = event.target.closest('.vibex-clip')
    if (!item) return

    const trackId = item.dataset.track
    const clipId = Number(item.dataset.clip)
    const track = getTracks().find(t => t.id === trackId)
    const clip = track?.clips.find(c => c.id === clipId)
    if (!clip) return

    selected = { trackId, clipId }

    gesture = {
      trackId,
      clipId,
      startX: event.clientX,
      originalStart: clip.start,
      originalDuration: clip.duration,
      edge: event.target.dataset.edge || 'move'
    }

    item.setPointerCapture(event.pointerId)
    renderTracks()
  })

  tracksBox.addEventListener('pointermove', event => {
    if (!gesture) return

    const delta = (event.clientX - gesture.startX) / scale

    if (gesture.edge === 'move') {
      moveClip(
        gesture.trackId,
        gesture.clipId,
        Math.max(0, gesture.originalStart + delta)
      )
    } else if (gesture.edge === 'right') {
      trimClip(
        gesture.trackId,
        gesture.clipId,
        'right',
        Math.max(0.1, gesture.originalDuration + delta)
      )
    } else {
      trimClip(
        gesture.trackId,
        gesture.clipId,
        'left',
        Math.max(0, gesture.originalStart + delta)
      )
    }

    renderTracks()
  })

  const stopGesture = () => {
    if (!gesture) return
    gesture = null
    renderTracks()
  }

  tracksBox.addEventListener('pointerup', stopGesture)
  tracksBox.addEventListener('pointercancel', stopGesture)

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
      selected = null
      renderTracks()
    }

    if (event.target.dataset.delete && selected) {
      removeClip(selected.trackId, selected.clipId)
      selected = null
      renderTracks()
    }

    if (event.target.dataset.split && selected) {
      const track = getTracks().find(t => t.id === selected.trackId)
      const clip = track?.clips.find(c => c.id === selected.clipId)

      if (clip) {
        const result = splitClip(
          selected.trackId,
          selected.clipId,
          clip.start + clip.duration / 2
        )
        if (result) selected = { trackId: selected.trackId, clipId: result.id }
      }
      renderTracks()
    }
  })

  renderTracks()
}
