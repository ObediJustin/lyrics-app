<?php
require_once 'db.php';

$id = $_GET['id'] ?? 0;

if (!$id) {
    echo json_encode(['success' => false, 'message' => 'ID manquant']);
    exit;
}

try {
    // Incrémenter le compteur de vues
    $stmt = $db->prepare("UPDATE chants SET views = views + 1 WHERE id = ?");
    $stmt->execute([$id]);
    
    // Récupérer le chant
    $stmt = $db->prepare("SELECT c.*, cat.nom as categorie FROM chants c 
                         LEFT JOIN categories cat ON c.categorie_id = cat.id 
                         WHERE c.id = ?");
    $stmt->execute([$id]);
    $chant = $stmt->fetch();
    
    if ($chant) {
        echo json_encode([
            'success' => true,
            'data' => $chant
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Chant non trouvé'
        ]);
    }
} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur serveur'
    ]);
}
?>