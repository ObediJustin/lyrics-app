<?php
require_once 'db.php';

session_start();

if (!isset($_SESSION['admin_logged_in']) || !$_SESSION['admin_logged_in']) {
    echo json_encode(['success' => false, 'message' => 'Non autorisé']);
    exit;
}

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = intval($_POST['id'] ?? 0);
    $titre = Database::sanitize($_POST['titre'] ?? '');
    $paroles = $_POST['paroles'] ?? '';
    $categorie_id = intval($_POST['categorie_id'] ?? 0);
    
    if ($id <= 0 || empty($titre) || empty($paroles) || $categorie_id <= 0) {
        $response['message'] = 'Données invalides';
        echo json_encode($response);
        exit;
    }
    
    try {
        // Vérifier si le chant existe
        $stmt = $db->prepare("SELECT audio FROM chants WHERE id = ?");
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        
        if (!$existing) {
            $response['message'] = 'Chant non trouvé';
            echo json_encode($response);
            exit;
        }
        
        $audio_path = $existing['audio'];
        
        // Gestion de l'upload audio si nouveau fichier
        if (isset($_FILES['audio']) && $_FILES['audio']['error'] === UPLOAD_ERR_OK) {
            $audio_dir = '../../uploads/audio/';
            if (!is_dir($audio_dir)) {
                mkdir($audio_dir, 0755, true);
            }
            
            // Supprimer l'ancien fichier si existant
            if ($audio_path && file_exists($audio_dir . basename($audio_path))) {
                unlink($audio_dir . basename($audio_path));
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
        
        $stmt = $db->prepare("UPDATE chants SET titre = ?, paroles = ?, audio = ?, 
                             categorie_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
        $stmt->execute([$titre, $paroles, $audio_path, $categorie_id, $id]);
        
        $response['success'] = true;
        $response['message'] = 'Chant mis à jour avec succès';
        
    } catch(PDOException $e) {
        $response['message'] = 'Erreur lors de la mise à jour: ' . $e->getMessage();
    }
}

echo json_encode($response);
?>