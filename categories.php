<?php
// ============================================================
//  SABAK DEV — API Catégories
//  GET api/categories.php → toutes les catégories
// ============================================================
require_once '../php/config.php';
setApiHeaders();

$db = getDB();
$stmt = $db->query('SELECT * FROM categories ORDER BY nom ASC');
jsonResponse($stmt->fetchAll());
