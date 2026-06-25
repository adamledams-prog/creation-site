let selectedTemplateId = null;

// ── Garde d'authentification ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  if (!getToken()) {
    window.location.href = 'auth.html';
    return;
  }
  const user = getUser();
  if (user) {
    document.getElementById('userInfo').textContent = `@${user.username}`;
  }
  loadProjects();
});

function logout() {
  clearToken();
  window.location.href = 'auth.html';
}

// ── Toggle sidebar ────────────────────────────────────────
function toggleSidebar() {
  const collapsed = document.body.classList.toggle('sidebar-collapsed');
  document.getElementById('sidebarToggle').textContent = collapsed ? '\u2192' : '\u2190';
}

function toggleCommande() {
  const menu = document.getElementById('commandeMenu');
  const arrow = document.getElementById('commandeArrow');
  const isHidden = menu.classList.toggle('hidden');
  arrow.innerHTML = isHidden ? '&#8595;' : '&#8593;';
}

function undoAction() {
  document.execCommand('undo');
}

function redoAction() {
  document.execCommand('redo');
}

// ── Création rapide depuis la sidebar ─────────────────────
async function quickSave() {
  const input = document.getElementById('quickName');
  const msg = document.getElementById('quickMsg');
  const name = input.value.trim();

  if (!name) {
    msg.textContent = 'Aucune chose modifi\u00e9e.';
    msg.className = 'quick-msg error';
    return;
  }

  try {
    msg.textContent = 'Cr\u00e9ation...';
    msg.className = 'quick-msg';
    const project = await apiFetch('/projects', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    msg.textContent = '\u2713 Projet cr\u00e9\u00e9 !';
    msg.className = 'quick-msg ok';
    input.value = '';
    setTimeout(() => window.location.href = `editor.html?id=${project.id}`, 600);
  } catch (err) {
    msg.textContent = err.message;
    msg.className = 'quick-msg error';
  }
}

// ── Chargement des projets ────────────────────────────────
async function loadProjects() {
  const grid = document.getElementById('projectsGrid');

  try {
    const projects = await apiFetch('/projects');
    grid.innerHTML = projects.map(renderProjectCard).join('');
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--danger)">Erreur : ${err.message}</p>`;
  }
}

function renderProjectCard(p) {
  const date = new Date(p.updated_at).toLocaleDateString('fr-FR');
  const publishedBadge = p.published ? '<span class="published-badge">Publié</span>' : '';
  return `
    <div class="project-card">
      <div class="project-thumb">&#128196;</div>
      <div class="project-info">
        <h4>${escapeHtml(p.name)}${publishedBadge}</h4>
        <div class="project-meta">Modifié le ${date}</div>
        <div class="project-actions">
          <button class="btn btn-primary btn-sm" onclick="openEditor('${p.id}')">&#9998; Éditer</button>
          <button class="btn btn-outline btn-sm" onclick="deleteProject('${p.id}')">&#128465;</button>
        </div>
      </div>
    </div>
  `;
}

function openEditor(projectId) {
  window.location.href = `editor.html?id=${projectId}`;
}

// ── Nouveau projet ────────────────────────────────────────
async function openNewProjectModal() {
  document.getElementById('newProjectModal').classList.remove('hidden');
  await loadTemplatePicker();
}

function closeModal() {
  document.getElementById('newProjectModal').classList.add('hidden');
  selectedTemplateId = null;
  document.getElementById('projectName').value = '';
  document.getElementById('projectDesc').value = '';
}

async function loadTemplatePicker() {
  const picker = document.getElementById('templatePicker');
  try {
    const templates = await apiFetch('/templates');
    picker.innerHTML = templates.map(t => `
      <div class="template-option" onclick="selectTemplate('${t.id}', this)" data-id="${t.id}">
        <div class="t-name">${t.name}</div>
        <div class="t-desc">${t.description || ''}</div>
      </div>
    `).join('');
    // Sélectionner "Page Vide" par défaut
    const first = picker.querySelector('.template-option');
    if (first) selectTemplate(first.dataset.id, first);
  } catch {
    picker.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem">Impossible de charger les templates.</p>';
  }
}

