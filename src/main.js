import { mountTimeline } from './timeline-ui.js'
import { App } from '@capacitor/app'
import './style.css'

document.querySelector('#app').innerHTML = `
<div id="homeScreen" class="home-screen">
  <header class="home-header">
    <div class="home-brand"><span>R</span> Raees Studio</div>
    <div class="home-tagline">Create Without Limits</div>
  </header>
  <div class="home-search"><span>⌕</span><input id="homeSearch" placeholder="Search tools and projects..."></div>
  <section class="welcome">
    <div><small>WELCOME TO</small><h1>Raees Studio</h1><p>Your creativity. Your studio.</p></div>
    <div class="welcome-icon">✦</div>
  </section>
  <div class="home-primary">
    <button id="newVideoBtn" class="home-main-card"><span>＋</span><b>New Video</b><small>Start editing a video</small></button>
    <button id="editPhotoBtn" class="home-main-card photo-card"><span>▧</span><b>Edit Photo</b><small>Photo tools coming soon</small></button>
  </div>
  <h3 class="home-heading">CREATE & EDIT</h3>
  <div class="home-grid">
    <button class="home-tool"><span>🎞️</span>Post Template</button>
    <button class="home-tool"><span>✂️</span>AutoCut</button>
    <button class="home-tool"><span>✨</span>Retouch</button>
    <button class="home-tool"><span>🤖</span>AI Generator</button>
    <button class="home-tool"><span>🖼️</span>Photo Tools</button>
    <button class="home-tool"><span>📹</span>Shoot & Record</button>
    <button class="home-tool"><span>⚡</span>Auto Enhance</button>
    <button class="home-tool"><span>🎨</span>Cover Maker</button>
    <button class="home-tool"><span>💬</span>Auto Captions</button>
    <button class="home-tool"><span>✂</span>Remove BG</button>
    <button class="home-tool"><span>🌌</span>AI Photo Editor</button>
    <button class="home-tool"><span>🚀</span>Space</button>
  </div>
  <h3 class="home-heading">RECENT PROJECTS</h3>
  <div class="recent-project"><span>🎬</span><div><b>No projects yet</b><small>Your edited videos will appear here.</small></div></div>
  <nav class="home-nav"><span class="active">⌂<small>Edit</small></span><span>▦<small>Templates</small></span><span>✦<small>AI Lab</small></span><span>▤<small>Projects</small></span><span>♧<small>Me</small></span></nav>
</div>
<div id="editorScreen" class="editor-screen" style="display:none">
<header class="topbar">
  <div class="brand"><span>V</span> Raees Studio <small>EDITOR</small></div>
  <button class="home-back" id="homeBtn">⌂ Home</button>
  <button class="export" id="exportBtn">Export WebM</button>
</header>
<main>
<section class="preview-section">
  <div class="section-heading"><span>VIDEO PREVIEW</span><span id="videoStatus">No video selected</span></div>
  <div class="preview" id="preview">
    <div class="empty" id="empty">
      <div class="play-icon">▶</div>
      <h2>Your creativity starts here</h2>
      <p>Import a video to begin editing</p>
      <button class="import-btn" id="importBtn">＋ Import Video</button>
    </div>
    <video id="video" playsinline></video>
    <div id="textOverlay"></div>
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
  <div class="section-heading"><span>EDITING TIMELINE</span><span>Raees Studio</span></div>
  <div class="timeline">
    <div class="track-label">VIDEO</div>
    <div class="track" id="videoTrack">Your video will appear here</div>
    <div class="track-label">AUDIO</div>
    <div class="track audio-track" id="audioTrack">No audio imported</div>
  </div>
</section>
<section class="tools-section">
  <div class="section-heading">EDITING TOOLS</div>
  <div class="tools">
    <button id="addVideo">🎬<span>Video</span></button>
    <button id="trimTool">✂️<span>Edit</span></button>
    <button id="audioTool">🎵<span>Audio</span></button>
    <button id="textTool">T<span>Text</span></button>
    <button id="effectsTool">✨<span>Effects</span></button>
    <button id="overlayTool">▧<span>Overlay</span></button>
    <button id="captionsTool">CC<span>Captions</span></button>
    <button id="filterTool">◐<span>Filters</span></button>
    <button id="speedTool">⏩<span>Speed</span></button>
  </div>
  <p class="tool-message" id="message">Import a video to get started.</p>
</section>

<section class="editor-panel">
  <h3>✂️ Trim Video</h3>
  <label>Start time (seconds)</label>
  <input id="trimStart" type="number" min="0" step="0.1" value="0">
  <label>End time (seconds)</label>
  <input id="trimEnd" type="number" min="0" step="0.1" value="0">
  <button id="applyTrim">Apply Trim</button>
  <button id="resetTrim">Reset Trim</button>
</section>

<section class="editor-panel">
  <h3>◐ Filters</h3>
  <select id="filterSelect">
    <option value="none">Original</option>
    <option value="grayscale(1)">Black & White</option>
    <option value="sepia(1)">Sepia</option>
    <option value="brightness(1.3) contrast(1.1)">Bright</option>
    <option value="contrast(1.5)">High Contrast</option>
    <option value="saturate(1.8)">Vivid</option>
    <option value="blur(2px)">Blur</option>
    <option value="hue-rotate(90deg)">Color Shift</option>
    <option value="saturate(.5) contrast(1.2)">Cinematic</option>
  </select>
  <label>Brightness</label><input id="brightness" type="range" min="50" max="200" value="100">
  <label>Contrast</label><input id="contrast" type="range" min="50" max="200" value="100">
  <label>Saturation</label><input id="saturation" type="range" min="0" max="200" value="100">
  <button id="resetFilters">Reset Filters</button>
</section>

<section class="editor-panel">
  <h3> T Text & Subtitles</h3>
  <input id="overlayText" placeholder="Write text on video">
  <label>Text size</label><input id="textSize" type="range" min="14" max="60" value="30">
  <label>Text color</label><input id="textColor" type="color" value="#ffffff">
  <select id="textPosition">
    <option value="bottom">Bottom</option>
    <option value="center">Center</option>
    <option value="top">Top</option>
  </select>
  <button id="clearText">Clear Text</button>
</section>

<section class="editor-panel">
  <h3>⏩ Playback Speed</h3>
  <select id="speedSelect">
    <option value=".25">0.25x</option>
    <option value=".5">0.5x</option>
    <option value=".75">0.75x</option>
    <option value="1" selected>1x Normal</option>
    <option value="1.25">1.25x</option>
    <option value="1.5">1.5x</option>
    <option value="2">2x</option>
  </select>
</section>

<section class="editor-panel">
  <h3>🎵 Audio Studio</h3>
  <input type="file" id="audioInput" accept="audio/*">
  <audio id="audioPlayer" controls></audio>
  <label>Audio Volume</label>
  <input id="audioVolume" type="range" min="0" max="100" value="100">
  <button id="removeAudio">Remove Audio</button>
</section>
</main>
<footer>Raees Studio Editor · Create Without Limits</footer>
</div>
`

