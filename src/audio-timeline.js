export function mountAudioTimeline({ video, audio, message }) {
  const section = document.querySelector('.timeline-section');
  if (!section) throw new Error('Timeline section not found');

  const panel = document.createElement('div');
  panel.id = 'raees-audio-timeline';
  panel.innerHTML = `
    <div class="rat-heading">
      <b>♫ AUDIO TRACK</b>
      <span id="ratDuration">No audio</span>
    </div>
    <div class="rat-buttons">
      <button data-action="split">✂ Split at Playhead</button>
      <button data-action="delete">Delete Clip</button>
    </div>
    <div class="rat-scroll">
      <div class="rat-lane">
        <div class="rat-playhead"></div>
        <div class="rat-empty">Import audio to create a clip</div>
      </div>
    </div>
    <small class="rat-help">Select clip • Drag to move • Drag edges to trim</small>
  `;
  section.appendChild(panel);

  const lane = panel.querySelector('.rat-lane');
  const scroll = panel.querySelector('.rat-scroll');
  const playhead = panel.querySelector('.rat-playhead');
  const durationLabel = panel.querySelector('#ratDuration');

  const scale = 42;
  let clips = [];
  let selected = null;
  let sourceName = '';
  let sourceDuration = 0;
  let nextId = 1;
  let gesture = null;

  const say = text => {
    if (message) message.textContent = text;
  };

  function render() {
    lane.querySelectorAll('.rat-clip,.rat-empty').forEach(e => e.remove());

    const total = Math.max(
      10,
      video.duration || 0,
      ...clips.map(c => c.start + c.duration)
    );

    lane.style.width = Math.max(scroll.clientWidth, total * scale + 30) + 'px';

    if (!clips.length) {
      const empty = document.createElement('div');
      empty.className = 'rat-empty';
      empty.textContent = 'Import audio to create a clip';
      lane.appendChild(empty);
    }

    clips.forEach(clip => {
      const el = document.createElement('div');
      el.className = 'rat-clip' + (selected === clip.id ? ' selected' : '');
      el.dataset.id = clip.id;
      el.style.left = (clip.start * scale) + 'px';
      el.style.width = Math.max(42, clip.duration * scale) + 'px';

      const left = document.createElement('span');
      left.className = 'rat-edge';
      left.dataset.edge = 'left';
      left.textContent = '⋮';

      const title = document.createElement('span');
      title.className = 'rat-title';
      title.textContent = sourceName + '  ' + clip.duration.toFixed(1) + 's';

      const right = document.createElement('span');
      right.className = 'rat-edge';
      right.dataset.edge = 'right';
      right.textContent = '⋮';

      el.append(left, title, right);
      lane.appendChild(el);
    });

    updatePlayhead();
  }

  function updatePlayhead() {
    playhead.style.left = (video.currentTime * scale) + 'px';
  }

  function setSource(file) {
    clips = [];
    selected = null;

    if (!file) {
      sourceName = '';
      sourceDuration = 0;
      audio.pause();
      durationLabel.textContent = 'No audio';
      render();
      return;
    }

    sourceName = file.name || 'Audio';

    const ready = () => {
      sourceDuration = Number(audio.duration) || 0;

      if (sourceDuration > 0) {
        const clip = {
          id: nextId++,
          start: 0,
          duration: sourceDuration,
          sourceStart: 0
        };
        clips = [clip];
        selected = clip.id;
      }

      durationLabel.textContent = sourceDuration.toFixed(1) + ' sec';
      render();
      say('Audio added to separate timeline.');
    };

    if (audio.readyState >= 1 && Number.isFinite(audio.duration)) {
      ready();
    } else {
      audio.addEventListener('loadedmetadata', ready, { once: true });
    }
  }

  function syncAudio() {
    updatePlayhead();

    const t = video.currentTime;
    const clip = clips.find(c =>
      t >= c.start && t < c.start + c.duration
    );

    if (video.paused || video.ended || !clip) {
      if (!audio.paused) audio.pause();
      return;
    }

    const sourceTime = clip.sourceStart + (t - clip.start);

    if (Math.abs(audio.currentTime - sourceTime) > 0.35) {
      try { audio.currentTime = sourceTime; } catch (_) {}
    }

    audio.volume = Number(
      document.getElementById('audioVolume')?.value ?? 100
    ) / 100;

    if (audio.paused) audio.play().catch(() => {});
  }

  video.addEventListener('timeupdate', syncAudio);
  video.addEventListener('seeked', syncAudio);
  video.addEventListener('play', syncAudio);
  video.addEventListener('pause', () => audio.pause());
  video.addEventListener('loadedmetadata', render);

  lane.addEventListener('pointerdown', event => {
    const el = event.target.closest('.rat-clip');
    if (!el) return;

    const id = Number(el.dataset.id);
    const clip = clips.find(c => c.id === id);
    if (!clip) return;

    selected = id;
    gesture = {
      id,
      x: event.clientX,
      start: clip.start,
      duration: clip.duration,
      sourceStart: clip.sourceStart,
      edge: event.target.dataset.edge || 'move'
    };

    event.preventDefault();
    render();
  });

  document.addEventListener('pointermove', event => {
    if (!gesture) return;

    const clip = clips.find(c => c.id === gesture.id);
    if (!clip) return;

    const delta = (event.clientX - gesture.x) / scale;

    if (gesture.edge === 'move') {
      clip.start = Math.max(0, gesture.start + delta);
    } else if (gesture.edge === 'right') {
      clip.duration = Math.max(
        0.15,
        Math.min(
          sourceDuration - clip.sourceStart,
          gesture.duration + delta
        )
      );
    } else {
      const shift = Math.max(
        -gesture.sourceStart,
        Math.min(gesture.duration - 0.15, delta)
      );

      clip.start = Math.max(0, gesture.start + shift);
      clip.sourceStart = gesture.sourceStart + shift;
      clip.duration = gesture.duration - shift;
    }

    render();
  });

  document.addEventListener('pointerup', () => {
    if (!gesture) return;
    gesture = null;
    render();
    syncAudio();
  });

  panel.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;

    if (!action) {
      const el = event.target.closest('.rat-clip');
      if (el) {
        selected = Number(el.dataset.id);
        render();
      }
      return;
    }

    const clip = clips.find(c => c.id === selected);

    if (action === 'delete' && clip) {
      clips = clips.filter(c => c.id !== selected);
      selected = null;
      audio.pause();
      render();
      say('Audio clip deleted.');
    }

    if (action === 'split' && clip) {
      const point = video.currentTime;
      const offset = point - clip.start;

      if (offset < 0.15 || offset > clip.duration - 0.15) {
        say('Playhead ko selected audio clip ke andar rakho.');
        return;
      }

      const second = {
        id: nextId++,
        start: point,
        duration: clip.duration - offset,
        sourceStart: clip.sourceStart + offset
      };

      clip.duration = offset;
      clips.push(second);
      selected = second.id;
      render();
      say('Audio split successful. Ab dono parts alag move ho sakte hain.');
    }
  });

  window.addEventListener('resize', render);
  render();

  function getState() {
    return {
      clips: clips.map(clip => ({ ...clip })),
      selected,
      sourceName,
      sourceDuration,
      nextId
    };
  }

  function setState(state) {
    if (!state || !Array.isArray(state.clips)) return;

    clips = state.clips
      .filter(c => c && Number.isFinite(Number(c.id)) &&
        Number.isFinite(Number(c.start)) &&
        Number.isFinite(Number(c.duration)) &&
        Number.isFinite(Number(c.sourceStart)) &&
        Number(c.duration) > 0)
      .map(c => ({
        id: Number(c.id),
        start: Math.max(0, Number(c.start)),
        duration: Number(c.duration),
        sourceStart: Math.max(0, Number(c.sourceStart))
      }));

    sourceName = String(state.sourceName || sourceName || '');
    sourceDuration = Number(audio.duration) || Number(state.sourceDuration) || 0;

    const ids = clips.map(c => c.id);
    selected = ids.includes(Number(state.selected))
      ? Number(state.selected)
      : (ids.length ? ids[0] : null);

    nextId = Math.max(
      Number(state.nextId) || 1,
      ...ids.map(id => id + 1),
      1
    );

    durationLabel.textContent = sourceDuration > 0
      ? sourceDuration.toFixed(1) + ' sec'
      : 'No audio';

    render();
  }

  return { setSource, getState, setState };
}
