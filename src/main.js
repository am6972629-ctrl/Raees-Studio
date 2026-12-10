import { mountTimeline } from './timeline-ui.js'
import { mountAudioTimeline } from './audio-timeline.js'
import { App } from '@capacitor/app'
import { initFirebaseAuth } from './firebase-auth.js'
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

<div id="aiStudioScreen" class="ai-studio-screen" style="display:none">
  <header class="ai-header">
    <button id="aiBackBtn">← Home</button>
    <div><b>✦ AI Studio</b><small>RAEES STUDIO</small></div>
    <span class="ai-status">ONLINE READY</span>
  </header>
  <section class="ai-welcome">
    <small>CREATE SMARTER WITH AI</small>
    <h1>Your AI Creative Studio</h1>
    <p>Powerful AI tools for your videos and photos.</p>
  </section>
  <div class="ai-grid">
    <button class="ai-card" data-ai="captions"><span>💬</span><b>Auto Captions</b><small>Generate video subtitles</small></button>
    <button class="ai-card" data-ai="background"><span>✂️</span><b>Background Remover</b><small>Remove image backgrounds</small></button>
    <button class="ai-card" data-ai="voice"><span>🎙️</span><b>AI Voice Studio</b><small>Convert text into speech</small></button>
    <button class="ai-card" data-ai="enhance"><span>⚡</span><b>AI Video Enhance</b><small>Improve video quality</small></button>
    <button class="ai-card" data-ai="effects"><span>✨</span><b>AI Effects</b><small>Create visual effects</small></button>
    <button class="ai-card" data-ai="script"><span>📝</span><b>AI Script Writer</b><small>Write video scripts</small></button>
    <button class="ai-card" data-ai="video"><span>🎥</span><b>AI Video Generator</b><small>Create videos from text prompts</small></button>
  </div>
  <section class="ai-workspace">
    <h3 id="aiToolTitle">Choose an AI tool</h3>
    <p id="aiToolDescription">Select any tool above to see its workspace.</p>
    <textarea id="aiPrompt" placeholder="Describe what you want to create..."></textarea>
    <div id="aiVideoOptions" hidden style="margin-top:12px">
      <label for="aiVideoDuration">Video Duration</label>
      <select id="aiVideoDuration" style="width:100%;padding:10px;margin:6px 0 12px">
        <option value="4">4 seconds</option>
        <option value="5" selected>5 seconds</option>
        <option value="6">6 seconds</option>
        <option value="7">7 seconds</option>
        <option value="8">8 seconds</option>
        <option value="9">9 seconds</option>
        <option value="10">10 seconds</option>
        <option value="11">11 seconds</option>
        <option value="12">12 seconds</option>
      </select>
      <label for="aiVideoRatio">Video Format</label>
      <select id="aiVideoRatio" style="width:100%;padding:10px;margin:6px 0 12px">
        <option value="16:9">Landscape (16:9)</option>
        <option value="9:16">Portrait (9:16)</option>
        <option value="1:1">Square (1:1)</option>
      </select>
    </div>
    <video id="aiVideoPreview" controls playsinline hidden style="width:100%;max-height:360px;margin-top:12px"></video>
    <a id="aiVideoDownload" hidden target="_blank" rel="noopener" style="display:block;margin-top:12px;color:#c9a7ff">Download Generated Video</a>
    <button id="aiRunBtn">✦ Start AI</button>
    <p id="aiResult">AI service connection will be configured securely in the next stage.</p>
  </section>
</div>

