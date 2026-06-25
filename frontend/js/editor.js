// ═══════════════════════════════════════════════════════════
//  ÉDITEUR – SiteBuilder
// ═══════════════════════════════════════════════════════════

let projectId = null;
let projectData = { name: '', content: { blocks: [] } };
let selectedBlock = null;
let dragType = null;

// ── Init ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  if (!getToken()) { window.location.href = 'auth.html'; return; }

  const params = new URLSearchParams(window.location.search);
  projectId = params.get('id');
  if (!projectId) { window.location.href = 'dashboard.html'; return; }

  await loadProject();
  initDragEvents();
});

async function loadProject() {
  try {
    const project = await apiFetch(`/projects/${projectId}`);
    projectData = project;
    document.getElementById('projectTitle').textContent = project.name;
    document.title = `${project.name} – Éditeur SiteBuilder`;

    const blocks = project.content?.blocks || [];
    blocks.forEach(b => appendBlockToCanvas(b));
  } catch (err) {
    alert(`Impossible de charger le projet : ${err.message}`);
    window.location.href = 'dashboard.html';
  }
}

// ── Drag & Drop des blocs ─────────────────────────────────
function initDragEvents() {
  document.querySelectorAll('.block-item').forEach(item => {
    item.addEventListener('dragstart', (e) => {
      dragType = item.dataset.type;
      item.classList.add('dragging');
    });
    item.addEventListener('dragend', () => item.classList.remove('dragging'));
  });
}

function handleDragOver(e) {
  e.preventDefault();
  document.getElementById('canvas').classList.add('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  document.getElementById('canvas').classList.remove('drag-over');
  if (!dragType) return;

  const block = createBlockData(dragType);
  projectData.content.blocks = projectData.content.blocks || [];
  projectData.content.blocks.push(block);
  appendBlockToCanvas(block);
  dragType = null;
}

// ── Création de données d'un bloc ─────────────────────────
function createBlockData(type) {
  const id = `block_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const defaults = {
    hero: { id, type, title: 'Bienvenue sur mon site', subtitle: 'Un sous-titre accrocheur', cta: 'Commencer' },
    heading: { id, type, text: 'Mon titre', level: 'h2' },
    paragraph: { id, type, text: 'Votre texte ici. Cliquez pour modifier.' },
    image: { id, type, src: '', alt: 'Image' },
    button: { id, type, text: 'Cliquez ici', url: '#', style: 'primary' },
    divider: { id, type },
    section: { id, type, backgroundColor: '#fafafa' },
    'columns-2': { id, type, columns: [{ text: 'Colonne 1' }, { text: 'Colonne 2' }] },
    'columns-3': { id, type, columns: [{ text: 'Col 1' }, { text: 'Col 2' }, { text: 'Col 3' }] },
    features: { id, type, title: 'Nos fonctionnalités', items: [
      { icon: '⚡', title: 'Rapide', desc: 'Description...' },
      { icon: '🎨', title: 'Design', desc: 'Description...' },
      { icon: '🔒', title: 'Sécurisé', desc: 'Description...' },
    ]},
    'contact-form': { id, type, title: 'Contactez-nous' },
    footer: { id, type, text: '© 2024 Mon Site. Tous droits réservés.' },
  };
  return defaults[type] || { id, type };
}

// ── Rendu d'un bloc dans le canvas ───────────────────────
function appendBlockToCanvas(block) {
  const placeholder = document.getElementById('canvasPlaceholder');
  if (placeholder) placeholder.style.display = 'none';

  const wrapper = document.createElement('div');
  wrapper.className = 'canvas-block';
  wrapper.dataset.id = block.id;
  wrapper.innerHTML = `
    <div class="block-controls">
      <button class="block-ctrl-btn" onclick="moveBlock('${block.id}', -1)">&#8679;</button>
      <button class="block-ctrl-btn" onclick="moveBlock('${block.id}', 1)">&#8681;</button>
      <button class="block-ctrl-btn danger" onclick="removeBlock('${block.id}')">&#128465;</button>
    </div>
    ${renderBlockHTML(block)}
  `;
  wrapper.addEventListener('click', () => selectBlock(block.id));
  document.getElementById('canvas').appendChild(wrapper);
}

function renderBlockHTML(block) {
  switch (block.type) {
    case 'hero':
      return `<div class="block-hero">
        <h1>${escapeHtml(block.title || '')}</h1>
        <p>${escapeHtml(block.subtitle || '')}</p>
        <a href="#" class="cta-btn">${escapeHtml(block.cta || 'Commencer')}</a>
      </div>`;
    case 'heading':
      return `<div class="block-heading"><${block.level || 'h2'}>${escapeHtml(block.text || '')}</${block.level || 'h2'}></div>`;
    case 'paragraph':
      return `<div class="block-paragraph"><p>${escapeHtml(block.text || '')}</p></div>`;
    case 'image':
      return block.src
        ? `<div class="block-image"><img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || '')}" /></div>`
        : `<div class="block-image"><div class="img-placeholder">📷 Ajoutez une URL d'image dans les propriétés</div></div>`;
    case 'button':
      return `<div class="block-button"><a href="${escapeHtml(block.url || '#')}">${escapeHtml(block.text || 'Bouton')}</a></div>`;
    case 'divider':
      return `<div class="block-divider"><hr /></div>`;
    case 'section':
      return `<div class="block-section" style="background:${escapeHtml(block.backgroundColor || '#fafafa')}">Section vide</div>`;
    case 'columns-2':
      return `<div style="display:flex;gap:20px;padding:24px 40px">
        ${(block.columns || []).map(c => `<div style="flex:1;background:#f5f5ff;border-radius:8px;padding:20px;color:#333">${escapeHtml(c.text || '')}</div>`).join('')}
      </div>`;
    case 'columns-3':
      return `<div style="display:flex;gap:16px;padding:24px 40px">
        ${(block.columns || []).map(c => `<div style="flex:1;background:#f5f5ff;border-radius:8px;padding:16px;color:#333">${escapeHtml(c.text || '')}</div>`).join('')}
      </div>`;
    case 'features':
      return `<div class="block-features">
        <h2>${escapeHtml(block.title || '')}</h2>
        <div class="features-row">
          ${(block.items || []).map(i => `<div class="feature-item"><div style="font-size:1.8rem">${i.icon || ''}</div><h4>${escapeHtml(i.title || '')}</h4><p>${escapeHtml(i.desc || '')}</p></div>`).join('')}
        </div>
      </div>`;
    case 'contact-form':
      return `<div class="block-contact-form">
        <h2>${escapeHtml(block.title || 'Contactez-nous')}</h2>
        <div class="cf-field"><input type="text" placeholder="Votre nom" /></div>
        <div class="cf-field"><input type="email" placeholder="Votre email" /></div>
        <div class="cf-field"><textarea placeholder="Votre message"></textarea></div>
        <button>Envoyer</button>
      </div>`;
    case 'footer':
      return `<div class="block-footer">${escapeHtml(block.text || '')}</div>`;
    default:
      return `<div style="padding:20px;color:#999">Bloc : ${block.type}</div>`;
  }
}

