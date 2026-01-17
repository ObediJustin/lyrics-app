<?php
// Script d'installation automatique
header('Content-Type: text/html; charset=utf-8');

$config = [
    'db_host' => 'localhost',
    'db_name' => 'lyrics_app',
    'db_user' => 'root',
    'db_pass' => ''
];

function runInstallation() {
    global $config;
    
    echo "<h1>Installation de Lyrics App</h1>";
    echo "<div style='max-width: 600px; margin: 0 auto; padding: 20px;'>";
    
    // 1. Vérifier PHP
    if (version_compare(PHP_VERSION, '7.4.0', '<')) {
        die("<div style='color: red; padding: 10px; border: 1px solid red;'>
            PHP 7.4 ou supérieur requis. Version actuelle : " . PHP_VERSION . "
            </div>");
    }
    
    echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
        ✅ PHP " . PHP_VERSION . " détecté
    </div>";
    
    // 2. Vérifier PDO MySQL
    if (!extension_loaded('pdo_mysql')) {
        die("<div style='color: red; padding: 10px; border: 1px solid red;'>
            Extension PDO MySQL requise
            </div>");
    }
    
    echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
        ✅ Extension PDO MySQL détectée
    </div>";
    
    // 3. Tester la connexion MySQL
    try {
        $dsn = "mysql:host={$config['db_host']}";
        $pdo = new PDO($dsn, $config['db_user'], $config['db_pass']);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
            ✅ Connexion MySQL réussie
        </div>";
        
        // 4. Créer la base de données
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$config['db_name']}` 
                    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        
        echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
            ✅ Base de données créée
        </div>";
        
        // 5. Sélectionner la base de données
        $pdo->exec("USE `{$config['db_name']}`");
        
        // 6. Lire et exécuter le script SQL
        $sql = file_get_contents('database.sql');
        if ($sql === false) {
            die("<div style='color: red; padding: 10px; border: 1px solid red;'>
                Impossible de lire database.sql
                </div>");
        }
        
        $pdo->exec($sql);
        
        echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
            ✅ Tables créées avec succès
        </div>";
        
        // 7. Créer les répertoires nécessaires
        $directories = [
            '../uploads/audio',
            '../uploads',
            '../api',
            '../assets/css',
            '../assets/js',
            '../assets/icons',
            '../pwa',
            '../public',
            '../admin'
        ];
        
        foreach ($directories as $dir) {
            if (!is_dir($dir)) {
                mkdir($dir, 0755, true);
                echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
                    ✅ Répertoire créé : $dir
                </div>";
            }
        }
        
        // 8. Créer le fichier de configuration .htaccess
        $htaccess = <<<HTACCESS
# Activation de la réécriture d'URL
RewriteEngine On

# Redirection vers HTTPS (décommenter en production)
# RewriteCond %{HTTPS} off
# RewriteRule ^(.*)$ https://%{HTTP_HOST}/$1 [R=301,L]

# Protection des répertoires sensibles
Options -Indexes

# Sécurité : empêcher l'accès aux fichiers sensibles
<FilesMatch "\.(sql|log|ini)$">
    Order allow,deny
    Deny from all
</FilesMatch>

# CORS pour l'API
Header set Access-Control-Allow-Origin "*"
Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
Header set Access-Control-Allow-Headers "Content-Type, Authorization"

# Cache pour les fichiers statiques
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/svg+xml "access plus 1 year"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType application/json "access plus 0 seconds"
</IfModule>

# Compression GZIP
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json
</IfModule>

# Routes SPA pour PWA
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ public/index.html [L,QSA]
HTACCESS;
        
        file_put_contents('../.htaccess', $htaccess);
        
        echo "<div style='background: #e8f4f8; padding: 10px; margin: 10px 0;'>
            ✅ Fichier .htaccess créé
        </div>";
        
        // 9. Message de réussite
        echo "<div style='background: #d4edda; color: #155724; padding: 20px; margin: 20px 0; border: 1px solid #c3e6cb; border-radius: 5px;'>
            <h2 style='color: #155724;'>🎉 Installation réussie !</h2>
            <p><strong>Identifiants admin par défaut :</strong></p>
            <ul>
                <li>Nom d'utilisateur : <code>admin</code></li>
                <li>Mot de passe : <code>admin123</code></li>
            </ul>
            <p><strong>Important :</strong> Changez le mot de passe immédiatement après la première connexion.</p>
            <div style='margin-top: 20px;'>
                <a href='../admin/login.html' style='background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-right: 10px;'>
                    Accéder à l'admin
                </a>
                <a href='../public/index.html' style='background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>
                    Voir l'application
                </a>
            </div>
        </div>";
        
        echo "<div style='background: #fff3cd; color: #856404; padding: 15px; margin: 20px 0; border: 1px solid #ffeaa7; border-radius: 5px;'>
            <strong>⚠️ Étapes post-installation :</strong>
            <ol>
                <li>Configurez la base de données dans /api/db.php si nécessaire</li>
                <li>Générez des icônes PWA dans /assets/icons/</li>
                <li>Activez HTTPS pour la production</li>
                <li>Changez les identifiants admin</li>
            </ol>
        </div>";
        
    } catch (PDOException $e) {
        echo "<div style='color: red; padding: 10px; border: 1px solid red;'>
            ❌ Erreur MySQL : " . htmlspecialchars($e->getMessage()) . "
            </div>";
        echo "<div style='background: #f8d7da; color: #721c24; padding: 15px; margin: 10px 0; border: 1px solid #f5c6cb; border-radius: 5px;'>
            <strong>Solution :</strong>
            <ol>
                <li>Vérifiez les identifiants MySQL dans le fichier install.php</li>
                <li>Assurez-vous que MySQL est en cours d'exécution</li>
                <li>Créez manuellement la base de données si nécessaire</li>
            </ol>
        </div>";
    }
    
    echo "</div>";
}

// Exécuter l'installation
runInstallation();
?>