<div id="editorScreen" class="editor-screen" style="display:none">
<header class="topbar">
  <div class="brand"><span>V</span> Raees Studio <small>EDITOR</small></div>
  <button class="home-back" id="homeBtn">⌂ Home</button>
  <select id="exportResolution" class="export-resolution"><option value="source">Original</option><option value="1080">1080p</option><option value="4k">4K</option><option value="8k">8K</option></select>\n  <button class="project-action" id="saveProjectBtn">💾 Save</button>
  <button class="project-action" id="openProjectBtn">📂 Open</button>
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
initFirebaseAuth()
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
  $('editorScreen').style.display = 'flex'
  importVideo()
}
$('editPhotoBtn').onclick = () => alert('Photo Editor will be added soon.')
let videoURL = null
let currentVideoFile = null
let currentAudioFile = null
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
  currentVideoFile = file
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
  const preset = $('filterSelect').value
  const adjustments = [
    `brightness(${Number($('brightness').value) / 100})`,
    `contrast(${Number($('contrast').value) / 100})`,
    `saturate(${Number($('saturation').value) / 100})`
  ].join(' ')

  video.style.filter = `${preset === 'none' ? '' : preset} ${adjustments}`.trim()
}
;['brightness','contrast','saturation'].forEach(id => $(id).oninput = applyFilters)
$('filterSelect').onchange = applyFilters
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
  currentAudioFile = file
  if (audioURL) URL.revokeObjectURL(audioURL)
  audioURL = URL.createObjectURL(file)
  audio.src = audioURL
  audio.load()
  audioTimeline.setSource(file)
  $('audioTrack').textContent = file.name
  say('Audio imported to the separate timeline.')
}
$('audioVolume').oninput = () => audio.volume = $('audioVolume').value / 100
$('removeAudio').onclick = () => {
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
  if (audioURL) URL.revokeObjectURL(audioURL)
  audioURL = null
  currentAudioFile = null
  audioTimeline.setSource(null)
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
  const sourceW = video.videoWidth || 1280
    const sourceH = video.videoHeight || 720
    const resolution = $('exportResolution')?.value || 'source'
    if (resolution === '8k' && !confirm('8K export uses very high memory and may crash on this phone. Continue?')) return
    const longEdge = resolution === '1080' ? 1920 : resolution === '4k' ? 3840 : resolution === '8k' ? 7680 : 0
    const scale = longEdge ? longEdge / Math.max(sourceW, sourceH) : 1
    canvas.width = Math.max(2, Math.round(sourceW * scale))
    canvas.height = Math.max(2, Math.round(sourceH * scale))
    canvas.width -= canvas.width % 2
    canvas.height -= canvas.height % 2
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
    ctx.filter = getComputedStyle(video).filter || 'none'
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

// Extra Multi-Track panel disabled; original Video/Audio timeline retained.
const audioTimeline = mountAudioTimeline({ video, audio, message })

// Local project storage: media files and editing settings.
function openProjectDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('RaeesStudioProjects', 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function mediaReady(media) {
  if (media.readyState >= 1 && Number.isFinite(media.duration)) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      media.removeEventListener('loadedmetadata', ready)
      media.removeEventListener('error', failed)
    }
    const ready = () => { cleanup(); resolve() }
    const failed = () => { cleanup(); reject(new Error('Media file could not be opened.')) }
    media.addEventListener('loadedmetadata', ready)
    media.addEventListener('error', failed)
  })
}

function storedFile(blob, name, type, lastModified) {
  if (!blob) return null
  if (typeof File !== 'undefined' && blob instanceof File) return blob
  return new File([blob], name || 'media', {
    type: type || blob.type || '',
    lastModified: lastModified || Date.now()
  })
}

$('saveProjectBtn').onclick = async () => {
  if (!currentVideoFile) {
    return say('Pehle video import karo, phir project save karo.')
  }

  const defaultName = currentVideoFile.name.replace(/\.[^.]+$/, '') || 'My Project'
  const name = prompt('Project ka naam:', defaultName)
  if (!name || !name.trim()) return

  try {
    say('Project save ho raha hai...')
    const db = await openProjectDB()

    const state = {
      trimIn,
      trimOut,
      currentTime: video.currentTime || 0,
      filterSelect: $('filterSelect').value,
      brightness: $('brightness').value,
      contrast: $('contrast').value,
      saturation: $('saturation').value,
      overlayText: $('overlayText').value,
      textColor: $('textColor').value,
      textSize: $('textSize').value,
      textPosition: $('textPosition').value,
      speedSelect: $('speedSelect').value,
      audioVolume: $('audioVolume').value,
      exportResolution: $('exportResolution').value,
      audioTimeline: audioTimeline.getState()
    }

    const record = {
      id: String(Date.now()) + '-' + Math.random().toString(36).slice(2),
      name: name.trim(),
      updatedAt: Date.now(),
      videoFile: currentVideoFile,
      videoName: currentVideoFile.name,
      videoType: currentVideoFile.type,
      videoLastModified: currentVideoFile.lastModified,
      audioFile: currentAudioFile,
      audioName: currentAudioFile?.name || '',
      audioType: currentAudioFile?.type || '',
      audioLastModified: currentAudioFile?.lastModified || 0,
      state
    }

    await new Promise((resolve, reject) => {
      const tx = db.transaction('projects', 'readwrite')
      tx.objectStore('projects').put(record)
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error || new Error('Save cancelled'))
    })

    db.close()
    say('Project successfully saved: ' + name.trim())
  } catch (error) {
    console.error(error)
    say('Project save nahi hua: ' + error.message)
  }
}

