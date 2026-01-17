<?php
require_once 'db.php';

session_start();

// Vérifier l'authentification
if (!isset($_SESSION['admin_logged_in']) || !$_SESSION['admin_logged_in']) {
    echo json_encode(['success' => false, 'message' => 'Non autorisé']);
    exit;
}

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $titre = Database::sanitize($_POST['titre'] ?? '');
    $paroles = $_POST['paroles'] ?? ''; // Ne pas sanitizer pour garder le format
    $categorie_id = intval($_POST['categorie_id'] ?? 0);
    
    if (empty($titre) || empty($paroles) || $categorie_id <= 0) {
        $response['message'] = 'Veuillez remplir tous les champs obligatoires';
        echo json_encode($response);
        exit;
    }
    
    try {
        // Gestion de l'upload audio
        $audio_path = null;
        if (isset($_FILES['audio']) && $_FILES['audio']['error'] === UPLOAD_ERR_OK) {
            $audio_dir = '../../uploads/audio/';
            if (!is_dir($audio_dir)) {
                mkdir($audio_dir, 0755, true);
            }
            
            $file_extension = strtolower(pathinfo($_FILES['audio']['name'], PATHINFO_EXTENSION));
            if ($file_extension !== 'mp3') {
                $response['message'] = 'Seuls les fichiers MP3 sont autorisés';
                echo json_encode($response);
                exit;
            }
            
            $filename = uniqid() . '_' . preg_replace('/[^A-Za-z0-9\-]/', '', $titre) . '.mp3';
            $audio_path = 'audio/' . $filename;
            
            if (!move_uploaded_file($_FILES['audio']['tmp_name'], $audio_dir . $filename)) {
                $response['message'] = 'Erreur lors de l\'upload du fichier audio';
                echo json_encode($response);
                exit;
            }
        }
        
        $stmt = $db->prepare("INSERT INTO chants (titre, paroles, audio, categorie_id) 
                             VALUES (?, ?, ?, ?)");
        $stmt->execute([$titre, $paroles, $audio_path, $categorie_id]);
        
        $response['success'] = true;
        $response['message'] = 'Chant ajouté avec succès';
        $response['chant_id'] = $db->lastInsertId();
        
    } catch(PDOException $e) {
        $response['message'] = 'Erreur lors de l\'ajout du chant: ' . $e->getMessage();
    }
}

echo json_encode($response);
?>