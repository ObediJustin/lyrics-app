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
    
    if ($id <= 0) {
        $response['message'] = 'ID invalide';
        echo json_encode($response);
        exit;
    }
    
    try {
        // Récupérer le chemin du fichier audio
        $stmt = $db->prepare("SELECT audio FROM chants WHERE id = ?");
        $stmt->execute([$id]);
        $chant = $stmt->fetch();
        
        // Supprimer le fichier audio si existant
        if ($chant && $chant['audio']) {
            $audio_path = '../../uploads/audio/' . basename($chant['audio']);
            if (file_exists($audio_path)) {
                unlink($audio_path);
            }
        }
        
        // Supprimer le chant de la base de données
        $stmt = $db->prepare("DELETE FROM chants WHERE id = ?");
        $stmt->execute([$id]);
        
        $response['success'] = true;
        $response['message'] = 'Chant supprimé avec succès';
        
    } catch(PDOException $e) {
        $response['message'] = 'Erreur lors de la suppression: ' . $e->getMessage();
    }
}

echo json_encode($response);
?>