$('openProjectBtn').onclick = async () => {
  try {
    say('Saved projects load ho rahe hain...')
    const db = await openProjectDB()

    const projects = await new Promise((resolve, reject) => {
      const tx = db.transaction('projects', 'readonly')
      const request = tx.objectStore('projects').getAll()
      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })

    db.close()

    projects.sort((a, b) => b.updatedAt - a.updatedAt)
    if (!projects.length) return say('Abhi koi saved project nahi hai.')

    const menu = projects.map((item, i) =>
      (i + 1) + '. ' + item.name + ' — ' +
      new Date(item.updatedAt).toLocaleString()
    ).join('\n')

    const choice = prompt('Open karne ke liye project number likho:\n\n' + menu)
    if (choice === null) return

    const index = Number(choice) - 1
    if (!Number.isInteger(index) || index < 0 || index >= projects.length) {
      return say('Invalid project number.')
    }

    const project = projects[index]
    const state = project.state || {}
    say('Project open ho raha hai...')

    const videoFile = storedFile(
      project.videoFile,
      project.videoName,
      project.videoType,
      project.videoLastModified
    )
    if (!videoFile) throw new Error('Saved video file missing hai.')

    currentVideoFile = videoFile
    if (videoURL) URL.revokeObjectURL(videoURL)
    videoURL = URL.createObjectURL(videoFile)

    $('homeScreen').style.display = 'none'
    $('editorScreen').style.display = 'flex'
    video.style.display = 'block'
    $('empty').style.display = 'none'
    $('videoStatus').textContent = videoFile.name
    $('videoTrack').textContent = videoFile.name

    const videoLoaded = mediaReady(video)
    video.src = videoURL
    video.load()
    await videoLoaded

    trimIn = Math.max(0, Number(state.trimIn) || 0)
    trimOut = Number(state.trimOut) > trimIn
      ? Math.min(Number(state.trimOut), video.duration)
      : video.duration

    $('trimStart').value = trimIn
    $('trimEnd').value = trimOut
    $('duration').textContent = timeFormat(video.duration)

    const audioFile = storedFile(
      project.audioFile,
      project.audioName,
      project.audioType,
      project.audioLastModified
    )

    if (audioFile) {
      currentAudioFile = audioFile
      if (audioURL) URL.revokeObjectURL(audioURL)
      audioURL = URL.createObjectURL(audioFile)

      const audioLoaded = mediaReady(audio)
      audio.src = audioURL
      audio.load()
      audioTimeline.setSource(audioFile)
      await audioLoaded
      if (state.audioTimeline) audioTimeline.setState(state.audioTimeline)
      $('audioTrack').textContent = audioFile.name
    } else {
      currentAudioFile = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioTimeline.setSource(null)
      $('audioTrack').textContent = 'No audio imported'
    }

    for (const id of [
      'filterSelect', 'brightness', 'contrast', 'saturation',
      'overlayText', 'textColor', 'textSize', 'textPosition',
      'speedSelect', 'audioVolume', 'exportResolution'
    ]) {
      if (state[id] !== undefined && $(id)) $(id).value = state[id]
    }

    applyFilters()
    updateText()
    video.playbackRate = Number($('speedSelect').value) || 1
    audio.volume = Number($('audioVolume').value) / 100

    video.currentTime = Math.min(
      Math.max(0, Number(state.currentTime) || trimIn),
      Math.max(0, video.duration - 0.05)
    )

    say('Project successfully opened: ' + project.name)
  } catch (error) {
    console.error(error)
    say('Project open nahi hua: ' + error.message)
  }
}

// Raees Studio Landscape Tool Panel
const editorPanels = [...document.querySelectorAll('.editor-panel')]