// ── Sélection d'un bloc ───────────────────────────────────
function selectBlock(id) {
  document.querySelectorAll('.canvas-block').forEach(b => b.classList.remove('selected'));
  selectedBlock = projectData.content.blocks.find(b => b.id === id);
  if (!selectedBlock) return;

  document.querySelector(`[data-id="${id}"]`).classList.add('selected');
  renderProperties(selectedBlock);
}

// ── Panneau de propriétés dynamique ──────────────────────
function renderProperties(block) {
  const panel = document.getElementById('propertiesContent');
  const props = getPropsSchema(block);
  panel.innerHTML = `
    <div style="margin-bottom:12px;font-size:0.8rem;color:var(--text-muted);text-transform:uppercase">${block.type}</div>
    ${props.map(p => renderPropField(p, block)).join('')}
    <button class="btn btn-primary btn-full" style="margin-top:16px" onclick="applyProperties()">Appliquer</button>
  `;
}

function getPropsSchema(block) {
  const schemas = {
    hero: [
      { key: 'title', label: 'Titre', type: 'text' },
      { key: 'subtitle', label: 'Sous-titre', type: 'text' },
      { key: 'cta', label: 'Texte du bouton', type: 'text' },
    ],
    heading: [
      { key: 'text', label: 'Texte', type: 'text' },
      { key: 'level', label: 'Niveau', type: 'select', options: ['h1','h2','h3','h4'] },
    ],
    paragraph: [{ key: 'text', label: 'Contenu', type: 'textarea' }],
    image: [
      { key: 'src', label: 'URL de l\'image', type: 'text' },
      { key: 'alt', label: 'Texte alternatif', type: 'text' },
    ],
    button: [
      { key: 'text', label: 'Texte', type: 'text' },
      { key: 'url', label: 'Lien (URL)', type: 'text' },
    ],
    footer: [{ key: 'text', label: 'Texte du pied de page', type: 'textarea' }],
    section: [{ key: 'backgroundColor', label: 'Couleur de fond', type: 'color' }],
    'contact-form': [{ key: 'title', label: 'Titre', type: 'text' }],
    features: [{ key: 'title', label: 'Titre de section', type: 'text' }],
  };
  return schemas[block.type] || [];
}

