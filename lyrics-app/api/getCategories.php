<?php
require_once 'db.php';

try {
    $stmt = $db->query("SELECT id, nom FROM categories ORDER BY nom");
    $categories = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'data' => $categories
    ]);
} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la récupération des catégories'
    ]);
}
?>