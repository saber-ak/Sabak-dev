
const API = 'api';
let currentUser = null;
let currentPage = 'dashboard';

async function apiFetch(endpoint, options = {}) {
  try {
    const res = await fetch(`${API}/${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erreur || 'Erreur serveur');
    return data;
  } catch (e) {
    throw e;
  }
}

function toast(msg, type = 'info') {
  const container = document.getElementById('toast');
  const el = document.createElement('div');
  el.className = `toast-item toast-${type}`;
  el.textContent = msg;
  el.onclick = () => el.remove();
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function showLoader(id) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
}

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function nl2br(str) {
  return (str || '').replace(/\n/g, '<br>');
}

function timeAgo(dateStr) {
  const now = new Date();
  const then = new Date(dateStr);
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return 'à l\'instant';
  if (diff < 3600) return `il y a ${Math.floor(diff/60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff/3600)} h`;
  return `il y a ${Math.floor(diff/86400)} j`;
}

// ── Auth ─────────────────────────────────────────────────────

async function checkAuth() {
  try {
    const data = await apiFetch('auth.php?action=me');
    currentUser = data.user;
    showApp();
  } catch {
    showAuthPage();
  }
}

function showAuthPage() {
  document.getElementById('auth-page').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
}

function showApp() {
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  updateNavUser();
  navigateTo('dashboard');
}

function updateNavUser() {
  document.getElementById('nav-avatar').textContent = currentUser.avatar;
  document.getElementById('nav-name').textContent = `${currentUser.prenom} ${currentUser.nom}`;
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Connexion…';
  try {
    const data = await apiFetch('auth.php?action=login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('login-email').value,
        mot_de_passe: document.getElementById('login-mdp').value,
      }),
    });
    currentUser = data.user;
    toast('Bienvenue ' + currentUser.prenom + ' ! 👋', 'success');
    showApp();
  } catch (err) {
    document.getElementById('login-err').textContent = err.message;
    document.getElementById('login-err').style.display = 'block';
  } finally {
    btn.disabled = false; btn.textContent = 'Se connecter';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Création…';
  try {
    const data = await apiFetch('auth.php?action=register', {
      method: 'POST',
      body: JSON.stringify({
        nom:          document.getElementById('reg-nom').value,
        prenom:       document.getElementById('reg-prenom').value,
        email:        document.getElementById('reg-email').value,
        mot_de_passe: document.getElementById('reg-mdp').value,
      }),
    });
    currentUser = data.user;
    toast('Compte créé avec succès ! 🎉', 'success');
    showApp();
  } catch (err) {
    document.getElementById('reg-err').textContent = err.message;
    document.getElementById('reg-err').style.display = 'block';
  } finally {
    btn.disabled = false; btn.textContent = 'Créer mon compte';
  }
}

async function logout() {
  await apiFetch('auth.php?action=logout', { method: 'POST' });
  currentUser = null;
  showAuthPage();
  toast('À bientôt !', 'info');
}

// ── Navigation ───────────────────────────────────────────────

function navigateTo(page, params = {}) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.sidebar a, .nav-links a').forEach(a => a.classList.remove('active'));

  const el = document.getElementById(`page-${page}`);
  if (el) el.classList.add('active');

  document.querySelectorAll(`[data-page="${page}"]`).forEach(a => a.classList.add('active'));

  currentPage = page;
  window.scrollTo(0, 0);

  switch (page) {
    case 'dashboard': loadDashboard(); break;
    case 'cours':     loadCours(); break;
    case 'forum':     loadForum(); break;
    case 'profil':    loadProfil(); break;
    case 'cours-detail': loadCoursDetail(params.id); break;
    case 'forum-detail': loadForumDetail(params.id); break;
  }
}

// ── Dashboard ────────────────────────────────────────────────

async function loadDashboard() {
  try {
    const stats = await apiFetch('profil.php?stats=1');
    const s = stats;

    document.getElementById('dash-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-value">${s.cours_termine}</div>
        <div class="stat-label">Cours terminés</div>
      </div>
      <div class="stat-card green">
        <div class="stat-value">${s.score_moyen}%</div>
        <div class="stat-label">Score moyen quiz</div>
      </div>
      <div class="stat-card yellow">
        <div class="stat-value">${s.nb_posts}</div>
        <div class="stat-label">Posts forum</div>
      </div>
      <div class="stat-card red">
        <div class="stat-value">${s.nb_projets}</div>
        <div class="stat-label">Projets portfolio</div>
      </div>
    `;

    document.getElementById('dash-progress').innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:.5rem">
        <span style="font-size:.9rem;font-weight:600">Progression globale</span>
        <span style="font-size:.9rem;color:var(--accent)">${s.pct_progression}%</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${s.pct_progression}%"></div></div>
      <div style="font-size:.8rem;color:var(--muted);margin-top:.4rem">${s.cours_termine} / ${s.total_cours} cours complétés</div>
    `;

    const recents = s.recents;
    document.getElementById('dash-recent').innerHTML = recents.length
      ? recents.map(r => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:.65rem 0;border-bottom:1px solid var(--border)">
            <span>${r.icone} ${r.titre}</span>
            <span class="badge badge-green">${r.score_quiz}%</span>
          </div>
        `).join('')
      : '<div class="empty-state"><div class="empty-icon">📚</div><p>Aucun cours terminé pour l\'instant</p></div>';

  } catch (err) {
    toast('Erreur chargement dashboard', 'error');
  }
}