function renderPropField(prop, block) {
  const val = escapeHtml(String(block[prop.key] || ''));
  if (prop.type === 'textarea') {
    return `<div class="prop-group"><label>${prop.label}</label><textarea id="prop_${prop.key}">${val}</textarea></div>`;
  }
  if (prop.type === 'select') {
    const options = prop.options.map(o => `<option value="${o}" ${block[prop.key] === o ? 'selected' : ''}>${o}</option>`).join('');
    return `<div class="prop-group"><label>${prop.label}</label><select id="prop_${prop.key}">${options}</select></div>`;
  }
  if (prop.type === 'color') {
    return `<div class="prop-group"><label>${prop.label}</label><input type="color" id="prop_${prop.key}" value="${block[prop.key] || '#fafafa'}" /></div>`;
  }
  return `<div class="prop-group"><label>${prop.label}</label><input type="text" id="prop_${prop.key}" value="${val}" /></div>`;
}

function applyProperties() {
  if (!selectedBlock) return;
  const schema = getPropsSchema(selectedBlock);
  schema.forEach(p => {
    const el = document.getElementById(`prop_${p.key}`);
    if (el) selectedBlock[p.key] = el.value;
  });
  // Mettre à jour le rendu du bloc
  const wrapper = document.querySelector(`[data-id="${selectedBlock.id}"]`);
  if (wrapper) {
    const controls = wrapper.querySelector('.block-controls').outerHTML;
    wrapper.innerHTML = controls + renderBlockHTML(selectedBlock);
    wrapper.addEventListener('click', () => selectBlock(selectedBlock.id));
    wrapper.classList.add('selected');
  }
}

// ── Déplacement / suppression ────────────────────────────
function moveBlock(id, dir) {
  const blocks = projectData.content.blocks;
  const idx = blocks.findIndex(b => b.id === id);
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= blocks.length) return;
  [blocks[idx], blocks[newIdx]] = [blocks[newIdx], blocks[idx]];
  rebuildCanvas();
}

function removeBlock(id) {
  projectData.content.blocks = projectData.content.blocks.filter(b => b.id !== id);
  if (selectedBlock?.id === id) {
    selectedBlock = null;
    document.getElementById('propertiesContent').innerHTML = '<p>Sélectionnez un bloc pour le modifier.</p>';
    document.getElementById('propertiesContent').className = 'properties-empty';
  }
  rebuildCanvas();
}

function rebuildCanvas() {
  const canvas = document.getElementById('canvas');
  canvas.innerHTML = '';
  if (projectData.content.blocks.length === 0) {
    canvas.innerHTML = '<div class="canvas-placeholder" id="canvasPlaceholder"><p>&#8679; Glissez des blocs ici pour commencer</p></div>';
  }
  projectData.content.blocks.forEach(b => appendBlockToCanvas(b));
  canvas.addEventListener('dragover', handleDragOver);
  canvas.addEventListener('drop', handleDrop);
}

// ── Sauvegarde ────────────────────────────────────────────
async function saveProject() {
  try {
    await apiFetch(`/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify({ content: projectData.content }),
    });
    showToast('Projet sauvegardé !');
  } catch (err) {
    showToast(`Erreur : ${err.message}`, true);
  }
}

async function publishProject() {
  await saveProject();
  try {
    const result = await apiFetch(`/projects/${projectId}/publish`, { method: 'PATCH' });
    showToast(result.published ? 'Site publié !' : 'Site dépublié.');
  } catch (err) {
    showToast(`Erreur : ${err.message}`, true);
  }
}

// ── Vue (desktop / tablet / mobile) ──────────────────────
function setView(mode) {
  const frame = document.getElementById('canvasFrame');
  frame.className = 'canvas-frame';
  if (mode !== 'desktop') frame.classList.add(mode);
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  event.currentTarget.classList.add('active');
}

// ── Filtrer les blocs ─────────────────────────────────────
function filterBlocks(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('.block-item').forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(q) ? '' : 'none';
  });
}

// ── Toast ─────────────────────────────────────────────────
function showToast(msg, isError = false) {
  const toast = document.createElement('div');
  Object.assign(toast.style, {
    position: 'fixed', bottom: '24px', right: '24px', zIndex: '9999',
    background: isError ? '#FF5C6A' : '#4CAF82',
    color: '#fff', padding: '12px 20px', borderRadius: '8px',
    fontWeight: '600', fontSize: '0.9rem', boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
    transition: 'opacity 0.4s',
  });
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 2500);
}

// ── Utilitaire ────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