const $ = id => document.getElementById(id)
const video = $('video')
const audio = $('audioPlayer')
const message = $('message')

const showHome = () => {
  $('editorScreen').style.display = 'none'
  $('homeScreen').style.display = 'block'
}

$('homeBtn').onclick = showHome

App.addListener('backButton', () => {
  if ($('editorScreen').style.display !== 'none') {
    showHome()
  } else {
    App.exitApp()
  }
})

$('newVideoBtn').onclick = () => {
  $('homeScreen').style.display = 'none'
  $('editorScreen').style.display = 'block'
  importVideo()
}
$('editPhotoBtn').onclick = () => alert('Photo Editor will be added soon.')
let videoURL = null
let audioURL = null
let trimIn = 0
let trimOut = 0
let textValue = ''

function say(value) { message.textContent = value }
function timeFormat(n) {
  if (!Number.isFinite(n)) return '00:00'
  return String(Math.floor(n/60)).padStart(2,'0') + ':' + String(Math.floor(n%60)).padStart(2,'0')
}

function importVideo() { $('fileInput').click() }
$('importBtn').onclick = importVideo
$('addVideo').onclick = importVideo

$('fileInput').onchange = () => {
  const file = $('fileInput').files[0]
  if (!file) return
  if (videoURL) URL.revokeObjectURL(videoURL)
  videoURL = URL.createObjectURL(file)
  video.src = videoURL
  video.style.display = 'block'
  $('empty').style.display = 'none'
  $('videoStatus').textContent = file.name
  $('videoTrack').textContent = file.name
  say('Video imported successfully.')
}