// ── Cours ────────────────────────────────────────────────────

let coursData = [];

async function loadCours(catId = null, search = '') {
  showLoader('cours-list');
  try {
    let url = 'cours.php';
    const params = [];
    if (catId)  params.push(`cat=${catId}`);
    if (search) params.push(`q=${encodeURIComponent(search)}`);
    if (params.length) url += '?' + params.join('&');

    coursData = await apiFetch(url);

    if (!coursData.length) {
      document.getElementById('cours-list').innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><p>Aucun cours trouvé</p></div>';
      return;
    }

    document.getElementById('cours-list').innerHTML = `<div class="grid-3">${coursData.map(coursCard).join('')}</div>`;
  } catch {
    document.getElementById('cours-list').innerHTML = '<div class="empty-state"><p>Erreur de chargement</p></div>';
  }
}

function coursCard(c) {
  const niveauClass = `niveau-${c.niveau}`;
  const niveauLabel = { debutant: 'Débutant', intermediaire: 'Intermédiaire', avance: 'Avancé' }[c.niveau];
  const completeBadge = c.complete ? '<div class="cours-complete-badge">✓ Terminé</div>' : '';
  return `
    <div class="card cours-card" onclick="navigateTo('cours-detail', {id:${c.id}})" style="cursor:pointer">
      ${completeBadge}
      <div class="cat-tag" style="background:${c.couleur}22;color:${c.couleur}">${c.icone} ${c.categorie_nom}</div>
      <div style="margin-top:2.5rem">
        <h3>${c.titre}</h3>
        <p>${c.description || ''}</p>
        <div class="cours-meta">
          <span class="badge ${niveauClass}">${niveauLabel}</span>
          <span>⏱ ${c.duree_min} min</span>
          ${c.score_quiz ? `<span class="badge badge-green">${c.score_quiz}%</span>` : ''}
        </div>
      </div>
    </div>`;
}

async function loadCoursFilters() {
  try {
    const cats = await apiFetch('categories.php');
    const html = `
      <button class="filter-btn active" onclick="filterCours(null, this)">Tous</button>
      ${cats.map(c => `<button class="filter-btn" onclick="filterCours(${c.id}, this)">${c.icone} ${c.nom}</button>`).join('')}
    `;
    document.getElementById('cours-filters').innerHTML = html;
  } catch {}
}

function filterCours(catId, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const search = document.getElementById('cours-search')?.value || '';
  loadCours(catId, search);
}

// ── Cours Détail ─────────────────────────────────────────────

let quizData = [], quizIndex = 0, quizScore = 0, quizAnswered = false;
let currentCoursId = null;

