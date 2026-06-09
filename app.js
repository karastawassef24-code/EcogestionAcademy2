const D17_PHONE_NUMBER = "+216 24499751";
const ADMIN_EMAIL = "admin@ecogestion.tn";
const BACKEND_DOWN_MESSAGE = "Le backend n'est pas lancé. Ouvre start-backend.bat puis utilise http://localhost:3000";
const fallbackSubjects = [
  {
    slug: "mathematique",
    name: "Mathématiques",
    group: "Matière principale",
    description: "Suites, fonctions, logarithmes, exponentielles, intégrales, probabilités, statistiques, matrices et graphes.",
    chapters: [
      "Suites réelles",
      "Étude de fonctions",
      "Logarithme népérien et fonctions exponentielles",
      "Calcul intégral",
      "Probabilités",
      "Statistiques à deux variables",
      "Matrices et systèmes d'équations linéaires",
      "Théorie des graphes",
    ],
  },
  {
    slug: "gestion",
    name: "Gestion",
    group: "Matière principale",
    description: "Entreprise, approvisionnement, production, commercial, ressources humaines et finance.",
    chapters: [
      "Chapitre 1 : L'entreprise et son environnement",
      "Chapitre 2 : La fonction approvisionnement (Gestion des stocks)",
      "Chapitre 3 : La fonction production",
      "Chapitre 4 : La fonction commerciale",
      "Chapitre 5 : La fonction ressources humaines",
      "Chapitre 6 : La fonction financière",
    ],
  },
  {
    slug: "economie",
    name: "Économie",
    group: "Matière principale",
    description: "Consommateur, producteur, croissance, développement durable, déséquilibres macroéconomiques et rôle de l'État.",
    chapters: [
      "THÈME 1 : Le comportement et l'équilibre du consommateur",
      "THÈME 2 : Le comportement et l'équilibre du producteur",
      "THÈME 3 : La croissance économique et le développement durable",
      "THÈME 4 : Les grands déséquilibres macroéconomiques et le rôle de l'État",
    ],
  },
  {
    slug: "francais",
    name: "Français",
    group: "Autre matière",
    description: "Souvenirs, histoires d'amour, liberté, guerre et paix.",
    chapters: [
      "Module n°1 : Souvenirs et nostalgie",
      "Module n°2 : Histoires d'amour",
      "Module n°3 : Liberté, j'écris ton nom...",
      "Module n°4 : Guerre et paix",
    ],
  },
  {
    slug: "anglais",
    name: "Anglais",
    group: "Autre matière",
    description: "Education, technology, cyber-crime, ecology, environment and global issues.",
    chapters: [
      "Unit 1: Education & School Life",
      "Unit 2: Science and Technology / Cyber-Crime",
      "Unit 3: Ecology and Environment",
      "Unit 4: Society and Global Issues / Urban Migration",
    ],
  },
  {
    slug: "histoire",
    name: "التاريخ",
    group: "Autre matière",
    description: "العالم المعاصر من 1914 إلى 1945 والعالم المعاصر بعد 1945.",
    chapters: ["المحور الأول: العالم المعاصر من 1914 إلى 1945", "المحور الثاني: العالم المعاصر بعد 1945"],
  },
  {
    slug: "geographie",
    name: "الجغرافية",
    group: "Matière principale",
    description: "مجال عالمي مترابط ومتفاوت، الأقطاب المتحكمة في المجال العالمي، والجنوب.",
    chapters: [
      "المحور الأول: مجال عالمي مترابط و متفاوت",
      "المحور الثاني: الأقطاب المتحكمة في المجال العالمي",
      "المحور الثالث: الجنوب (البرازيل)",
    ],
  },
  {
    slug: "philosophie",
    name: "Philosophie",
    group: "Autre matière",
    description: "L'humain, l'État, la citoyenneté, la connaissance et les valeurs.",
    chapters: ["المحور الأول: الإنساني بين الكثرة والوحدة", "المحور الثاني: الدولة والمواطنة", "المحور الثالث: في المعرفة والقيم"],
  },
  {
    slug: "arabe",
    name: "العربية",
    group: "Autre matière",
    description: "شواغل الفكر العربي الحديث والمعاصر، الفن والأدب، وقضايا الراهن.",
    chapters: [
      "المحور الأول: من شواغل الفكر العربي الحديث والمعاصر",
      "المحور الثاني: في الفن والأدب",
      "المحور الثالث: من قضايا الراهن",
    ],
  },
  {
    slug: "informatique",
    name: "Informatique",
    group: "Autre matière",
    description: "Algorithmique, bases de données, tableur et exercices corrigés.",
    chapters: ["Algorithmique", "Structures de données", "Bases de données", "Tableur", "Web", "Applications"],
  },
  {
    slug: "option",
    name: "Option",
    group: "Autre matière",
    description: "Contenu adaptable selon l'option choisie par l'élève.",
    chapters: ["Chapitre 1", "Chapitre 2", "Chapitre 3", "Chapitre 4", "Chapitre 5", "Chapitre 6"],
  },
];
const state = {
  user: null,
  subjects: [],
  documents: [],
  admin: null,
  route: "home",
  selectedSubject: "",
  selectedType: "resume",
  selectedChapter: "",
};

