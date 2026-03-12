# 🚀 SABAK DEV — Guide d'installation

## Prérequis
- XAMPP / WAMP / MAMP installé (PHP 8.1+)
- MySQL Workbench

---

## Installation en 3 étapes

### 1. Copier les fichiers
Dépose le dossier `sabakdev/` dans :
- **XAMPP** → `C:/xampp/htdocs/sabakdev/`
- **WAMP**  → `C:/wamp64/www/sabakdev/`
- **MAMP**  → `/Applications/MAMP/htdocs/sabakdev/`

### 2. Importer la base de données
1. Ouvre **MySQL Workbench**
2. Connecte-toi à ton serveur local
3. Menu **File → Run SQL Script**
4. Sélectionne `database.sql`
5. Clique **Run** ✅

### 3. Configurer la connexion
Ouvre `php/config.php` et modifie si besoin :
```php
define('DB_USER', 'root');   // ton user MySQL
define('DB_PASS', '');       // ton mot de passe
```

---

## Accès
- **URL** : http://localhost/sabakdev/
- **Compte démo** : marie@sabakdev.fr / password
- **Admin** : admin@sabakdev.fr / password

---

## Structure du projet
```
sabakdev/
├── index.html          ← Application (page unique)
├── database.sql        ← Schéma + données de démo
├── css/
│   └── style.css       ← Styles (dark mode)
├── js/
│   └── app.js          ← JavaScript frontend
├── php/
│   └── config.php      ← Config BDD + helpers
└── api/
    ├── auth.php        ← Login / Register / Logout
    ├── cours.php       ← Cours + Quiz + Progression
    ├── forum.php       ← Posts + Réponses
    ├── profil.php      ← Profil + Projets + Stats
    └── categories.php  ← Catégories de cours
```

---

## Fonctionnalités
- ✅ Authentification (inscription / connexion / déconnexion)
- ✅ Dashboard avec statistiques personnalisées
- ✅ Catalogue de cours avec filtres par catégorie
- ✅ Système de quiz avec score et validation
- ✅ Suivi de progression par utilisateur
- ✅ Forum communautaire (posts + réponses)
- ✅ Portfolio de projets personnels
- ✅ Modification de profil
- ✅ Recherche dans les cours et le forum
- ✅ Rôles utilisateur (admin / user)
