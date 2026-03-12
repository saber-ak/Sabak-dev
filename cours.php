<?php
// ============================================================
//  SABAK DEV — API Cours
//  GET api/cours.php            → tous les cours
//  GET api/cours.php?id=X       → un cours + quiz
//  GET api/cours.php?cat=X      → par catégorie
//  POST api/cours.php?action=progression → sauvegarder score
// ============================================================
require_once '../php/config.php';
setApiHeaders();

$db     = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id'])  ? (int)$_GET['id']  : null;
$cat    = isset($_GET['cat']) ? (int)$_GET['cat']  : null;
$action = $_GET['action'] ?? '';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

// Sauvegarder progression quiz
if ($method === 'POST' && $action === 'progression') {
    $user     = requireAuth();
    $cours_id = (int)($body['cours_id'] ?? 0);
    $score    = (int)($body['score']    ?? 0);
    $complete = $score >= 60 ? 1 : 0;

    $stmt = $db->prepare('
        INSERT INTO progression (user_id, cours_id, complete, score_quiz, termine_le)
        VALUES (?,?,?,?,NOW())
        ON DUPLICATE KEY UPDATE complete=?, score_quiz=?, termine_le=NOW()
    ');
    $stmt->execute([$user['id'], $cours_id, $complete, $score, $complete, $score]);
    jsonResponse(['ok' => true, 'complete' => $complete, 'score' => $score]);
}

if ($method === 'GET') {

    // Un cours précis + ses quiz + progression user
    if ($id) {
        $stmt = $db->prepare('
            SELECT c.*, cat.nom AS categorie_nom, cat.icone, cat.couleur
            FROM cours c
            JOIN categories cat ON cat.id = c.categorie_id
            WHERE c.id = ?
        ');
        $stmt->execute([$id]);
        $cours = $stmt->fetch();
        if (!$cours) jsonResponse(['erreur' => 'Cours introuvable'], 404);

        $qStmt = $db->prepare('SELECT * FROM quiz WHERE cours_id = ?');
        $qStmt->execute([$id]);
        $cours['quiz'] = $qStmt->fetchAll();

        // Progression si connecté
        $user = getUser();
        if ($user) {
            $pStmt = $db->prepare('SELECT * FROM progression WHERE user_id = ? AND cours_id = ?');
            $pStmt->execute([$user['id'], $id]);
            $cours['ma_progression'] = $pStmt->fetch() ?: null;
        }

        jsonResponse($cours);
    }

    // Liste des cours (avec filtre catégorie optionnel)
    $user   = getUser();
    $userId = $user['id'] ?? 0;
    $search = trim($_GET['q'] ?? '');

    $sql = '
        SELECT c.*, cat.nom AS categorie_nom, cat.icone, cat.couleur,
               p.complete, p.score_quiz
        FROM cours c
        JOIN categories cat ON cat.id = c.categorie_id
        LEFT JOIN progression p ON p.cours_id = c.id AND p.user_id = ?
        WHERE 1=1
    ';
    $params = [$userId];

    if ($cat) { $sql .= ' AND c.categorie_id = ?'; $params[] = $cat; }
    if ($search) { $sql .= ' AND (c.titre LIKE ? OR c.description LIKE ?)'; $params[] = "%$search%"; $params[] = "%$search%"; }
    $sql .= ' ORDER BY c.cree_le DESC';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    jsonResponse($stmt->fetchAll());
}

jsonResponse(['erreur' => 'Méthode non supportée'], 405);