video.onloadedmetadata = () => {
  trimIn = 0
  trimOut = video.duration
  $('duration').textContent = timeFormat(video.duration)
  $('trimStart').value = 0
  $('trimEnd').value = video.duration.toFixed(1)
}

video.ontimeupdate = () => {
  $('currentTime').textContent = timeFormat(video.currentTime)
  if (video.duration) $('seek').value = video.currentTime / video.duration * 100
  if (trimOut && video.currentTime >= trimOut && !video.paused) {
    video.pause()
    video.currentTime = trimOut
  }
}

$('playBtn').onclick = () => {
  if (!video.src) return say('Import a video first.')
  if (video.paused) {
    if (video.currentTime < trimIn || video.currentTime >= trimOut) video.currentTime = trimIn
    video.play()
  } else video.pause()
}
video.onplay = () => $('playBtn').textContent = 'Ⅱ'
video.onpause = () => $('playBtn').textContent = '▶'
$('seek').oninput = () => {
  if (video.duration) video.currentTime = video.duration * $('seek').value / 100
}

$('trimTool').onclick = () => {
  $('trimStart').scrollIntoView({behavior:'smooth'})
  say('Set start and end time, then press Apply Trim.')
}
$('applyTrim').onclick = () => {
  if (!video.src) return say('Import a video first.')
  const a = Number($('trimStart').value)
  const b = Number($('trimEnd').value)
  if (a < 0 || b <= a || b > video.duration) return say('Invalid trim range.')
  trimIn = a
  trimOut = b
  video.currentTime = a
  say('Trim range applied.')
}
$('resetTrim').onclick = () => {
  if (!video.src) return
  trimIn = 0
  trimOut = video.duration
  $('trimStart').value = 0
  $('trimEnd').value = video.duration
  say('Trim reset.')
}

function applyFilters() {
  video.style.filter =
    `brightness(${$('brightness').value}%) contrast(${$('contrast').value}%) saturate(${$('saturation').value}%)`
}
;['brightness','contrast','saturation'].forEach(id => $(id).oninput = applyFilters)
$('filterSelect').onchange = () => {
  video.style.filter = $('filterSelect').value
}
$('resetFilters').onclick = () => {
  $('brightness').value = 100
  $('contrast').value = 100
  $('saturation').value = 100
  $('filterSelect').value = 'none'
  video.style.filter = 'none'
  say('Filters reset.')
}
$('filterTool').onclick = () => {
  $('filterSelect').scrollIntoView({behavior:'smooth'})
  say('Choose a filter or adjust sliders.')
}

function updateText() {
  const el = $('textOverlay')
  textValue = $('overlayText').value
  el.textContent = textValue
  el.style.color = $('textColor').value
  el.style.fontSize = $('textSize').value + 'px'
  el.style.display = textValue ? 'block' : 'none'
  el.className = $('textPosition').value
}
;['overlayText','textColor','textSize','textPosition'].forEach(id => {
  $(id).oninput = updateText
})
$('textTool').onclick = () => {
  $('overlayText').scrollIntoView({behavior:'smooth'})
  say('Add your text or subtitle.')
}
$('clearText').onclick = () => {
  $('overlayText').value = ''
  updateText()
  say('Text cleared.')
}

$('speedSelect').onchange = () => {
  video.playbackRate = Number($('speedSelect').value)
  say('Playback speed changed.')
}
$('speedTool').onclick = () => {
  $('speedSelect').scrollIntoView({behavior:'smooth'})
  say('Choose playback speed.')
}

