-- Création de la base de données
CREATE DATABASE IF NOT EXISTS lyrics_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lyrics_app;

-- Table des catégories
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des chants
CREATE TABLE chants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(255) NOT NULL,
    paroles TEXT NOT NULL,
    audio VARCHAR(255) DEFAULT NULL,
    categorie_id INT NOT NULL,
    views INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des administrateurs
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des favoris (stockés localement mais gardée pour éventuelle synchronisation)
CREATE TABLE favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL, -- Identifiant utilisateur local
    chant_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chant_id) REFERENCES chants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insertion des données de base
     ('Louange'), ('Repentance'), ('Consécration'), ('Communion'), ('Noël');

-- Insertion d'un admin par défaut (mot de passe: admin123)
INSERT INTO admins (username, password) VALUES 
('admin1', '$2y$10$/tX0Wvb9NnS4OdywYr/AhuTIE7RBE7J.u7cUHAwcOaeB8YZkL6gyy'); -- password: admin123

-- Insertion de quelques chants d'exemple
INSERT INTO chants (titre, paroles, categorie_id) VALUES
('À toi la gloire', 
'À toi la gloire, O Ressuscité !
À toi la victoire pour l\'éternité !
Brisant la tombe, Tu ressuscitas ;
Des cieux la trompette Sonnera. 

Refrain :
Alléluia ! Alléluia ! Alléluia !
Le combat est terminé,
La victoire est remportée,
Alléluia ! Alléluia ! Alléluia !',
1),

('Quel ami fidèle et tendre',
'Quel ami fidèle et tendre
Nous avons en Jésus-Christ !
Toujours prêt à nous comprendre,
À nous aider, jour et nuit.

Refrain :
Ô quel ami fidèle est Jésus !
Il porte nos fardeaux,
Il partage nos douleurs,
Ô quel ami fidèle est Jésus !',
5);