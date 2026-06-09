const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, "data");
const DOCUMENTS_DIR = path.join(DATA_DIR, "documents");
const DB_FILE = path.join(DATA_DIR, "db.json");
const SESSION_DAYS = 7;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@ecogestion.tn").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const EMAILJS = {
  publicKey: process.env.EMAILJS_PUBLIC_KEY || "5aOa0-s-jxVbE7qWY",
  serviceId: process.env.EMAILJS_SERVICE_ID || "Gestion26",
  templateId: process.env.EMAILJS_TEMPLATE_ID || "template_osr6gic",
  fromEmail: process.env.EMAIL_FROM || "ecogestionacademytn@gmail.com",
};

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

const subjects = [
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

ensureDb();
syncAdmin();

http
  .createServer(async (req, res) => {
    try {
      if (req.url.startsWith("/api/")) {
        await api(req, res);
        return;
      }
      serve(req, res);
    } catch (error) {
      json(res, 500, { message: error.message });
    }
  })
  .listen(PORT, () => console.log(`EcoGestion Academy: http://localhost:${PORT}`));

async function api(req, res) {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const route = `${req.method} ${url.pathname}`;

  if (route === "GET /api/bootstrap") {
    const { user } = auth(req);
    json(res, 200, { user: user ? publicUser(user) : null, subjects });
    return;
  }

  if (route === "GET /api/subjects") {
    json(res, 200, { subjects });
    return;
  }

  if (route === "POST /api/auth/signup") {
    const body = await readBody(req);
    const db = readDb();
    const email = cleanEmail(body.email);
    if (!email || !body.password || !body.name) return json(res, 400, { message: "Nom, email et mot de passe obligatoires." });
    if (db.users.some((user) => user.email === email)) return json(res, 409, { message: "Un compte existe déjà avec cet email." });

    const user = {
      id: crypto.randomUUID(),
      name: String(body.name).trim(),
      email,
      passwordHash: hash(body.password),
      region: String(body.region || ""),
      gender: String(body.gender || ""),
      profilePhoto: String(body.profilePhoto || ""),
      role: "student",
      premium: false,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    const session = newSession(db, user.id);
    writeDb(db);
    json(res, 201, { user: publicUser(user) }, cookie(session.token));
    return;
  }

  if (route === "POST /api/auth/login") {
    const body = await readBody(req);
    const db = readDb();
    const user = db.users.find((item) => item.email === cleanEmail(body.email));
    if (!user || !check(body.password || "", user.passwordHash)) return json(res, 401, { message: "Email ou mot de passe incorrect." });
    const session = newSession(db, user.id);
    writeDb(db);
    json(res, 200, { user: publicUser(user) }, cookie(session.token));
    return;
  }

  if (route === "POST /api/auth/logout") {
    const db = readDb();
    const token = tokenFrom(req);
    db.sessions = db.sessions.filter((session) => session.token !== token);
    writeDb(db);
    json(res, 200, { ok: true }, clearCookie());
    return;
  }

  if (route === "GET /api/me") {
    const { user } = requireUser(req, res);
    if (!user) return;
    json(res, 200, { user: publicUser(user) });
    return;
  }

  if (route === "PATCH /api/me") {
    const { db, user } = requireUser(req, res);
    if (!user) return;
    const body = await readBody(req);
    user.name = String(body.name || user.name);
    user.region = String(body.region || user.region || "");
    user.gender = String(body.gender || user.gender || "");
    if (body.profilePhoto) user.profilePhoto = String(body.profilePhoto);
    writeDb(db);
    json(res, 200, { user: publicUser(user) });
    return;
  }

  if (route === "POST /api/password/request") {
    const body = await readBody(req);
    const db = readDb();
    const user = db.users.find((item) => item.email === cleanEmail(body.email) && item.role === "student");
    if (!user) return json(res, 404, { message: "Aucun compte élève trouvé avec cet email." });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const reset = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      fromEmail: EMAILJS.fromEmail,
      code,
      used: false,
      status: "email-pending",
      createdAt: new Date().toISOString(),
    };
    try {
      await sendCode(user, code);
      reset.status = "email-sent";
      reset.emailSentAt = new Date().toISOString();
    } catch (error) {
      reset.status = "email-error";
      reset.emailError = error.message;
    }
    db.passwordResets.unshift(reset);
    writeDb(db);
    json(res, 201, { reset: publicReset(reset) });
    return;
  }

  if (route === "POST /api/password/confirm") {
    const body = await readBody(req);
    const db = readDb();
    const email = cleanEmail(body.email);
    const reset = db.passwordResets.find((item) => item.userEmail === email && item.code === String(body.code || "") && !item.used);
    const user = db.users.find((item) => item.email === email && item.role === "student");
    if (!reset || !user) return json(res, 400, { message: "Code incorrect ou déjà utilisé." });
    user.passwordHash = hash(body.password || "");
    reset.used = true;
    reset.status = "used";
    reset.usedAt = new Date().toISOString();
    writeDb(db);
    json(res, 200, { ok: true });
    return;
  }

  if (route === "GET /api/documents") {
    const { user } = requireUser(req, res);
    if (!user) return;
    const db = readDb();
    const docs = user.premium ? db.documents : db.documents.filter((doc) => doc.free);
    json(res, 200, { documents: docs });
    return;
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/files/documents/")) {
    const { user } = requireUser(req, res);
    if (!user) return;
    const db = readDb();
    const id = url.pathname.split("/").pop();
    const doc = db.documents.find((item) => item.id === id);
    if (!doc) return json(res, 404, { message: "Document introuvable." });
    if (!doc.free && !user.premium && user.role !== "admin") return json(res, 403, { message: "Accès premium requis." });
    if (!doc.storagePath) return json(res, 404, { message: "Fichier PDF introuvable." });
    const file = path.resolve(DATA_DIR, doc.storagePath);
    if (!file.startsWith(DATA_DIR)) return json(res, 403, { message: "Accès refusé." });
    fs.readFile(file, (error, data) => {
      if (error) return json(res, 404, { message: "Fichier PDF introuvable." });
      res.writeHead(200, {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeHeaderFileName(doc.fileName)}"`,
      });
      res.end(data);
    });
    return;
  }

  if (route === "POST /api/premium-requests") {
    const { db, user } = requireUser(req, res);
    if (!user) return;
    const body = await readBody(req);
    const request = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      message: String(body.message || ""),
      image: String(body.image || ""),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    db.requests.unshift(request);
    writeDb(db);
    json(res, 201, { request });
    return;
  }

  if (route === "POST /api/chats") {
    const { db, user } = requireUser(req, res);
    if (!user) return;
    const body = await readBody(req);
    const message = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      from: "student",
      text: String(body.text || ""),
      attachment: body.attachment || null,
      readByAdmin: false,
      createdAt: new Date().toISOString(),
    };
    db.chats.push(message);
    writeDb(db);
    json(res, 201, { message });
    return;
  }

  if (route === "GET /api/chats") {
    const { user } = requireUser(req, res);
    if (!user) return;
    const db = readDb();
    json(res, 200, { chats: db.chats.filter((message) => message.userId === user.id) });
    return;
  }

  if (route === "POST /api/security-alerts") {
    const { db, user } = requireUser(req, res);
    if (!user) return;
    const body = await readBody(req);
    const alert = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      reason: String(body.reason || ""),
      documentTitle: String(body.documentTitle || ""),
      createdAt: new Date().toISOString(),
    };
    db.securityAlerts.unshift(alert);
    writeDb(db);
    json(res, 201, { alert });
    return;
  }

  if (url.pathname.startsWith("/api/admin/")) {
    await adminApi(req, res, url, route);
    return;
  }

  json(res, 404, { message: "Route introuvable." });
}