$('audioTool').onclick = () => $('audioInput').click()
$('audioInput').onchange = () => {
  const file = $('audioInput').files[0]
  if (!file) return
  if (audioURL) URL.revokeObjectURL(audioURL)
  audioURL = URL.createObjectURL(file)
  audio.src = audioURL
  $('audioTrack').textContent = file.name
  say('Audio imported. Play it using the audio controls.')
}
$('audioVolume').oninput = () => audio.volume = $('audioVolume').value / 100
$('removeAudio').onclick = () => {
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
  if (audioURL) URL.revokeObjectURL(audioURL)
  audioURL = null
  $('audioTrack').textContent = 'No audio imported'
  say('Audio removed.')
}

$('exportBtn').onclick = async () => {
  if (!video.src) return say('Import a video first.')
  if (!window.MediaRecorder || !video.captureStream) {
    return say('Video export is not supported by this browser.')
  }
  if (video.paused) {
    video.currentTime = trimIn
  }
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth || 1280
  canvas.height = video.videoHeight || 720
  const ctx = canvas.getContext('2d')
  const stream = canvas.captureStream(30)
  try {
    video.captureStream().getAudioTracks().forEach(t => stream.addTrack(t))
  } catch(e) {}
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9' : 'video/webm'
  const chunks = []
  const recorder = new MediaRecorder(stream,{mimeType:mime})
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
  recorder.onstop = () => {
    const blob = new Blob(chunks,{type:'video/webm'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'Raees Studio-Export.webm'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url),30000)
    stream.getTracks().forEach(t => t.stop())
    say('WebM export completed.')
    $('exportBtn').textContent = 'Export WebM'
  }
  recorder.start()
  $('exportBtn').textContent = 'Exporting...'
  say('Recording export. Keep this page open.')
  await video.play()
  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.filter = video.style.filter || 'none'
    ctx.drawImage(video,0,0,canvas.width,canvas.height)
    ctx.filter = 'none'
    const overlay = $('textOverlay')
    if (overlay.textContent) {
      ctx.fillStyle = overlay.style.color || 'white'
      ctx.font = `bold ${parseInt(overlay.style.fontSize)||30}px Arial`
      ctx.textAlign = 'center'
      const y = overlay.classList.contains('top') ? 60 :
        overlay.classList.contains('center') ? canvas.height/2 : canvas.height-40
      ctx.fillText(overlay.textContent,canvas.width/2,y)
    }
    if (video.currentTime >= trimOut || video.ended) {
      video.pause()
      if (recorder.state === 'recording') recorder.stop()
      return
    }
    requestAnimationFrame(draw)
  }
  draw()
}

mountTimeline()

// Raees Studio Landscape Tool Panel
const editorPanels = [...document.querySelectorAll('.editor-panel')]

function showEditorPanel(index) {
  editorPanels.forEach((panel, i) => {
    panel.classList.toggle('active-panel', i === index)
  })

  document.querySelectorAll('.tools button').forEach(btn => {
    btn.classList.remove('selected-tool')
  })

  const selected = {
    0: 'trimTool',
    1: 'filterTool',
    2: 'textTool',
    3: 'speedTool',
    4: 'audioTool'
  }[index]

  if (selected) $(selected).classList.add('selected-tool')
}

$('trimTool').onclick = () => {
  showEditorPanel(0)
  say('Trim settings selected.')
}

$('filterTool').onclick = () => {
  showEditorPanel(1)
  say('Filter settings selected.')
}

$('textTool').onclick = () => {
  showEditorPanel(2)
  say('Text settings selected.')
}

$('speedTool').onclick = () => {
  showEditorPanel(3)
  say('Speed settings selected.')
}

$('audioTool').onclick = () => {
  showEditorPanel(4)
  $('audioInput').click()
  say('Audio settings selected.')
}

showEditorPanel(0)


/* Bottom toolbar actions */
$('effectsTool').onclick = () => {
  showEditorPanel(1)
  say('Effects: choose a visual filter.')
}
$('overlayTool').onclick = () => {
  showEditorPanel(2)
  say('Overlay: add text overlay to your video.')
}
$('captionsTool').onclick = () => {
  showEditorPanel(2)
  say('Captions: add subtitle text.')
}