const routes = {
  home: renderHome,
  login: renderLogin,
  signup: renderSignup,
  library: renderLibrary,
  subject: renderSubject,
  documents: renderDocuments,
  subscribe: renderSubscribe,
  profile: renderProfile,
  help: renderHelp,
  admin: renderAdmin,
  codes: renderCodes,
  viewer: renderViewer,
};

boot();

async function boot() {
  const data = await api("/api/bootstrap").catch(() => ({ user: null, subjects: fallbackSubjects, backendDown: true }));
  state.user = data.user;
  state.subjects = data.subjects?.length ? data.subjects : fallbackSubjects;
  state.route = location.hash.replace("#", "") || "home";
  window.addEventListener("hashchange", () => navigate(location.hash.replace("#", "") || "home", false));
  document.addEventListener("click", handleRouteClick);
  renderShell();
  render();
  if (data.backendDown) toast(BACKEND_DOWN_MESSAGE);
}

function handleRouteClick(event) {
  const target = event.target.closest("[data-route]");
  if (!target) return;
  event.preventDefault();
  navigate(target.dataset.route);
}

function navigate(route, updateHash = true) {
  state.route = routes[route] ? route : "home";
  if (updateHash) location.hash = state.route;
  renderShell();
  render();
}

function renderShell() {
  const nav = document.getElementById("mainNav");
  const actions = document.getElementById("accountActions");
  const studentLinks = [
    ["home", "Accueil"],
    ["library", "Bibliothèque"],
    ["help", "Aide"],
  ];
  const authLinks = state.user
    ? state.user.role === "admin"
      ? [["admin", "Admin"], ["codes", "Codes reçus"]]
      : [["subscribe", "Premium D17"], ["profile", "Profil"]]
    : [["login", "Connexion"]];
  nav.innerHTML = [...studentLinks, ...authLinks].map(([route, label]) => `<button type="button" data-route="${route}">${label}</button>`).join("");
  actions.innerHTML = state.user
    ? `${avatar(state.user)}<span class="tag">${state.user.role === "admin" ? "Admin" : state.user.premium ? "Premium" : "Gratuit"}</span><button type="button" id="logoutBtn">Déconnexion</button>`
    : `<button type="button" data-route="login">Connexion</button><button type="button" data-route="signup">Inscription</button>`;
  document.getElementById("logoutBtn")?.addEventListener("click", logout);
}

function render() {
  document.getElementById("app").innerHTML = "";
  routes[state.route]();
}

