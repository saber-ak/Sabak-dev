<?php
// ============================================================
//  SABAK DEV — API Profil & Projets perso
//  GET    api/profil.php             → mon profil + stats
//  PUT    api/profil.php             → modifier profil
//  GET    api/profil.php?projets=1   → mes projets
//  POST   api/profil.php?action=projet  → ajouter projet
//  DELETE api/profil.php?projet_id=X    → supprimer projet
//  GET    api/profil.php?stats=1     → stats dashboard
// ============================================================
require_once '../php/config.php';
setApiHeaders();

$user   = requireAuth();
$db     = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

// ─── Stats dashboard ─────────────────────────────────────────
if (isset($_GET['stats'])) {
    $uid = $user['id'];

    $totalCours = $db->query('SELECT COUNT(*) FROM cours')->fetchColumn();
    $termine    = $db->prepare('SELECT COUNT(*) FROM progression WHERE user_id=? AND complete=1');
    $termine->execute([$uid]); $nbTermine = $termine->fetchColumn();

    $score = $db->prepare('SELECT AVG(score_quiz) FROM progression WHERE user_id=? AND complete=1');
    $score->execute([$uid]); $avgScore = round($score->fetchColumn() ?? 0);

    $posts = $db->prepare('SELECT COUNT(*) FROM forum_posts WHERE user_id=?');
    $posts->execute([$uid]); $nbPosts = $posts->fetchColumn();

    $projets = $db->prepare('SELECT COUNT(*) FROM projets WHERE user_id=?');
    $projets->execute([$uid]); $nbProjets = $projets->fetchColumn();

    // Activité récente
    $recent = $db->prepare('
        SELECT c.titre, p.score_quiz, p.termine_le, cat.icone
        FROM progression p
        JOIN cours c ON c.id = p.cours_id
        JOIN categories cat ON cat.id = c.categorie_id
        WHERE p.user_id = ? AND p.complete = 1
        ORDER BY p.termine_le DESC LIMIT 5
    ');
    $recent->execute([$uid]);

    jsonResponse([
        'total_cours'   => (int)$totalCours,
        'cours_termine' => (int)$nbTermine,
        'score_moyen'   => $avgScore,
        'nb_posts'      => (int)$nbPosts,
        'nb_projets'    => (int)$nbProjets,
        'pct_progression'=> $totalCours ? round($nbTermine/$totalCours*100) : 0,
        'recents'       => $recent->fetchAll(),
    ]);
}

// ─── Projets ─────────────────────────────────────────────────
if (isset($_GET['projets'])) {
    $stmt = $db->prepare('SELECT * FROM projets WHERE user_id = ? ORDER BY cree_le DESC');
    $stmt->execute([$user['id']]);
    jsonResponse($stmt->fetchAll());
}

if ($method === 'POST' && ($_GET['action'] ?? '') === 'projet') {
    $titre = trim($body['titre'] ?? '');
    if (!$titre) jsonResponse(['erreur' => 'Titre requis'], 400);
    $stmt = $db->prepare('INSERT INTO projets (titre, description, lien_github, technologies, user_id) VALUES (?,?,?,?,?)');
    $stmt->execute([$titre, $body['description']??null, $body['lien_github']??null, $body['technologies']??null, $user['id']]);
    $pid = $db->lastInsertId();
    $get = $db->prepare('SELECT * FROM projets WHERE id = ?'); $get->execute([$pid]);
    jsonResponse($get->fetch(), 201);
}

if ($method === 'DELETE' && isset($_GET['projet_id'])) {
    $pid = (int)$_GET['projet_id'];
    $check = $db->prepare('SELECT user_id FROM projets WHERE id = ?'); $check->execute([$pid]);
    $p = $check->fetch();
    if (!$p) jsonResponse(['erreur' => 'Introuvable'], 404);
    if ($p['user_id'] != $user['id']) jsonResponse(['erreur' => 'Non autorisé'], 403);
    $db->prepare('DELETE FROM projets WHERE id = ?')->execute([$pid]);
    jsonResponse(['ok' => true]);
}

// ─── Profil GET / PUT ─────────────────────────────────────────
if ($method === 'GET') {
    $stmt = $db->prepare('SELECT id,nom,prenom,email,avatar,bio,role,cree_le FROM utilisateurs WHERE id = ?');
    $stmt->execute([$user['id']]);
    jsonResponse($stmt->fetch());
}

if ($method === 'PUT') {
    $nom    = trim($body['nom']    ?? $user['nom']);
    $prenom = trim($body['prenom'] ?? $user['prenom']);
    $bio    = trim($body['bio']    ?? '');
    $avatar = $body['avatar'] ?? $user['avatar'];

    $db->prepare('UPDATE utilisateurs SET nom=?, prenom=?, bio=?, avatar=? WHERE id=?')
       ->execute([$nom, $prenom, $bio, $avatar, $user['id']]);

    // Mettre à jour la session
    $_SESSION['user'] = array_merge($user, ['nom'=>$nom,'prenom'=>$prenom,'bio'=>$bio,'avatar'=>$avatar]);
    jsonResponse(['ok' => true, 'user' => $_SESSION['user']]);
}

jsonResponse(['erreur' => 'Non supporté'], 405);
