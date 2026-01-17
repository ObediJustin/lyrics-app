<?php
require_once 'db.php';

$categorie_id = $_GET['categorie_id'] ?? 0;
$search = $_GET['search'] ?? '';

try {
    $sql = "SELECT c.id, c.titre, c.paroles, cat.nom as categorie, c.views, c.audio 
            FROM chants c 
            LEFT JOIN categories cat ON c.categorie_id = cat.id 
            WHERE 1=1";
    
    $params = [];
    
    if ($categorie_id > 0) {
        $sql .= " AND c.categorie_id = ?";
        $params[] = $categorie_id;
    }
    
    if (!empty($search)) {
        $sql .= " AND (c.titre LIKE ? OR c.paroles LIKE ?)";
        $searchTerm = "%$search%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
    }
    
    $sql .= " ORDER BY c.titre";
    
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $chants = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'data' => $chants
    ]);
} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la récupération des chants'
    ]);
}
?>