function renderHome() {
  setApp(`
    <section class="hero">
      <div class="hero-content">
        <p class="eyebrow">Baccalauréat Économie et Gestion - Tunisie</p>
        <h1>EcoGestion Academy</h1>
        <p class="hero-copy">Résumés, exercices corrigés, anciens bacs, corrections et espace premium D17 dans une seule plateforme.</p>
        <div class="hero-actions">
          <button class="btn primary" data-route="${state.user ? "library" : "signup"}">${state.user ? "Ouvrir ma bibliothèque" : "Créer un compte"}</button>
          <button class="btn secondary" data-route="library">Voir les matières</button>
        </div>
      </div>
      <div class="hero-panel">
        ${stat("+1000", "Élèves inscrits")}
        ${stat("+500", "Documents")}
        ${stat("83%", "Taux de réussite")}
        ${stat("11", "Matières disponibles")}
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><p class="eyebrow">Programme organisé</p><h2>Tout pour réviser efficacement</h2></div>
      <div class="feature-grid">
        ${feature("01", "Résumés clairs", "Fiches courtes pour chaque chapitre.")}
        ${feature("02", "Exercices corrigés", "Séries et corrections par matière.")}
        ${feature("03", "Bacs précédents", "Anciens sujets depuis 2013.")}
        ${feature("04", "Premium D17", "Validation admin après preuve de paiement.")}
      </div>
    </section>
  `);
}

function renderLogin() {
  setApp(`
    <section class="auth-view">
      <form class="auth-card" id="loginForm">
        <p class="eyebrow">Connexion</p>
        <h2>Bienvenue</h2>
        <label>Email<input type="email" name="email" required placeholder="eleve@email.com" /></label>
        <label>Mot de passe<input type="password" name="password" required placeholder="Votre mot de passe" /></label>
        <button class="btn primary full" type="submit">Se connecter</button>
        <button class="link-button" type="button" id="forgotBtn">Mot de passe oublié ?</button>
        <p class="form-note">Admin: connecte-toi ici avec ${ADMIN_EMAIL} et le mot de passe admin.</p>
      </form>
    </section>
  `);
  document.getElementById("loginForm").addEventListener("submit", login);
  document.getElementById("forgotBtn").addEventListener("click", renderForgot);
}

function renderSignup() {
  setApp(`
    <section class="auth-view">
      <form class="auth-card" id="signupForm">
        <p class="eyebrow">Inscription</p>
        <h2>Créer un compte élève</h2>
        <label>Nom complet<input name="name" required placeholder="Votre nom" /></label>
        <label>Email<input type="email" name="email" required placeholder="eleve@email.com" /></label>
        <label>Région<select name="region">${regions().map((r) => `<option>${r}</option>`).join("")}</select></label>
        <label>Genre<select name="gender"><option>Homme</option><option>Femme</option></select></label>
        <label>Mot de passe<input type="password" name="password" minlength="6" required placeholder="Minimum 6 caractères" /></label>
        <button class="btn primary full" type="submit">Créer mon compte</button>
      </form>
    </section>
  `);
  document.getElementById("signupForm").addEventListener("submit", signup);
}

function renderForgot() {
  setApp(`
    <section class="auth-view">
      <form class="auth-card" id="forgotForm">
        <p class="eyebrow">Mot de passe oublié</p>
        <h2>Recevoir un code</h2>
        <label>Email du compte<input type="email" name="email" required /></label>
        <button class="btn primary full" type="submit">Envoyer le code</button>
        <p class="form-note" id="forgotStatus"></p>
      </form>
      <form class="auth-card" id="resetForm">
        <p class="eyebrow">Vérification</p>
        <h2>Nouveau mot de passe</h2>
        <label>Email<input type="email" name="email" required /></label>
        <label>Code<input name="code" required maxlength="6" /></label>
        <label>Nouveau mot de passe<input type="password" name="password" minlength="6" required /></label>
        <button class="btn primary full" type="submit">Changer le mot de passe</button>
      </form>
    </section>
  `);
  document.getElementById("forgotForm").addEventListener("submit", requestCode);
  document.getElementById("resetForm").addEventListener("submit", confirmCode);
}

function renderLibrary() {
  setApp(`
    <section class="view active">
      <div class="page-title"><p class="eyebrow">Espace élève</p><h2>Les 11 matières du bac Eco-Gestion</h2><p>${state.user?.premium ? "Premium actif: tout est débloqué." : "Le premier chapitre est gratuit. Le reste est premium."}</p></div>
      <section class="subject-grid">${state.subjects.map(subjectCard).join("")}</section>
    </section>
  `);
}

