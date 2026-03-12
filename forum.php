<?php
// ============================================================
//  SABAK DEV — API Forum
//  GET  api/forum.php           → tous les posts
//  GET  api/forum.php?id=X      → un post + réponses
//  POST api/forum.php           → créer un post
//  POST api/forum.php?action=reponse → répondre
//  DELETE api/forum.php?id=X    → supprimer (auteur/admin)
// ============================================================
require_once '../php/config.php';
setApiHeaders();

$db     = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$action = $_GET['action'] ?? '';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

if ($method === 'GET') {
    if ($id) {
        $stmt = $db->prepare('
            SELECT fp.*, u.nom, u.prenom, u.avatar
            FROM forum_posts fp
            JOIN utilisateurs u ON u.id = fp.user_id
            WHERE fp.id = ?
        ');
        $stmt->execute([$id]);
        $post = $stmt->fetch();
        if (!$post) jsonResponse(['erreur' => 'Post introuvable'], 404);

        $rStmt = $db->prepare('
            SELECT fr.*, u.nom, u.prenom, u.avatar
            FROM forum_reponses fr
            JOIN utilisateurs u ON u.id = fr.user_id
            WHERE fr.post_id = ?
            ORDER BY fr.cree_le ASC
        ');
        $rStmt->execute([$id]);
        $post['reponses'] = $rStmt->fetchAll();
        jsonResponse($post);
    }

    $search = trim($_GET['q'] ?? '');
    $sql = '
        SELECT fp.*, u.nom, u.prenom, u.avatar,
               COUNT(fr.id) AS nb_reponses
        FROM forum_posts fp
        JOIN utilisateurs u ON u.id = fp.user_id
        LEFT JOIN forum_reponses fr ON fr.post_id = fp.id
        WHERE 1=1
    ';
    $params = [];
    if ($search) { $sql .= ' AND (fp.titre LIKE ? OR fp.contenu LIKE ?)'; $params[] = "%$search%"; $params[] = "%$search%"; }
    $sql .= ' GROUP BY fp.id ORDER BY fp.cree_le DESC';
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    jsonResponse($stmt->fetchAll());
}

if ($method === 'POST') {
    $user = requireAuth();

    if ($action === 'reponse') {
        $contenu = trim($body['contenu'] ?? '');
        $post_id = (int)($body['post_id'] ?? 0);
        if (!$contenu || !$post_id) jsonResponse(['erreur' => 'Contenu et post_id requis'], 400);

        $stmt = $db->prepare('INSERT INTO forum_reponses (contenu, post_id, user_id) VALUES (?,?,?)');
        $stmt->execute([$contenu, $post_id, $user['id']]);
        $rid = $db->lastInsertId();

        $get = $db->prepare('SELECT fr.*, u.nom, u.prenom, u.avatar FROM forum_reponses fr JOIN utilisateurs u ON u.id = fr.user_id WHERE fr.id = ?');
        $get->execute([$rid]);
        jsonResponse($get->fetch(), 201);
    }

    $titre   = trim($body['titre']   ?? '');
    $contenu = trim($body['contenu'] ?? '');
    if (!$titre || !$contenu) jsonResponse(['erreur' => 'Titre et contenu requis'], 400);

    $stmt = $db->prepare('INSERT INTO forum_posts (titre, contenu, user_id) VALUES (?,?,?)');
    $stmt->execute([$titre, $contenu, $user['id']]);
    $pid = $db->lastInsertId();

    $get = $db->prepare('SELECT fp.*, u.nom, u.prenom, u.avatar, 0 AS nb_reponses FROM forum_posts fp JOIN utilisateurs u ON u.id = fp.user_id WHERE fp.id = ?');
    $get->execute([$pid]);
    jsonResponse($get->fetch(), 201);
}

if ($method === 'DELETE') {
    $user = requireAuth();
    if (!$id) jsonResponse(['erreur' => 'ID requis'], 400);

    $check = $db->prepare('SELECT user_id FROM forum_posts WHERE id = ?');
    $check->execute([$id]);
    $post = $check->fetch();
    if (!$post) jsonResponse(['erreur' => 'Post introuvable'], 404);
    if ($post['user_id'] != $user['id'] && $user['role'] !== 'admin')
        jsonResponse(['erreur' => 'Non autorisé'], 403);

    $db->prepare('DELETE FROM forum_posts WHERE id = ?')->execute([$id]);
    jsonResponse(['ok' => true]);
}

jsonResponse(['erreur' => 'Méthode non supportée'], 405);
