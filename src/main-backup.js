import { mountTimeline } from "./timeline-ui.js"
import './style.css'

document.querySelector('#app').innerHTML = `
  <header class="topbar">
    <div class="brand"><span>V</span> VibeX <small>EDITOR</small></div>
    <button class="export" id="exportBtn">Export</button>
  </header>

  <main>
    <section class="preview-section">
      <div class="section-heading">
        <span>VIDEO PREVIEW</span>
        <span id="videoStatus">No video selected</span>
      </div>

      <div class="preview" id="preview">
        <div class="empty">
          <div class="play-icon">▶</div>
          <h2>Your creativity starts here</h2>
          <p>Import a video to begin editing</p>
          <button class="import-btn" id="importBtn">＋ Import Video</button>
        </div>
        <video id="video" playsinline></video>
      </div>

      <input type="file" id="fileInput" accept="video/*" hidden>

      <div class="play-controls">
        <button id="playBtn">▶</button>
        <span id="currentTime">00:00</span>
        <input id="seek" type="range" min="0" max="100" value="0">
        <span id="duration">00:00</span>
      </div>
    </section>

    <section class="timeline-section">
      <div class="section-heading">
        <span>EDITING TIMELINE</span>
        <span>VibeX Studio</span>
      </div>
      <div class="timeline">
        <div class="track-label">VIDEO</div>
        <div class="track" id="videoTrack">Your video will appear here</div>
        <div class="track-label">AUDIO</div>
        <div class="track audio-track">＋ Add audio (coming next)</div>
      </div>
    </section>

    <section class="tools-section">
      <div class="section-heading">EDITING TOOLS</div>
      <div class="tools">
        <button id="addVideo">🎬<span>Video</span></button>
        <button id="trimTool">✂️<span>Trim</span></button>
        <button id="audioTool">🎵<span>Audio</span></button>
        <button id="textTool">T<span>Text</span></button>
        <button id="filterTool">◐<span>Filters</span></button>
        <button id="speedTool">⏩<span>Speed</span></button>
      </div>
      <p class="tool-message" id="message">Import a video to get started.</p>
    </section>
  </main>

  <footer>VibeX Editor · Create Without Limits</footer>
`

const video = document.querySelector('#video')
const fileInput = document.querySelector('#fileInput')
const preview = document.querySelector('#preview')
const seek = document.querySelector('#seek')
const playBtn = document.querySelector('#playBtn')
const message = document.querySelector('#message')

function timeFormat(seconds) {
  if (!Number.isFinite(seconds)) return '00:00'
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function importVideo() {
  fileInput.click()
}

document.querySelector('#importBtn').onclick = importVideo
document.querySelector('#addVideo').onclick = importVideo

fileInput.onchange = () => {
  const file = fileInput.files[0]
  if (!file) return

  if (video.src) URL.revokeObjectURL(video.src)

  video.src = URL.createObjectURL(file)
  video.style.display = 'block'
  preview.querySelector('.empty').style.display = 'none'

  document.querySelector('#videoStatus').textContent = file.name
  document.querySelector('#videoTrack').textContent = file.name
  message.textContent = 'Video imported successfully.'
}

video.onloadedmetadata = () => {
  document.querySelector('#duration').textContent = timeFormat(video.duration)
}

video.ontimeupdate = () => {
  document.querySelector('#currentTime').textContent = timeFormat(video.currentTime)
  if (video.duration) seek.value = (video.currentTime / video.duration) * 100
}

playBtn.onclick = () => {
  if (!video.src) {
    message.textContent = 'Please import a video first.'
    return
  }
  if (video.paused) {
    video.play()
    playBtn.textContent = 'Ⅱ'
  } else {
    video.pause()
    playBtn.textContent = '▶'
  }
}

video.onplay = () => playBtn.textContent = 'Ⅱ'
video.onpause = () => playBtn.textContent = '▶'

seek.oninput = () => {
  if (video.duration) video.currentTime = (seek.value / 100) * video.duration
}

document.querySelector('#exportBtn').onclick = () => {
  message.textContent = 'Video export feature will be added in a later step.'
}

document.querySelector('#trimTool').onclick = () => {
  message.textContent = 'Trim controls are coming in the next development stage.'
}

document.querySelector('#audioTool').onclick = () => {
  message.textContent = 'Audio editing is coming next.'
}

document.querySelector('#textTool').onclick = () => {
  message.textContent = 'Text and subtitles are coming next.'
}

document.querySelector('#filterTool').onclick = () => {
  message.textContent = 'Video filters are coming next.'
}

document.querySelector('#speedTool').onclick = () => {
  message.textContent = 'Playback speed controls are coming next.'
}
mountTimeline()