function renderSubject() {
  const subject = state.subjects.find((item) => item.slug === state.selectedSubject) || state.subjects[0];
  if (!subject) return renderLibrary();
  const years = Array.from({ length: new Date().getFullYear() - 2012 }, (_, i) => new Date().getFullYear() - i);
  setApp(`
    <section class="view active">
      <div class="page-title"><p class="eyebrow">${subject.group}</p><h2>${subject.name}</h2><p>${subject.description}</p></div>
      <div class="subject-sections">
        ${subjectSection(subject, "resume", "Résumés", subject.chapters)}
        ${subjectSection(subject, "exercice", "Exercices", subject.chapters)}
        ${subjectSection(subject, "bac", "Bacs précédents", years.map(String))}
      </div>
    </section>
  `);
}

async function renderDocuments() {
  requireLogin();
  const docs = await api(`/api/documents`).then((r) => r.documents).catch(() => []);
  const filtered = docs.filter((doc) => doc.subjectSlug === state.selectedSubject && doc.type === state.selectedType && doc.chapter === state.selectedChapter);
  setApp(`
    <section class="view active">
      <div class="page-title"><p class="eyebrow">${labelType(state.selectedType)}</p><h2>${state.selectedChapter}</h2><p>${filtered.length ? "PDF disponibles." : "Aucun PDF ajouté pour cette partie."}</p></div>
      <section class="document-page-grid">
        ${filtered.map((doc) => `<article class="resource-card"><span class="tag">${doc.subjectName}</span><h3>${doc.title}</h3><p>${doc.chapter}</p><div class="resource-actions"><button class="btn primary" data-view-doc="${doc.id}">Ouvrir</button><a class="btn secondary" href="${pdfUrl(doc)}" download="${safeFile(doc.fileName)}">Télécharger</a></div></article>`).join("") || `<article class="resource-card"><h3>Aucun PDF</h3><p>L'admin n'a pas encore ajouté de document.</p></article>`}
      </section>
    </section>
  `);
  document.querySelectorAll("[data-view-doc]").forEach((button) => {
    button.addEventListener("click", () => {
      state.currentDoc = docs.find((doc) => doc.id === button.dataset.viewDoc);
      navigate("viewer");
    });
  });
}

function renderSubscribe() {
  requireLogin();
  setApp(`
    <section class="view active">
      <div class="page-title"><p class="eyebrow">Abonnement premium</p><h2>Payer par D17 puis envoyer la preuve</h2><p>L'accès sera activé après validation admin.</p></div>
      <div class="subscribe-layout">
        <section class="payment-box"><h3>Coordonnées D17</h3><div class="payment-number">${D17_PHONE_NUMBER}</div><ol class="steps"><li>Connecte-toi.</li><li>Envoie le paiement avec D17.</li><li>Ajoute la capture.</li><li>Attends la validation admin.</li></ol></section>
        <form class="proof-form" id="proofForm"><h3>Envoyer la capture</h3><label>Message<textarea name="message" rows="5"></textarea></label><label>Capture<input type="file" name="proof" accept="image/*" required /></label><button class="btn primary full" type="submit">Envoyer ma demande</button></form>
      </div>
    </section>
  `);
  document.getElementById("proofForm").addEventListener("submit", sendProof);
}