async function loadCoursDetail(id) {
  currentCoursId = id;
  showLoader('cours-detail-content');
  quizData = []; quizIndex = 0; quizScore = 0;

  try {
    const c = await apiFetch(`cours.php?id=${id}`);
    document.getElementById('cours-detail-content').innerHTML = `
      <div style="margin-bottom:1.5rem">
        <button class="btn btn-outline btn-sm" onclick="navigateTo('cours')">← Retour</button>
      </div>
      <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;flex-wrap:wrap">
        <span class="badge" style="background:${c.couleur}22;color:${c.couleur}">${c.icone} ${c.categorie_nom}</span>
        <span class="badge niveau-${c.niveau}">${{debutant:'Débutant',intermediaire:'Intermédiaire',avance:'Avancé'}[c.niveau]}</span>
        <span style="font-size:.8rem;color:var(--muted)">⏱ ${c.duree_min} min</span>
        ${c.ma_progression?.complete ? '<span class="badge badge-green">✓ Terminé · ' + c.ma_progression.score_quiz + '%</span>' : ''}
      </div>
      <h1 style="font-size:1.75rem;font-weight:800;margin-bottom:1.25rem">${c.titre}</h1>

      <div class="card cours-content" style="margin-bottom:1.5rem">
        ${c.contenu || '<p>Contenu du cours à venir...</p>'}
      </div>

      ${c.quiz?.length ? `
        <div class="card" id="quiz-section">
          <h2 style="font-size:1.15rem;font-weight:700;margin-bottom:1.25rem">🧠 Quiz de validation</h2>
          <div id="quiz-area"></div>
        </div>` : ''}
    `;

    if (c.quiz?.length) {
      quizData = c.quiz;
      renderQuizQuestion();
    }
  } catch {
    toast('Erreur chargement cours', 'error');
  }
}

function renderQuizQuestion() {
  if (quizIndex >= quizData.length) {
    const pct = Math.round(quizScore / quizData.length * 100);
    document.getElementById('quiz-area').innerHTML = `
      <div class="quiz-result">
        <div class="quiz-score">${pct}%</div>
        <div style="font-size:1rem;color:var(--muted);margin:.5rem 0 1.5rem">${quizScore}/${quizData.length} bonnes réponses</div>
        <div style="font-size:1.5rem;margin-bottom:1.5rem">${pct >= 60 ? '🎉 Bravo !' : '💪 Réessaie !'}</div>
        <button class="btn btn-accent" onclick="saveQuiz(${pct})">Valider mon score</button>
      </div>`;
    return;
  }

  const q = quizData[quizIndex];
  const opts = [
    { k: 'a', v: q.reponse_a },
    { k: 'b', v: q.reponse_b },
    { k: 'c', v: q.reponse_c },
    { k: 'd', v: q.reponse_d },
  ];
  document.getElementById('quiz-area').innerHTML = `
    <div class="quiz-progress">Question ${quizIndex+1} / ${quizData.length}</div>
    <div class="quiz-question">${q.question}</div>
    <div class="quiz-options">
      ${opts.map(o => `<button class="quiz-opt" onclick="answerQuiz('${o.k}', '${q.bonne_rep}', this)">${o.v}</button>`).join('')}
    </div>`;
}

function answerQuiz(chosen, correct, btn) {
  if (quizAnswered) return;
  quizAnswered = true;
  document.querySelectorAll('.quiz-opt').forEach(b => { b.disabled = true; });
  if (chosen === correct) {
    btn.classList.add('correct');
    quizScore++;
  } else {
    btn.classList.add('wrong');
    document.querySelectorAll('.quiz-opt')[['a','b','c','d'].indexOf(correct)].classList.add('correct');
  }
  setTimeout(() => {
    quizIndex++;
    quizAnswered = false;
    renderQuizQuestion();
  }, 1200);
}

async function saveQuiz(score) {
  try {
    await apiFetch('cours.php?action=progression', {
      method: 'POST',
      body: JSON.stringify({ cours_id: currentCoursId, score }),
    });
    toast(score >= 60 ? `Cours validé avec ${score}% ! 🎉` : `Score : ${score}%. Continue ! 💪`, score >= 60 ? 'success' : 'info');
  } catch {
    toast('Erreur sauvegarde', 'error');
  }
}

// ── Forum ────────────────────────────────────────────────────

async function loadForum(search = '') {
  showLoader('forum-list');
  try {
    let url = 'forum.php';
    if (search) url += `?q=${encodeURIComponent(search)}`;
    const posts = await apiFetch(url);

    document.getElementById('forum-list').innerHTML = posts.length
      ? posts.map(forumCard).join('')
      : '<div class="empty-state"><div class="empty-icon">💬</div><p>Aucun post pour l\'instant. Sois le premier !</p></div>';
  } catch {
    document.getElementById('forum-list').innerHTML = '<div class="empty-state"><p>Erreur de chargement</p></div>';
  }
}