function showEditorPanel(index) {
  const requested = editorPanels[index]
  const closeRequested = requested && requested.classList.contains('active-panel')
  const activeIndex = closeRequested ? -1 : index

  editorPanels.forEach((panel, i) => {
    panel.classList.toggle('active-panel', i === activeIndex)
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
  }[activeIndex]

  if (selected) $(selected).classList.add('selected-tool')
}

$('trimTool').onclick = () => {
  showEditorPanel(-1)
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
  showEditorPanel(-1)
  $('audioInput').click()
  say('Choose audio. It will appear below the video timeline.')
}

showEditorPanel(-1)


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


// RAEES_AI_STUDIO_LOGIC
const aiScreen = $('aiStudioScreen')
const homeScreen = $('homeScreen')

function openAIStudio() {
  homeScreen.style.display = 'none'
  $('editorScreen').style.display = 'none'
  aiScreen.style.display = 'block'
}
function closeAIStudio() {
  aiScreen.style.display = 'none'
  homeScreen.style.display = 'block'
}
$('aiBackBtn').onclick = closeAIStudio

const aiTools = {
  captions: ['AI Auto Captions', 'Turn spoken words in a video into subtitles.'],
  background: ['AI Background Remover', 'Remove or replace the background of an image.'],
  voice: ['AI Voice Studio', 'Convert written text into natural speech.'],
  enhance: ['AI Video Enhance', 'Improve video sharpness and visual quality.'],
  effects: ['AI Effects', 'Create AI-powered visual effects for your content.'],
  script: ['AI Script Writer', 'Create scripts for YouTube, Shorts and Reels.'],
  video: ['AI Video Generator', 'Create a video from your text prompt.']
}

document.querySelectorAll('[data-ai]').forEach(btn => {
  btn.onclick = () => {
    const item = aiTools[btn.dataset.ai]
    $('aiToolTitle').textContent = item[0]
    $('aiToolDescription').textContent = item[1]
    $('aiPrompt').placeholder = 'Describe your ' + item[0] + ' request...'
    $('aiResult').textContent = 'Write your prompt and start creating.'
    $('aiVideoOptions').hidden = btn.dataset.ai !== 'video'
    $('aiVideoPreview').hidden = true
    $('aiVideoPreview').removeAttribute('src')
    $('aiVideoDownload').hidden = true
    document.querySelectorAll('.ai-card').forEach(card => card.classList.remove('ai-selected'))
    btn.classList.add('ai-selected')
  }
})

$('aiRunBtn').onclick = async () => {
  const prompt = $('aiPrompt').value.trim()
  if (!prompt) {
    $('aiResult').textContent = 'Please enter your instructions first.'
    return
  }

  const tool = $('aiToolTitle').textContent
  if (tool !== 'AI Script Writer' && tool !== 'AI Video Generator') {
    $('aiResult').textContent = 'This AI tool is coming next.'
    return
  }

  const button = $('aiRunBtn')
  button.disabled = true

  try {
    if (tool === 'AI Script Writer') {
      button.textContent = 'Generating...'
      $('aiResult').textContent = 'Connecting securely to Raees Studio AI...'
      const { runScriptAI } = await import('./ai-service.js')
      const result = await runScriptAI(prompt)
      $('aiResult').textContent = result
    } else {
      button.textContent = 'Starting video...'
      $('aiResult').textContent = 'Submitting your video request...'

      const { createVideoAI, getVideoAIStatus } = await import('./ai-service.js')
      const task = await createVideoAI(
        prompt,
        $('aiVideoDuration').value,
        $('aiVideoRatio').value
      )

      if (!task.video_id) throw new Error('Video task ID nahi mila.')

      $('aiResult').textContent = 'Video task started. Please wait...'

      let completed = false

      for (let attempt = 0; attempt < 60; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 5000))

        button.textContent = 'Creating video...'
        const statusData = await getVideoAIStatus(task.video_id)
        const status = String(statusData.status || 'processing').toLowerCase()

        if (status === 'completed' && statusData.url) {
          $('aiVideoPreview').src = statusData.url
          $('aiVideoPreview').hidden = false
          $('aiVideoDownload').href = statusData.url
          $('aiVideoDownload').hidden = false
          $('aiResult').textContent = 'Your video is ready!'
          completed = true
          break
        }

        if (status === 'failed' || status === 'error') {
          throw new Error('Video generation failed. Please try again.')
        }

        $('aiResult').textContent = 'Video is processing... ' + (attempt + 1) + '/60'
      }

      if (!completed) {
        $('aiResult').textContent = 'Video abhi processing mein hai. Thori dair baad dobara try karein.'
      }
    }
  } catch (error) {
    $('aiResult').textContent = 'AI Error: ' + error.message
  } finally {
    button.disabled = false
    button.textContent = '✦ Start AI'
  }
}

// Open AI Studio from the home screen.
const aiHomeButton = [...document.querySelectorAll('.home-tool')]
  .find(btn => btn.textContent.includes('AI Generator'))
if (aiHomeButton) aiHomeButton.onclick = openAIStudio

const aiNav = [...document.querySelectorAll('.home-nav span')]
  .find(item => item.textContent.includes('AI Lab'))
if (aiNav) aiNav.onclick = openAIStudio

import('./pro-tools.js');