function renderProfile() {
  requireLogin();
  setApp(`
    <section class="view active">
      <div class="page-title"><p class="eyebrow">Profil</p><h2>Mon compte</h2></div>
      <div class="profile-layout">
        <section class="profile-summary">${avatar(state.user, true)}<h3>${state.user.name}</h3><p>${state.user.email}</p><div class="profile-info-grid"><div><strong>Région</strong><span>${state.user.region || "Non définie"}</span></div><div><strong>Genre</strong><span>${state.user.gender || "Non défini"}</span></div><div><strong>Statut</strong><span>${state.user.premium ? "Premium" : "Gratuit"}</span></div><div><strong>Rôle</strong><span>${state.user.role}</span></div></div></section>
        <form class="profile-form" id="profileForm"><label>Nom<input name="name" value="${state.user.name || ""}" /></label><label>Région<select name="region">${regions().map((r) => `<option ${state.user.region === r ? "selected" : ""}>${r}</option>`).join("")}</select></label><label>Genre<select name="gender"><option ${state.user.gender === "Homme" ? "selected" : ""}>Homme</option><option ${state.user.gender === "Femme" ? "selected" : ""}>Femme</option></select></label><button class="btn primary full">Mettre à jour</button></form>
      </div>
    </section>
  `);
  document.getElementById("profileForm").addEventListener("submit", updateProfile);
}

function renderHelp() {
  requireLogin();
  setApp(`
    <section class="view active">
      <div class="page-title"><p class="eyebrow">Aide</p><h2>Contacter l'admin</h2></div>
      <div class="help-layout"><section class="quick-questions"><h3>Questions rapides</h3>${["Je n'arrive pas à ouvrir un PDF", "Mon premium n'est pas actif", "J'ai payé par D17"].map((q) => `<button data-question="${q}">${q}</button>`).join("")}</section><section class="chat-panel"><div class="chat-messages" id="chatMessages"></div><form class="chat-form" id="chatForm"><textarea name="text" rows="3" placeholder="Message"></textarea><button class="btn primary">Envoyer</button></form></section></div>
    </section>
  `);
  document.querySelectorAll("[data-question]").forEach((button) => button.addEventListener("click", () => (document.querySelector("[name=text]").value = button.dataset.question)));
  document.getElementById("chatForm").addEventListener("submit", sendChat);
  loadChats();
}

async function renderAdmin() {
  requireAdmin();
  state.admin = await api("/api/admin/summary").catch(() => null);
  if (!state.admin) return;
  const s = state.admin.stats;
  setApp(`
    <section class="admin-shell">
      <section class="admin-stats">${stat(s.students, "Élèves inscrits")}${stat(s.premium, "Premium")}${stat(s.requests, "Demandes D17")}${stat(s.codes, "Codes reçus")}${stat(s.chats, "Messages aide")}</section>
      <section class="admin-management">
        ${adminPanel("Demandes D17", "pendingBadge", renderRequests())}
        ${adminPanel("Ajouter un PDF", "", renderPdfForm())}
        ${adminPanel("Comptes inscrits", "", renderStudents())}
        ${adminPanel("Messages des élèves", "chatBadge", renderAdminChats())}
        ${adminPanel("Alertes documents", "", renderAlerts())}
      </section>
    </section>
  `);
  bindAdmin();
}

async function renderCodes() {
  requireAdmin();
  const admin = await api("/api/admin/summary").catch(() => null);
  setApp(`
    <section class="admin-shell">
      <section class="admin-panel">
        <div class="panel-heading"><div><p class="eyebrow">Mot de passe oublié</p><h2>Codes reçus</h2></div><span class="tag">${admin?.resets?.filter((r) => !r.used).length || 0} actifs</span></div>
        <div class="password-reset-list">${(admin?.resets || []).map((r) => `<article class="password-reset-card"><span class="tag">${r.used ? "Utilisé" : r.status}</span><h3>${r.userName}</h3><p>${r.userEmail}</p><p>Depuis: ${r.fromEmail}</p><div class="verification-code">${r.code}</div><p class="muted">${formatDate(r.createdAt)}</p></article>`).join("") || `<p class="muted">Aucun code reçu.</p>`}</div>
      </section>
    </section>
  `);
}

function renderViewer() {
  requireLogin();
  const doc = state.currentDoc;
  if (!doc) return navigate("library");
  setApp(`
    <section class="protected-viewer">
      <div class="protected-heading"><p class="eyebrow">Document protégé</p><h1>${doc.title}</h1><p>${doc.subjectName} - ${doc.chapter}</p></div>
      <div class="pdf-protection-shell"><div class="watermark">${state.user.name} - ${state.user.email}</div><iframe src="${pdfUrl(doc)}#toolbar=0"></iframe></div>
    </section>
  `);
  document.addEventListener("copy", blockDocAction);
  document.addEventListener("contextmenu", blockDocAction);
}

