<?php
// ============================================================
//  SABAK DEV — API Auth
//  POST api/auth.php?action=login
//  POST api/auth.php?action=register
//  POST api/auth.php?action=logout
//  GET  api/auth.php?action=me
// ============================================================
require_once '../php/config.php';
setApiHeaders();

$action = $_GET['action'] ?? '';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

switch ($action) {

    case 'login':
        $email = trim($body['email'] ?? '');
        $mdp   = $body['mot_de_passe'] ?? '';
        if (!$email || !$mdp) jsonResponse(['erreur' => 'Email et mot de passe requis.'], 400);

        $db   = getDB();
        $stmt = $db->prepare('SELECT * FROM utilisateurs WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($mdp, $user['mot_de_passe']))
            jsonResponse(['erreur' => 'Identifiants incorrects.'], 401);

        if (session_status() === PHP_SESSION_NONE) session_start();
        unset($user['mot_de_passe']);
        $_SESSION['user'] = $user;
        jsonResponse(['ok' => true, 'user' => $user]);

    case 'register':
        $nom    = trim($body['nom']    ?? '');
        $prenom = trim($body['prenom'] ?? '');
        $email  = trim($body['email']  ?? '');
        $mdp    = $body['mot_de_passe'] ?? '';

        if (!$nom || !$prenom || !$email || !$mdp)
            jsonResponse(['erreur' => 'Tous les champs sont obligatoires.'], 400);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL))
            jsonResponse(['erreur' => 'Email invalide.'], 400);
        if (strlen($mdp) < 6)
            jsonResponse(['erreur' => 'Mot de passe : 6 caractères minimum.'], 400);

        $db = getDB();
        $check = $db->prepare('SELECT id FROM utilisateurs WHERE email = ?');
        $check->execute([$email]);
        if ($check->fetch()) jsonResponse(['erreur' => 'Email déjà utilisé.'], 409);

        $avatars = ['🧑','👩','🧔','👨','👱','🧕'];
        $avatar  = $avatars[array_rand($avatars)];
        $hash    = password_hash($mdp, PASSWORD_BCRYPT);

        $stmt = $db->prepare('INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, avatar) VALUES (?,?,?,?,?)');
        $stmt->execute([$nom, $prenom, $email, $hash, $avatar]);
        $id = $db->lastInsertId();

        $user = ['id'=>$id,'nom'=>$nom,'prenom'=>$prenom,'email'=>$email,'avatar'=>$avatar,'role'=>'user','bio'=>null];
        if (session_status() === PHP_SESSION_NONE) session_start();
        $_SESSION['user'] = $user;
        jsonResponse(['ok' => true, 'user' => $user], 201);

    case 'logout':
        if (session_status() === PHP_SESSION_NONE) session_start();
        session_destroy();
        jsonResponse(['ok' => true]);

    case 'me':
        $user = requireAuth();
        jsonResponse(['user' => $user]);

    default:
        jsonResponse(['erreur' => 'Action inconnue'], 404);
}
