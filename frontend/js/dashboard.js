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

// ── Chargement des projets ────────────────────────────────
async function loadProjects() {
  const grid = document.getElementById('projectsGrid');
  const empty = document.getElementById('emptyState');

  try {
    const projects = await apiFetch('/projects');
    if (projects.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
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

// ── Utilitaire ───────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