async function login(event) {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  const data = await api("/api/auth/login", { method: "POST", body }).catch((error) => toast(error.message));
  if (!data) return;
  state.user = data.user;
  toast(`Connecté: ${state.user.name}`);
  navigate(state.user.role === "admin" ? "admin" : "library");
}

async function signup(event) {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  const data = await api("/api/auth/signup", { method: "POST", body }).catch((error) => toast(error.message));
  if (!data) return;
  state.user = data.user;
  toast("Compte créé.");
  navigate("subscribe");
}

async function logout() {
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  state.user = null;
  state.admin = null;
  toast("Déconnecté.");
  navigate("home");
}

async function requestCode(event) {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  const data = await api("/api/password/request", { method: "POST", body }).catch((error) => toast(error.message));
  if (!data) return;
  document.querySelector("#resetForm [name=email]").value = body.email;
  document.getElementById("forgotStatus").textContent = data.reset.status === "email-sent" ? "Code envoyé par email." : `Email non envoyé: ${data.reset.emailError || "voir admin"}`;
}

async function confirmCode(event) {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  const data = await api("/api/password/confirm", { method: "POST", body }).catch((error) => toast(error.message));
  if (!data) return;
  toast("Mot de passe changé.");
  navigate("login");
}

async function sendProof(event) {
  event.preventDefault();
  const file = event.target.proof.files[0];
  const image = await readFile(file);
  const data = await api("/api/premium-requests", { method: "POST", body: { message: event.target.message.value, image } }).catch((error) => toast(error.message));
  if (!data) return;
  event.target.reset();
  toast("Demande envoyée à l'admin.");
}

async function updateProfile(event) {
  event.preventDefault();
  const data = await api("/api/me", { method: "PATCH", body: Object.fromEntries(new FormData(event.target)) }).catch((error) => toast(error.message));
  if (!data) return;
  state.user = data.user;
  toast("Profil mis à jour.");
  renderShell();
  renderProfile();
}

async function sendChat(event) {
  event.preventDefault();
  const data = await api("/api/chats", { method: "POST", body: Object.fromEntries(new FormData(event.target)) }).catch((error) => toast(error.message));
  if (!data) return;
  event.target.reset();
  loadChats();
}

async function loadChats() {
  const box = document.getElementById("chatMessages");
  if (!box) return;
  const data = await api("/api/chats").catch(() => ({ chats: [] }));
  box.innerHTML = data.chats.map((m) => `<article class="chat-message ${m.from === "admin" ? "admin-message" : "student-message"}"><strong>${m.from === "admin" ? "Admin" : "Moi"}</strong><p>${m.text}</p><small>${formatDate(m.createdAt)}</small></article>`).join("") || `<div class="chat-empty">Aucun message.</div>`;
}

function bindAdmin() {
  document.getElementById("pdfForm")?.addEventListener("submit", addPdf);
  document.querySelectorAll("[data-approve]").forEach((b) => b.addEventListener("click", () => decideRequest(b.dataset.approve, "approved")));
  document.querySelectorAll("[data-reject]").forEach((b) => b.addEventListener("click", () => decideRequest(b.dataset.reject, "rejected")));
  document.querySelectorAll("[data-premium]").forEach((b) => b.addEventListener("click", () => togglePremium(b.dataset.premium, b.dataset.active !== "true")));
  document.querySelectorAll(".admin-reply-form").forEach((form) => form.addEventListener("submit", replyChat));
}

async function addPdf(event) {
  event.preventDefault();
  const form = event.target;
  const subject = state.subjects.find((s) => s.slug === form.subjectSlug.value);
  const file = form.file.files[0];
  const body = {
    subjectSlug: subject.slug,
    subjectName: subject.name,
    type: form.type.value,
    chapter: form.chapter.value,
    title: form.title.value,
    fileName: file.name,
    data: await readFile(file),
    free: form.free.checked,
  };
  const data = await api("/api/admin/documents", { method: "POST", body }).catch((error) => toast(error.message));
  if (!data) return;
  toast("PDF ajouté.");
  renderAdmin();
}