function selectTemplate(id, el) {
  selectedTemplateId = id;
  document.querySelectorAll('.template-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
}

async function createProject(e) {
  e.preventDefault();
  const name = document.getElementById('projectName').value.trim();
  const description = document.getElementById('projectDesc').value.trim();

  try {
    const project = await apiFetch('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description, templateId: selectedTemplateId }),
    });
    closeModal();
    window.location.href = `editor.html?id=${project.id}`;
  } catch (err) {
    alert(`Erreur : ${err.message}`);
  }
}

async function deleteProject(id) {
  if (!confirm('Supprimer ce projet ? Cette action est irréversible.')) return;
  try {
    await apiFetch(`/projects/${id}`, { method: 'DELETE' });
    loadProjects();
  } catch (err) {
    alert(`Erreur : ${err.message}`);
  }
}
// ── Couleurs disponibles ──────────────────────────────────
const PAGE_COLORS = [
  // Uni
  { label: 'Rouge',        v: '#FF5C6A' },
  { label: 'Rose vif',     v: '#EC4899' },
  { label: 'Orange',       v: '#FF8C00' },
  { label: 'Jaune',        v: '#FFD700' },
  { label: 'Vert',         v: '#4CAF82' },
  { label: 'Vert foncé',   v: '#1B5E20' },
  { label: 'Cyan',         v: '#00BCD4' },
  { label: 'Bleu ciel',    v: '#3B82F6' },
  { label: 'Bleu nuit',    v: '#1A237E' },
  { label: 'Violet',       v: '#6C63FF' },
  { label: 'Mauve',        v: '#9C27B0' },
  { label: 'Marron',       v: '#795548' },
  { label: 'Gris',         v: '#607D8B' },
  { label: 'Noir',         v: '#0D0D1A' },
  { label: 'Blanc',        v: '#ffffff', border: true },
  // Dégradés
  { label: 'Coucher soleil', v: 'linear-gradient(135deg,#FF5C6A,#FFB830)' },
  { label: 'Océan',          v: 'linear-gradient(135deg,#3B82F6,#06b6d4)' },
  { label: 'Forêt',          v: 'linear-gradient(135deg,#4CAF82,#1B5E20)' },
  { label: 'Galaxie',        v: 'linear-gradient(135deg,#6C63FF,#EC4899)' },
  { label: 'Feu',            v: 'linear-gradient(135deg,#FF8C00,#FF5C6A,#FF0000)' },
  { label: 'Aurora',         v: 'linear-gradient(135deg,#4CAF82,#3B82F6,#9C27B0)' },
  { label: 'Crépuscule',     v: 'linear-gradient(135deg,#1A237E,#6C63FF,#EC4899)' },
  { label: 'Dégradé or',     v: 'linear-gradient(135deg,#FFD700,#FF8C00)' },
  { label: 'Rose gold',      v: 'linear-gradient(135deg,#EC4899,#FFD700)' },
  { label: 'Neige',          v: 'linear-gradient(135deg,#e0e7ff,#ffffff)' },
  { label: 'Nuit étoilée',   v: 'linear-gradient(135deg,#0D0D1A,#1A237E,#6C63FF)' },
  { label: 'Tropical',       v: 'linear-gradient(135deg,#FFD700,#4CAF82,#3B82F6)' },
  // Multicolor
  { label: 'Arc-en-ciel',    v: 'linear-gradient(135deg,#FF5C6A,#FF8C00,#FFD700,#4CAF82,#3B82F6,#6C63FF,#EC4899)' },
  { label: 'Pastel',         v: 'linear-gradient(135deg,#fce4ec,#e3f2fd,#e8f5e9,#fff9c4)' },
  { label: 'Néon',           v: 'linear-gradient(135deg,#00ff88,#00cfff,#ff00ea)' },
  { label: 'Lave',           v: 'linear-gradient(135deg,#FF0000,#FF8C00,#FFD700,#FF0000)' },
];

const TEXT_COLORS = [
  '#000000','#ffffff','#FF5C6A','#FF8C00','#FFD700',
  '#4CAF82','#3B82F6','#6C63FF','#EC4899','#00BCD4',
];

let currentTextColor = '#000000';
let currentFontSize  = 20;