function forumCard(p) {
  return `
    <div class="card forum-post-card" onclick="navigateTo('forum-detail', {id:${p.id}})">
      <h3>${p.titre}</h3>
      <p style="font-size:.85rem;color:var(--muted);margin:.3rem 0 .75rem;line-height:1.5">${p.contenu.substring(0,120)}${p.contenu.length>120?'…':''}</p>
      <div class="forum-meta">
        <span class="avatar-sm">${p.avatar}</span>
        <span>${p.prenom} ${p.nom}</span>
        <span>💬 ${p.nb_reponses} réponse${p.nb_reponses!=1?'s':''}</span>
        <span>${timeAgo(p.cree_le)}</span>
        ${p.user_id == currentUser?.id ? `<button class="btn btn-danger btn-sm" onclick="event.stopPropagation();deletePost(${p.id})">Supprimer</button>` : ''}
      </div>
    </div>`;
}

async function loadForumDetail(id) {
  showLoader('forum-detail-content');
  try {
    const post = await apiFetch(`forum.php?id=${id}`);
    document.getElementById('forum-detail-content').innerHTML = `
      <div style="margin-bottom:1.5rem">
        <button class="btn btn-outline btn-sm" onclick="navigateTo('forum')">← Retour au forum</button>
      </div>
      <div class="card forum-detail" style="margin-bottom:1.5rem">
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem">
          <div class="reply-avatar">${post.avatar}</div>
          <div>
            <div style="font-weight:600">${post.prenom} ${post.nom}</div>
            <div style="font-size:.8rem;color:var(--muted)">${timeAgo(post.cree_le)}</div>
          </div>
        </div>
        <h2 style="font-size:1.2rem;font-weight:700;margin-bottom:.75rem">${post.titre}</h2>
        <p style="color:#b8bcc8;line-height:1.8">${nl2br(post.contenu)}</p>
      </div>

      <h3 style="font-size:1rem;font-weight:700;margin-bottom:1rem">💬 ${post.reponses.length} Réponse${post.reponses.length!=1?'s':''}</h3>
      <div id="reponses-list">
        ${post.reponses.map(r => `
          <div class="forum-reply">
            <div class="reply-avatar">${r.avatar}</div>
            <div class="reply-content">
              <div class="reply-author">${r.prenom} ${r.nom} <span style="font-weight:400;color:var(--muted);font-size:.8rem">· ${timeAgo(r.cree_le)}</span></div>
              <div class="reply-text">${nl2br(r.contenu)}</div>
            </div>
          </div>`).join('') || '<p style="color:var(--muted);font-size:.9rem">Pas encore de réponses. Sois le premier à répondre !</p>'}
      </div>

      <div class="card" style="margin-top:1.5rem">
        <h4 style="font-weight:600;margin-bottom:1rem">Ajouter une réponse</h4>
        <textarea id="reply-text" class="form-control" rows="3" placeholder="Ta réponse…"></textarea>
        <button class="btn btn-accent" style="margin-top:.75rem" onclick="submitReply(${id})">Envoyer</button>
      </div>`;
  } catch {
    toast('Erreur chargement post', 'error');
  }
}