async function decideRequest(id, status) {
  const days = status === "approved" ? Number(prompt("Nombre de jours premium ?", "330") || 330) : 0;
  await api(`/api/admin/requests/${id}`, { method: "PATCH", body: { status, days } }).catch((error) => toast(error.message));
  renderAdmin();
}

async function togglePremium(id, premium) {
  await api(`/api/admin/users/${id}`, { method: "PATCH", body: { premium, days: 330 } }).catch((error) => toast(error.message));
  renderAdmin();
}

async function replyChat(event) {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  await api("/api/admin/chats", { method: "POST", body }).catch((error) => toast(error.message));
  renderAdmin();
}

async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      method: options.method || "GET",
      headers: { "Content-Type": "application/json" },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(BACKEND_DOWN_MESSAGE);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Erreur serveur.");
  return data;
}

function subjectCard(subject) {
  return `<button class="subject-card" type="button" data-subject="${subject.slug}"><span class="tag">${subject.group}</span><strong>${subject.name}</strong><p>${subject.description}</p><div class="download">Ouvrir la matière</div></button>`;
}

function subjectSection(subject, type, title, items) {
  return `<article class="subject-section-card"><span class="tag">${title}</span><h3>${title}</h3><p class="muted">${subject.name}</p><ul class="${type === "bac" ? "bac-list" : "chapter-list"}">${items.map((chapter, index) => {
    const open = Boolean(state.user?.premium || (type !== "bac" && index === 0));
    return `<li><button type="button" ${open ? "" : "disabled"} data-open-docs="${subject.slug}|${type}|${chapter}"><span>${chapter}</span><small>${open ? "Ouvrir" : "Premium"}</small></button></li>`;
  }).join("")}</ul></article>`;
}

function adminPanel(title, badgeId, content) {
  return `<div class="admin-panel"><div class="panel-heading"><div><p class="eyebrow">Admin</p><h2>${title}</h2></div>${badgeId ? `<span class="tag" id="${badgeId}"></span>` : ""}</div>${content}</div>`;
}

function renderRequests() {
  return `<div class="admin-grid">${state.admin.requests.map((r) => `<article class="request-card"><span class="tag">${r.status}</span><h3>${r.userName}</h3><p>${r.userEmail}</p><p>${r.message || "Aucun message."}</p>${r.image ? `<img class="proof-preview" src="${r.image}" alt="Capture D17" />` : ""}<div class="request-actions"><button class="approve" data-approve="${r.id}">Accepter</button><button class="reject" data-reject="${r.id}">Refuser</button></div></article>`).join("") || `<p class="muted">Aucune demande.</p>`}</div>`;
}

function renderPdfForm() {
  const first = state.subjects[0];
  return `<form class="pdf-form" id="pdfForm"><label>Matière<select name="subjectSlug">${state.subjects.map((s) => `<option value="${s.slug}">${s.name}</option>`).join("")}</select></label><label>Type<select name="type"><option value="resume">Résumé</option><option value="exercice">Exercice corrigé</option><option value="bac">Bac précédent</option></select></label><label>Chapitre ou année<input name="chapter" value="${first?.chapters?.[0] || ""}" required /></label><label>Titre<input name="title" required /></label><label>PDF<input type="file" name="file" accept="application/pdf" required /></label><label class="inline-check"><input type="checkbox" name="free" /> Gratuit</label><button class="btn primary full">Ajouter</button></form><div class="pdf-list">${state.admin.documents.map((d) => `<article class="pdf-item"><div><strong>${d.title}</strong><p>${d.subjectName} - ${d.chapter}</p></div><a class="btn secondary" href="${d.data}" download="${safeFile(d.fileName)}">Télécharger</a></article>`).join("")}</div>`;
}

