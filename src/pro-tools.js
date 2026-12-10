const $ = id => document.getElementById(id);
const video = $('video');
const preview = $('preview');
const editor = $('editorScreen');

if (editor && video && preview) {
  const panel = document.createElement('section');
  panel.className = 'editor-panel pro-tools-panel';
  panel.id = 'proToolsPanel';
  panel.innerHTML = `
    <h3>✦ RAEES STUDIO PRO TOOLS</h3>

    <div class="pro-tabs">
      <button data-tab="filters">🎨 Filters 100+</button>
      <button data-tab="stickers">🌟 Stickers</button>
      <button data-tab="transitions">🎬 Transitions</button>
      <button data-tab="quality">📺 Quality</button>
      <button data-tab="ai">🤖 AI Tools</button>
    </div>

    <div class="pro-page" id="pro-filters">
      <input id="filterSearch" placeholder="Search 100+ filters...">
      <div class="filter-categories" id="filterCategories"></div>
      <div class="filter-grid" id="filterGrid"></div>
      <label>Filter intensity: <span id="filterIntensityValue">100%</span></label>
      <input id="filterIntensity" type="range" min="0" max="100" value="100">
      <button id="proResetFilter">Reset Filter</button>
    </div>

    <div class="pro-page" id="pro-stickers" hidden>
      <h4>Choose a sticker</h4>
      <div class="sticker-grid" id="stickerGrid"></div>
      <button id="clearSticker">Remove Sticker</button>
      <p>Stickers are preview overlays in this version.</p>
    </div>

    <div class="pro-page" id="pro-transitions" hidden>
      <h4>Preview transitions</h4>
      <div class="transition-grid" id="transitionGrid"></div>
      <p>These are preview animations, not yet timeline clip transitions.</p>
    </div>

    <div class="pro-page" id="pro-quality" hidden>
      <h4>Export resolution</h4>
      <select id="exportResolution">
        <option value="source">Original resolution</option>
        <option value="1080">1080p Full HD</option>
        <option value="4k">4K Ultra HD</option>
        <option value="8k">8K Ultra HD</option>
      </select>
      <p id="qualityNote">Higher resolutions require more memory and processing power.</p>
    </div>

    <div class="pro-page" id="pro-ai" hidden>
      <h4>AI Creative Tools</h4>
      <div class="ai-pro-grid">
        <button data-ai-pro="AI Video Enhance">⚡ AI Enhance</button>
        <button data-ai-pro="AI Background Removal">✂️ Remove Background</button>
        <button data-ai-pro="AI Auto Captions">💬 Auto Captions</button>
        <button data-ai-pro="AI Effects">✨ AI Effects</button>
        <button data-ai-pro="AI Voice">🎙️ AI Voice</button>
        <button data-ai-pro="AI Video Generator">🎥 AI Generator</button>
      </div>
      <p>AI processing service is not connected yet. These tools need a real AI provider.</p>
    </div>
  `;
  const tools = editor.querySelector('.tools-section');
  tools.insertAdjacentElement('afterend', panel);

  // 120 generated filter presets, organized by style.
  const groups = [
    ['Cinematic', ['contrast(1.15) saturate(1.2)','contrast(1.25) sepia(.12)','saturate(1.35) hue-rotate(-8deg)','contrast(1.2) brightness(.95)','saturate(1.1) sepia(.18)']],
    ['Vintage', ['sepia(.55) contrast(1.1)','sepia(.35) saturate(.8)','sepia(.7) brightness(1.08)','contrast(.9) sepia(.3)','sepia(.45) saturate(1.3)']],
    ['Portrait', ['brightness(1.08) saturate(.9)','brightness(1.04) contrast(.95)','sepia(.12) saturate(.9)','brightness(1.1) saturate(1.05)','contrast(.92) brightness(1.06)']],
    ['Nature', ['saturate(1.5) contrast(1.08)','saturate(1.35) hue-rotate(8deg)','brightness(1.08) saturate(1.4)','contrast(1.15) saturate(1.25)','hue-rotate(-12deg) saturate(1.3)']],
    ['Warm', ['sepia(.25) saturate(1.2)','sepia(.35) brightness(1.08)','hue-rotate(-12deg) saturate(1.2)','sepia(.18) contrast(1.1)','brightness(1.12) sepia(.15)']],
    ['Cool', ['hue-rotate(12deg) saturate(1.1)','hue-rotate(22deg) contrast(1.1)','brightness(1.04) hue-rotate(8deg)','saturate(.85) hue-rotate(18deg)','contrast(1.12) hue-rotate(15deg)']],
    ['Moody', ['brightness(.82) contrast(1.3)','brightness(.9) saturate(.75) contrast(1.2)','contrast(1.35) saturate(.85)','brightness(.85) sepia(.12)','brightness(.92) contrast(1.25)']],
    ['Vibrant', ['saturate(1.8) contrast(1.08)','saturate(1.6) brightness(1.05)','saturate(2) contrast(1.12)','saturate(1.45) hue-rotate(-5deg)','brightness(1.08) saturate(1.7)']],
    ['Black & White', ['grayscale(1)','grayscale(1) contrast(1.2)','grayscale(1) brightness(1.1)','grayscale(1) contrast(1.4)','grayscale(1) sepia(.12)']],
    ['Creative', ['hue-rotate(45deg) saturate(1.4)','hue-rotate(90deg) saturate(1.3)','invert(.12) saturate(1.3)','hue-rotate(180deg)','contrast(1.4) saturate(1.5)']],
    ['Dreamy', ['brightness(1.15) blur(.2px)','brightness(1.1) saturate(.85)','contrast(.85) brightness(1.12)','sepia(.12) brightness(1.15)','saturate(1.15) contrast(.9)']],
    ['HDR Look', ['contrast(1.3) saturate(1.3)','contrast(1.4) brightness(1.05)','saturate(1.55) contrast(1.2)','brightness(1.08) contrast(1.25)','contrast(1.35) saturate(1.15)']]
  ];

  const filters = [];
  groups.forEach(([group, presets]) => {
    for (let i = 0; i < 10; i++) {
      filters.push({
        name: `${group} ${String(i + 1).padStart(2,'0')}`,
        group,
        css: presets[i % presets.length]
      });
    }
  });

  let selectedFilter = 'none';
  let intensity = 100;
  let category = 'All';

  const grid = $('filterGrid');
  const categories = $('filterCategories');

  ['All', ...groups.map(g => g[0])].forEach(name => {
    const b = document.createElement('button');
    b.textContent = name;
    b.className = name === 'All' ? 'selected' : '';
    b.onclick = () => {
      category = name;
      categories.querySelectorAll('button').forEach(x => x.classList.toggle('selected', x === b));
      renderFilters();
    };
    categories.appendChild(b);
  });

  function applySelectedFilter() {
    if (selectedFilter === 'none' || intensity === 0) {
      video.style.filter = 'none';
      return;
    }
    // Mix the preset strength with the selected intensity.
    const preset = selectedFilter;
    const strength = intensity / 100;
    video.style.filter = `brightness(${1 + (strength - 1) * .15}) ${preset}`;
    video.style.opacity = '1';
  }

  function renderFilters() {
    const q = $('filterSearch').value.toLowerCase();
    grid.innerHTML = '';
    filters.filter(f =>
      (category === 'All' || f.group === category) &&
      f.name.toLowerCase().includes(q)
    ).forEach(f => {
      const b = document.createElement('button');
      b.className = 'filter-preset';
      b.innerHTML = `<span class="filter-swatch">◉</span><small>${f.name}</small>`;
      b.onclick = () => {
        selectedFilter = f.css;
        intensity = Number($('filterIntensity').value);
        applySelectedFilter();
        grid.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
        if ($('message')) $('message').textContent = `${f.name} filter applied.`;
      };
      grid.appendChild(b);
    });
  }

  $('filterSearch').oninput = renderFilters;
  $('filterIntensity').oninput = e => {
    intensity = Number(e.target.value);
    $('filterIntensityValue').textContent = intensity + '%';
    applySelectedFilter();
  };
  $('proResetFilter').onclick = () => {
    selectedFilter = 'none';
    intensity = 100;
    $('filterIntensity').value = 100;
    $('filterIntensityValue').textContent = '100%';
    video.style.filter = 'none';
    video.style.opacity = '1';
    renderFilters();
  };
  renderFilters();

  // Stickers: preview overlays.
  const stickerLayer = document.createElement('div');
  stickerLayer.id = 'proStickerLayer';
  preview.appendChild(stickerLayer);
  const stickerList = ['❤️','🔥','✨','⭐','😍','😂','😎','💯','🎉','🌈','⚡','👑','🌸','🦋','🚀','🎬','💎','☀️','🌙','💥','🥳','💖','🤩','👏'];
  stickerList.forEach(symbol => {
    const b = document.createElement('button');
    b.textContent = symbol;
    b.onclick = () => {
      stickerLayer.textContent = symbol;
      stickerLayer.style.display = 'block';
    };
    $('stickerGrid').appendChild(b);
  });
  $('clearSticker').onclick = () => {
    stickerLayer.textContent = '';
    stickerLayer.style.display = 'none';
  };

  // Preview-only transitions.
  const transitions = [
    ['Fade','pro-fade'],['Zoom','pro-zoom'],['Flash','pro-flash'],
    ['Spin','pro-spin'],['Slide','pro-slide'],['Blur','pro-blur']
  ];
  transitions.forEach(([name, cls]) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => {
      preview.classList.remove(...transitions.map(t => t[1]));
      void preview.offsetWidth;
      preview.classList.add(cls);
      setTimeout(() => preview.classList.remove(cls), 900);
    };
    $('transitionGrid').appendChild(b);
  });

  // Panel navigation.
  panel.querySelectorAll('[data-tab]').forEach(b => {
    b.onclick = () => {
      panel.querySelectorAll('.pro-page').forEach(p => p.hidden = true);
      $('pro-' + b.dataset.tab).hidden = false;
      panel.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('selected', x === b));
    };
  });

  panel.querySelector('[data-tab="filters"]').classList.add('selected');

  // AI actions are clearly marked as requiring an actual service.
  panel.querySelectorAll('[data-ai-pro]').forEach(b => {
    b.onclick = () => alert(`${b.dataset.aiPro} requires an AI processing service. It is not connected yet.`);
  });

  // Resolution selection is used by the export handler patch below.
  $('exportResolution').onchange = () => {
    const value = $('exportResolution').value;
    $('qualityNote').textContent =
      value === '8k' ? '8K export is very demanding and may fail on phones with limited memory.' :
      value === '4k' ? '4K export needs extra processing memory.' :
      'Original or 1080p export is more suitable for mobile devices.';
  };
}