async function adminApi(req, res, url, route) {
  const { db, user } = requireAdmin(req, res);
  if (!user) return;

  if (route === "GET /api/admin/summary") {
    const students = db.users.filter((item) => item.role === "student");
    json(res, 200, {
      stats: {
        students: students.length,
        premium: students.filter((item) => item.premium).length,
        requests: db.requests.filter((item) => item.status === "pending").length,
        codes: db.passwordResets.filter((item) => !item.used).length,
        chats: db.chats.filter((item) => item.from === "student" && !item.readByAdmin).length,
      },
      users: students.map(publicUser),
      requests: db.requests,
      documents: db.documents,
      resets: db.passwordResets,
      chats: db.chats,
      alerts: db.securityAlerts,
    });
    return;
  }

  if (route === "POST /api/admin/documents") {
    const body = await readBody(req);
    const id = crypto.randomUUID();
    const saved = saveDocumentFile(id, body.data, body.fileName);
    const doc = {
      id,
      subjectSlug: String(body.subjectSlug || ""),
      subjectName: String(body.subjectName || ""),
      type: String(body.type || "resume"),
      chapter: String(body.chapter || ""),
      title: String(body.title || ""),
      fileName: String(body.fileName || "document.pdf"),
      data: `/api/files/documents/${id}`,
      storagePath: saved.storagePath,
      size: saved.size,
      free: Boolean(body.free),
      createdAt: new Date().toISOString(),
    };
    db.documents.unshift(doc);
    writeDb(db);
    json(res, 201, { document: doc });
    return;
  }

  if (req.method === "PATCH" && url.pathname.startsWith("/api/admin/requests/")) {
    const id = url.pathname.split("/").pop();
    const body = await readBody(req);
    const request = db.requests.find((item) => item.id === id);
    if (!request) return json(res, 404, { message: "Demande introuvable." });
    request.status = body.status === "approved" ? "approved" : "rejected";
    const student = db.users.find((item) => item.id === request.userId);
    if (student && request.status === "approved") {
      const days = Number(body.days || 330);
      const start = new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + days);
      student.premium = true;
      student.subscriptionStart = start.toISOString();
      student.subscriptionEnd = end.toISOString();
      student.subscriptionDays = days;
    }
    writeDb(db);
    json(res, 200, { request, user: student ? publicUser(student) : null });
    return;
  }

  if (req.method === "PATCH" && url.pathname.startsWith("/api/admin/users/")) {
    const id = url.pathname.split("/").pop();
    const body = await readBody(req);
    const student = db.users.find((item) => item.id === id && item.role === "student");
    if (!student) return json(res, 404, { message: "Élève introuvable." });
    student.premium = Boolean(body.premium);
    if (student.premium) {
      const days = Number(body.days || 330);
      const start = new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + days);
      student.subscriptionStart = start.toISOString();
      student.subscriptionEnd = end.toISOString();
      student.subscriptionDays = days;
    }
    writeDb(db);
    json(res, 200, { user: publicUser(student) });
    return;
  }

  if (route === "POST /api/admin/chats") {
    const body = await readBody(req);
    const student = db.users.find((item) => item.id === body.userId && item.role === "student");
    if (!student) return json(res, 404, { message: "Élève introuvable." });
    const message = {
      id: crypto.randomUUID(),
      userId: student.id,
      userName: student.name,
      userEmail: student.email,
      from: "admin",
      text: String(body.text || ""),
      attachment: null,
      readByAdmin: true,
      createdAt: new Date().toISOString(),
    };
    db.chats.push(message);
    writeDb(db);
    json(res, 201, { message });
    return;
  }

  json(res, 404, { message: "Route admin introuvable." });
}