function renderStudents() {
  return `<div class="student-table">${state.admin.users.map((u) => `<div class="student-row"><span>${avatar(u)} ${u.name}</span><span>${u.email}</span><span>${u.region || "Région non définie"}</span><span class="tag">${u.premium ? "Premium" : "Gratuit"}</span><button class="btn secondary" data-premium="${u.id}" data-active="${u.premium}">${u.premium ? "Retirer" : "Activer"}</button></div>`).join("") || `<p class="muted">Aucun élève.</p>`}</div>`;
}

function renderAdminChats() {
  const groups = new Map();
  state.admin.chats.forEach((m) => {
    if (!groups.has(m.userId)) groups.set(m.userId, []);
    groups.get(m.userId).push(m);
  });
  return [...groups.entries()].map(([userId, messages]) => `<article class="admin-chat-card"><h3>${messages[0].userName}</h3><div class="admin-chat-thread">${messages.map((m) => `<div class="chat-message ${m.from === "admin" ? "admin-message" : "student-message"}"><strong>${m.from}</strong><p>${m.text}</p></div>`).join("")}</div><form class="admin-reply-form"><input type="hidden" name="userId" value="${userId}" /><textarea name="text" rows="2" placeholder="Répondre"></textarea><button class="btn primary">Répondre</button></form></article>`).join("") || `<p class="muted">Aucun message.</p>`;
}

function renderAlerts() {
  return `<div class="security-alerts">${state.admin.alerts.map((a) => `<article class="security-alert-card"><span class="tag">Alerte</span><h3>${a.reason}</h3><p>${a.userName} - ${a.documentTitle}</p></article>`).join("") || `<p class="muted">Aucune alerte.</p>`}</div>`;
}

function setApp(html) {
  document.getElementById("app").innerHTML = html;
  document.querySelectorAll("[data-subject]").forEach((button) => button.addEventListener("click", () => {
    state.selectedSubject = button.dataset.subject;
    navigate("subject");
  }));
  document.querySelectorAll("[data-open-docs]").forEach((button) => button.addEventListener("click", () => {
    const [subject, type, chapter] = button.dataset.openDocs.split("|");
    state.selectedSubject = subject;
    state.selectedType = type;
    state.selectedChapter = chapter;
    navigate("documents");
  }));
}

function requireLogin() {
  if (!state.user) {
    navigate("login");
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!state.user) return navigate("login");
  if (state.user.role !== "admin") return navigate("library");
  return true;
}

function avatar(user, large = false) {
  const letter = (user?.name || "E").charAt(0).toUpperCase();
  return `<span class="${large ? "profile-photo-large" : "profile-avatar profile-avatar-fallback"}">${user?.profilePhoto ? `<img src="${user.profilePhoto}" alt="${user.name}" />` : letter}</span>`;
}

function stat(value, label) {
  return `<article class="stat"><strong>${value}</strong><span>${label}</span></article>`;
}

function feature(icon, title, text) {
  return `<article class="feature-card"><span class="icon">${icon}</span><h3>${title}</h3><p>${text}</p></article>`;
}

function regions() {
  return ["Ariana", "Beja", "Ben Arous", "Bizerte", "Gabes", "Gafsa", "Jendouba", "Kairouan", "Kasserine", "Kebili", "Le Kef", "Mahdia", "La Manouba", "Medenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid", "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan"];
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function blockDocAction(event) {
  event.preventDefault();
  api("/api/security-alerts", { method: "POST", body: { reason: "Tentative de copie ou clic droit", documentTitle: state.currentDoc?.title || "" } }).catch(() => {});
  toast("Action bloquée. L'admin a été alerté.");
}

function labelType(type) {
  return { resume: "Résumé", exercice: "Exercice corrigé", bac: "Bac précédent" }[type] || type;
}

function safeFile(file) {
  return String(file || "document.pdf").replace(/[^a-z0-9._-]+/gi, "-");
}

function pdfUrl(doc) {
  return doc.data || `/api/files/documents/${doc.id}`;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString("fr-FR") : "";
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}
