-- ============================================================
--  SABAK DEV - Base de données complète
--  Importer dans MySQL Workbench : File > Run SQL Script
-- ============================================================

CREATE DATABASE IF NOT EXISTS sabakdev_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE sabakdev_db;

-- ============================================================
-- TABLE: utilisateurs
-- ============================================================
CREATE TABLE utilisateurs (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    nom           VARCHAR(100)  NOT NULL,
    prenom        VARCHAR(100)  NOT NULL,
    email         VARCHAR(180)  UNIQUE NOT NULL,
    mot_de_passe  VARCHAR(255)  NOT NULL,
    avatar        VARCHAR(10)   DEFAULT '🧑',
    bio           TEXT,
    role          ENUM('admin','user') DEFAULT 'user',
    cree_le       DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: categories (ex: HTML, CSS, JavaScript, PHP, SQL...)
-- ============================================================
CREATE TABLE categories (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    nom      VARCHAR(80)  NOT NULL,
    icone    VARCHAR(10)  DEFAULT '📂',
    couleur  VARCHAR(7)   DEFAULT '#6366f1'
);

-- ============================================================
-- TABLE: cours
-- ============================================================
CREATE TABLE cours (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    titre        VARCHAR(255) NOT NULL,
    description  TEXT,
    contenu      LONGTEXT,
    niveau       ENUM('debutant','intermediaire','avance') DEFAULT 'debutant',
    categorie_id INT NOT NULL,
    duree_min    INT DEFAULT 30,
    cree_le      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: quiz
-- ============================================================
CREATE TABLE quiz (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    question  TEXT NOT NULL,
    reponse_a VARCHAR(255) NOT NULL,
    reponse_b VARCHAR(255) NOT NULL,
    reponse_c VARCHAR(255) NOT NULL,
    reponse_d VARCHAR(255) NOT NULL,
    bonne_rep ENUM('a','b','c','d') NOT NULL,
    cours_id  INT NOT NULL,
    FOREIGN KEY (cours_id) REFERENCES cours(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: progression (cours suivis par utilisateur)
-- ============================================================
CREATE TABLE progression (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    cours_id    INT NOT NULL,
    complete    TINYINT(1) DEFAULT 0,
    score_quiz  INT DEFAULT 0,
    termine_le  DATETIME,
    UNIQUE KEY unique_prog (user_id, cours_id),
    FOREIGN KEY (user_id)  REFERENCES utilisateurs(id) ON DELETE CASCADE,
    FOREIGN KEY (cours_id) REFERENCES cours(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: projets (portfolios perso)
-- ============================================================
CREATE TABLE projets (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    titre        VARCHAR(200) NOT NULL,
    description  TEXT,
    lien_github  VARCHAR(255),
    technologies VARCHAR(255),
    user_id      INT NOT NULL,
    cree_le      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: forum_posts
-- ============================================================
CREATE TABLE forum_posts (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    titre     VARCHAR(255) NOT NULL,
    contenu   TEXT NOT NULL,
    user_id   INT NOT NULL,
    cree_le   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: forum_reponses
-- ============================================================
CREATE TABLE forum_reponses (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    contenu  TEXT NOT NULL,
    post_id  INT NOT NULL,
    user_id  INT NOT NULL,
    cree_le  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ============================================================
-- DONNÉES DE DÉMONSTRATION
-- Mot de passe pour tous : password
-- ============================================================

INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, avatar, bio, role) VALUES
('Admin',   'Sabak',  'admin@sabakdev.fr',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '👑', 'Fondateur de Sabak Dev', 'admin'),
('Dupont',  'Marie',  'marie@sabakdev.fr',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '👩', 'Passionnée de JavaScript', 'user'),
('Martin',  'Lucas',  'lucas@sabakdev.fr',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '🧑', 'Développeur PHP en formation', 'user');

INSERT INTO categories (nom, icone, couleur) VALUES
('HTML',       '🌐', '#e34c26'),
('CSS',        '🎨', '#264de4'),
('JavaScript', '⚡', '#f7df1e'),
('PHP',        '🐘', '#8892bf'),
('SQL',        '🗄️', '#00758f'),
('Git',        '🔀', '#f05032');

INSERT INTO cours (titre, description, contenu, niveau, categorie_id, duree_min) VALUES
('Les bases du HTML', 'Apprends la structure d\'une page web', '<h2>Introduction au HTML</h2><p>HTML (HyperText Markup Language) est le langage de base du web...</p><h3>Les balises essentielles</h3><p>Une page HTML se compose de balises imbriquées...</p><pre><code>&lt;!DOCTYPE html&gt;\n&lt;html&gt;\n  &lt;head&gt;&lt;title&gt;Ma page&lt;/title&gt;&lt;/head&gt;\n  &lt;body&gt;&lt;h1&gt;Bonjour !&lt;/h1&gt;&lt;/body&gt;\n&lt;/html&gt;</code></pre>', 'debutant', 1, 20),
('Flexbox en CSS', 'Maîtrise la mise en page flexible', '<h2>CSS Flexbox</h2><p>Flexbox est un système de layout puissant...</p><h3>display: flex</h3><p>Il suffit d\'ajouter <code>display: flex</code> à un conteneur pour activer flexbox.</p>', 'intermediaire', 2, 35),
('Variables en JavaScript', 'var, let et const expliqués', '<h2>Les variables JS</h2><p>En JavaScript moderne, on utilise <strong>let</strong> et <strong>const</strong>...</p><pre><code>let age = 20;\nconst nom = "Sabak";</code></pre>', 'debutant', 3, 25),
('Les fonctions PHP', 'Créer et utiliser des fonctions', '<h2>Fonctions PHP</h2><p>Une fonction est un bloc de code réutilisable.</p><pre><code>function saluer($nom) {\n  return "Bonjour " . $nom;\n}</code></pre>', 'intermediaire', 4, 40),
('SELECT et WHERE en SQL', 'Interroger une base de données', '<h2>Requêtes SQL</h2><p>La commande SELECT permet de lire des données.</p><pre><code>SELECT * FROM utilisateurs WHERE role = "admin";</code></pre>', 'debutant', 5, 30),
('Introduction à Git', 'Versionner son code avec Git', '<h2>Git & GitHub</h2><p>Git est un système de contrôle de version distribué.</p><pre><code>git init\ngit add .\ngit commit -m "Premier commit"</code></pre>', 'debutant', 6, 25);

INSERT INTO quiz (question, reponse_a, reponse_b, reponse_c, reponse_d, bonne_rep, cours_id) VALUES
('Quelle balise définit le titre principal d\'une page ?', '<title>', '<h1>', '<header>', '<main>', 'b', 1),
('Quelle propriété CSS active flexbox ?', 'flex: on', 'layout: flex', 'display: flex', 'position: flex', 'c', 2),
('Quelle déclaration est constante ?', 'var x = 1', 'let x = 1', 'const x = 1', 'set x = 1', 'c', 3),
('Comment définir une fonction en PHP ?', 'def maFonction()', 'function maFonction()', 'func maFonction()', 'void maFonction()', 'b', 4),
('Comment sélectionner toutes les colonnes en SQL ?', 'SELECT all', 'SELECT *', 'GET *', 'FETCH *', 'b', 5),
('Quelle commande initialise un repo Git ?', 'git start', 'git create', 'git init', 'git new', 'c', 6);

INSERT INTO forum_posts (titre, contenu, user_id) VALUES
('Comment centrer un div en CSS ?', 'Bonjour, j\'essaie de centrer un élément div mais je n\'y arrive pas. J\'ai essayé margin: auto mais ça ne marche pas toujours...', 2),
('Différence entre let et var ?', 'Je débute en JS et je ne comprends pas bien la différence entre let, var et const. Quelqu\'un peut expliquer ?', 3),
('Meilleur tuto PHP pour débutant ?', 'Je cherche des ressources pour apprendre PHP depuis zéro. Des recommandations ?', 2);

INSERT INTO forum_reponses (contenu, post_id, user_id) VALUES
('Utilise display: flex + justify-content: center + align-items: center sur le parent !', 1, 3),
('var est l\'ancienne façon, elle a une portée de fonction. let et const ont une portée de bloc. Préfère toujours const par défaut, sinon let.', 2, 1),
('Les cours sur Sabak Dev sont parfaits pour ça ! Commence par la section PHP 🐘', 3, 1);