function serve(req, res) {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/" || !path.extname(pathname)) pathname = "/index.html";
  const file = path.resolve(ROOT, pathname.slice(1));
  if (!file.startsWith(ROOT) || file.includes(`${path.sep}backend${path.sep}data${path.sep}`)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": contentTypes[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
}

function ensureDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(DOCUMENTS_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    writeDb({ users: [], sessions: [], requests: [], documents: [], passwordResets: [], chats: [], securityAlerts: [] });
  }
}

function syncAdmin() {
  const db = readDb();
  const admin = db.users.find((user) => user.email === ADMIN_EMAIL);
  if (admin) {
    admin.name = "Administrateur";
    admin.role = "admin";
    admin.premium = true;
    admin.passwordHash = hash(ADMIN_PASSWORD);
  } else {
    db.users.push({
      id: "admin-user",
      name: "Administrateur",
      email: ADMIN_EMAIL,
      passwordHash: hash(ADMIN_PASSWORD),
      role: "admin",
      premium: true,
      createdAt: new Date().toISOString(),
    });
  }
  writeDb(db);
}

function readDb() {
  const db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  db.users ||= [];
  db.sessions ||= [];
  db.requests ||= [];
  db.documents ||= [];
  db.passwordResets ||= [];
  db.chats ||= [];
  db.securityAlerts ||= [];
  return db;
}

function writeDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 60_000_000) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function saveDocumentFile(id, dataUrl, fileName) {
  const match = String(dataUrl || "").match(/^data:application\/pdf(?:;[^,]*)?;base64,(.+)$/);
  if (!match) throw new Error("PDF invalide.");
  const buffer = Buffer.from(match[1], "base64");
  if (!buffer.length) throw new Error("PDF vide.");
  const safeName = `${id}-${safeDiskFileName(fileName || "document.pdf")}`;
  const file = path.join(DOCUMENTS_DIR, safeName);
  fs.writeFileSync(file, buffer);
  return { storagePath: path.join("documents", safeName), size: buffer.length };
}

function safeDiskFileName(fileName) {
  const base = path.basename(String(fileName || "document.pdf")).replace(/[^a-zA-Z0-9._-]/g, "-");
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

function safeHeaderFileName(fileName) {
  return safeDiskFileName(fileName).replace(/"/g, "");
}

function json(res, status, payload, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
  res.end(JSON.stringify(payload));
}

function cleanEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function hash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const digest = crypto.pbkdf2Sync(String(password), salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${digest}`;
}

function check(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, digest] = stored.split(":");
  const candidate = crypto.pbkdf2Sync(String(password), salt, 100000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(digest, "hex"), Buffer.from(candidate, "hex"));
}

function newSession(db, userId) {
  const session = { token: crypto.randomBytes(32).toString("hex"), userId, expiresAt: Date.now() + SESSION_DAYS * 86400000 };
  db.sessions = db.sessions.filter((item) => item.expiresAt > Date.now());
  db.sessions.push(session);
  return session;
}

function tokenFrom(req) {
  const bearer = req.headers.authorization || "";
  if (bearer.startsWith("Bearer ")) return bearer.slice(7);
  const match = String(req.headers.cookie || "").match(/(?:^|;\s*)ega_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function auth(req) {
  const db = readDb();
  const session = db.sessions.find((item) => item.token === tokenFrom(req) && item.expiresAt > Date.now());
  const user = session ? db.users.find((item) => item.id === session.userId) : null;
  return { db, user };
}

function requireUser(req, res) {
  const state = auth(req);
  if (!state.user) json(res, 401, { message: "Connexion requise." });
  return state.user ? state : { db: state.db, user: null };
}

function requireAdmin(req, res) {
  const state = requireUser(req, res);
  if (!state.user) return state;
  if (state.user.role !== "admin") {
    json(res, 403, { message: "Accès admin requis." });
    return { db: state.db, user: null };
  }
  return state;
}

function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

function publicReset(reset) {
  return { ...reset };
}

function cookie(token) {
  return { "Set-Cookie": `ega_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}` };
}

function clearCookie() {
  return { "Set-Cookie": "ega_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0" };
}

async function sendCode(user, code) {
  const message = `Voici votre code de verification EcoGestion Academy: ${code}. Utilisez ce code pour choisir un nouveau mot de passe.`;
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS.serviceId,
      template_id: EMAILJS.templateId,
      user_id: EMAILJS.publicKey,
      template_params: {
        from_name: "EcoGestion Academy",
        from_email: EMAILJS.fromEmail,
        reply_to: EMAILJS.fromEmail,
        to_name: user.name,
        to_email: user.email,
        email: user.email,
        code,
        verification_code: code,
        subject: `Code de verification EcoGestion Academy - ${code}`,
        message,
      },
    }),
  });
  if (!response.ok) throw new Error(`EmailJS ${response.status}: ${await response.text()}`);
}