async function submitReply(postId) {
  const contenu = document.getElementById('reply-text').value.trim();
  if (!contenu) return toast('Écris quelque chose !', 'error');
  try {
    const r = await apiFetch('forum.php?action=reponse', {
      method: 'POST',
      body: JSON.stringify({ contenu, post_id: postId }),
    });
    document.getElementById('reply-text').value = '';
    const list = document.getElementById('reponses-list');
    list.innerHTML += `
      <div class="forum-reply">
        <div class="reply-avatar">${r.avatar}</div>
        <div class="reply-content">
          <div class="reply-author">${r.prenom} ${r.nom} <span style="font-weight:400;color:var(--muted);font-size:.8rem">· à l'instant</span></div>
          <div class="reply-text">${nl2br(r.contenu)}</div>
        </div>
      </div>`;
    toast('Réponse publiée !', 'success');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function submitPost() {
  const titre   = document.getElementById('post-titre').value.trim();
  const contenu = document.getElementById('post-contenu').value.trim();
  if (!titre || !contenu) return toast('Titre et contenu requis', 'error');
  try {
    await apiFetch('forum.php', {
      method: 'POST',
      body: JSON.stringify({ titre, contenu }),
    });
    closeModal('modal-post');
    document.getElementById('post-titre').value = '';
    document.getElementById('post-contenu').value = '';
    toast('Post publié ! 🎉', 'success');
    loadForum();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function deletePost(id) {
  if (!confirm('Supprimer ce post ?')) return;
  try {
    await apiFetch(`forum.php?id=${id}`, { method: 'DELETE' });
    toast('Post supprimé', 'info');
    loadForum();
  } catch (e) {
    toast(e.message, 'error');
  }
}

// ── Profil ───────────────────────────────────────────────────

async function loadProfil() {
  try {
    const [user, projets] = await Promise.all([
      apiFetch('profil.php'),
      apiFetch('profil.php?projets=1'),
    ]);

    document.getElementById('profil-header-content').innerHTML = `
      <div class="profil-avatar-big">${user.avatar}</div>
      <div style="flex:1">
        <div class="profil-name">${user.prenom} ${user.nom}</div>
        <div class="profil-email">${user.email}</div>
        <div style="font-size:.85rem;color:var(--muted);margin-top:.5rem">${user.bio || 'Aucune bio renseignée'}</div>
      </div>
      <button class="btn btn-outline btn-sm" onclick="openEditProfil()">✏️ Modifier</button>
    `;

    document.getElementById('projets-list').innerHTML = projets.length
      ? `<div class="grid-2">${projets.map(projetCard).join('')}</div>`
      : '<div class="empty-state"><div class="empty-icon">💼</div><p>Aucun projet ajouté</p></div>';

  } catch {
    toast('Erreur chargement profil', 'error');
  }
}

function projetCard(p) {
  const techs = (p.technologies || '').split(',').filter(t => t.trim());
  return `
    <div class="card projet-card">
      <div style="display:flex;justify-content:space-between;align-items:start">
        <h3 style="font-size:1rem;font-weight:700">${p.titre}</h3>
        <button class="btn btn-danger btn-sm" onclick="deleteProjet(${p.id})">🗑</button>
      </div>
      <p style="font-size:.85rem;color:var(--muted);margin:.5rem 0">${p.description || 'Pas de description'}</p>
      ${p.lien_github ? `<a href="${p.lien_github}" target="_blank" class="btn btn-outline btn-sm" style="margin-top:.5rem">🔗 GitHub</a>` : ''}
      ${techs.length ? `<div class="tech-tags">${techs.map(t=>`<span class="tech-tag">${t.trim()}</span>`).join('')}</div>` : ''}
    </div>`;
}

async function submitProjet() {
  const titre = document.getElementById('proj-titre').value.trim();
  if (!titre) return toast('Titre requis', 'error');
  try {
    await apiFetch('profil.php?action=projet', {
      method: 'POST',
      body: JSON.stringify({
        titre,
        description:  document.getElementById('proj-desc').value,
        lien_github:  document.getElementById('proj-github').value,
        technologies: document.getElementById('proj-tech').value,
      }),
    });
    closeModal('modal-projet');
    ['proj-titre','proj-desc','proj-github','proj-tech'].forEach(id => document.getElementById(id).value = '');
    toast('Projet ajouté ! 💼', 'success');
    loadProfil();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function deleteProjet(id) {
  if (!confirm('Supprimer ce projet ?')) return;
  try {
    await apiFetch(`profil.php?projet_id=${id}`, { method: 'DELETE' });
    toast('Projet supprimé', 'info');
    loadProfil();
  } catch (e) {
    toast(e.message, 'error');
  }
}

function openEditProfil() {
  document.getElementById('edit-nom').value    = currentUser.nom;
  document.getElementById('edit-prenom').value = currentUser.prenom;
  document.getElementById('edit-bio').value    = currentUser.bio || '';
  document.getElementById('edit-avatar').value = currentUser.avatar;
  openModal('modal-edit-profil');
}

async function submitEditProfil() {
  try {
    const data = await apiFetch('profil.php', {
      method: 'PUT',
      body: JSON.stringify({
        nom:    document.getElementById('edit-nom').value,
        prenom: document.getElementById('edit-prenom').value,
        bio:    document.getElementById('edit-bio').value,
        avatar: document.getElementById('edit-avatar').value,
      }),
    });
    currentUser = data.user;
    updateNavUser();
    closeModal('modal-edit-profil');
    toast('Profil mis à jour !', 'success');
    loadProfil();
  } catch (e) {
    toast(e.message, 'error');
  }
}

// ── Init ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadCoursFilters();

  // Auth tabs
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.auth-tab, .auth-form').forEach(el => el.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`form-${tab.dataset.tab}`).classList.add('active');
    };
  });

  // Recherche cours
  document.getElementById('cours-search')?.addEventListener('input', e => {
    const activeFilter = document.querySelector('.filter-btn.active');
    const catId = activeFilter?.dataset.catId || null;
    loadCours(catId, e.target.value);
  });

  // Recherche forum
  document.getElementById('forum-search')?.addEventListener('input', e => {
    loadForum(e.target.value);
  });

  // Fermer modals au clic sur overlay
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });
});