function buildColorCircles() {
  const c = document.getElementById('colorCircles');
  c.innerHTML = PAGE_COLORS.map((col, i) =>
    `<div class="color-dot" style="background:${col.v};${col.border?'border:2px solid #888':''}"
      title="${col.label}" onclick="pickColor(this)" data-bg="${col.v}"></div>`
  ).join('');

  const tc = document.getElementById('textColorCircles');
  tc.innerHTML = TEXT_COLORS.map(c =>
    `<div class="color-dot small" style="background:${c};${c==='#ffffff'?'border:2px solid #888':''}"
      onclick="selectTextColor(this,'${c}')"></div>`
  ).join('');
  selectTextColor(tc.firstElementChild, '#000000');
}

function toggleColorPicker() {
  const cp = document.getElementById('colorPicker');
  cp.classList.toggle('hidden');
  if (!cp.classList.contains('hidden')) buildColorCircles();
}

function pickColor(el) {
  document.querySelectorAll('#colorCircles .color-dot').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
  const bg = el.dataset.bg;
  document.getElementById('pageCanvas').style.background = bg;
  document.getElementById('pageZone').classList.remove('hidden');
  document.getElementById('colorPicker').classList.add('hidden');
}

// ── Outil texte ───────────────────────────────────────────
function activateTextTool() {
  document.getElementById('textOptions').classList.remove('hidden');
  document.getElementById('textInput').focus();
}

function selectTextColor(el, color) {
  document.querySelectorAll('.text-color-circles .color-dot').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
  currentTextColor = color;
}

function changeSize(delta) {
  currentFontSize = Math.max(8, Math.min(120, currentFontSize + delta));
  document.getElementById('sizeValue').textContent = currentFontSize;
}

function addTextToPage() {
  const val = document.getElementById('textInput').value.trim();
  if (!val) return;

  const canvas = document.getElementById('pageCanvas');
  const el = document.createElement('div');
  el.className = 'draggable-text';
  el.textContent = val;
  el.style.color    = currentTextColor;
  el.style.fontSize = currentFontSize + 'px';

  // Placer au centre du canvas
  canvas.appendChild(el);
  const cw = canvas.offsetWidth;
  const ch = canvas.offsetHeight;
  const ew = el.offsetWidth;
  const eh = el.offsetHeight;
  el.style.left = Math.max(0, (cw - ew) / 2) + 'px';
  el.style.top  = Math.max(0, (ch - eh) / 2) + 'px';

  makeDraggable(el);
  document.getElementById('textInput').value = '';
}

function makeDraggable(el) {
  let startX, startY, origL, origT;
  el.addEventListener('mousedown', e => {
    e.preventDefault();
    startX = e.clientX; startY = e.clientY;
    origL  = parseInt(el.style.left) || 0;
    origT  = parseInt(el.style.top)  || 0;
    el.style.zIndex = 9999;

    const trash  = document.getElementById('trashBin');
    const canvas = document.getElementById('pageCanvas');

    const onMove = ev => {
      el.style.left = (origL + ev.clientX - startX) + 'px';
      el.style.top  = (origT + ev.clientY - startY) + 'px';

      // Survol corbeille
      const tr = trash.getBoundingClientRect();
      const overTrash = ev.clientX >= tr.left && ev.clientX <= tr.right &&
                        ev.clientY >= tr.top  && ev.clientY <= tr.bottom;
      trash.classList.toggle('hover', overTrash);
    };

    const onUp = ev => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      el.style.zIndex = '';
      trash.classList.remove('hover');

      // Vérifier corbeille
      const tr = trash.getBoundingClientRect();
      const droppedOnTrash = ev.clientX >= tr.left && ev.clientX <= tr.right &&
                             ev.clientY >= tr.top  && ev.clientY <= tr.bottom;
      if (droppedOnTrash) {
        el.style.transition = 'opacity 0.25s, transform 0.25s';
        el.style.opacity = '0';
        el.style.transform = 'scale(0.2)';
        trash.classList.add('eating');
        setTimeout(() => { el.remove(); trash.classList.remove('eating'); }, 420);
        return;
      }

      // Vérifier si en dehors du canvas → ramener à la position d'origine
      const cr = canvas.getBoundingClientRect();
      const elR = el.getBoundingClientRect();
      const outsideCanvas = elR.right < cr.left || elR.left > cr.right ||
                            elR.bottom < cr.top  || elR.top  > cr.bottom;
      if (outsideCanvas) {
        el.style.transition = 'left 0.25s ease, top 0.25s ease';
        el.style.left = origL + 'px';
        el.style.top  = origT + 'px';
        setTimeout(() => el.style.transition = '', 260);
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
}
// ── Utilitaire ───────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
