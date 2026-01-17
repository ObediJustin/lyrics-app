<?php
require_once 'db.php';

session_start();

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    
    if ($action === 'login') {
        $username = Database::sanitize($_POST['username']);
        $password = $_POST['password'];
        
        if (empty($username) || empty($password)) {
            $response['message'] = 'Veuillez remplir tous les champs';
            echo json_encode($response);
            exit;
        }
        
        try {
            $stmt = $db->prepare("SELECT id, username, password FROM admins WHERE username = ?");
            $stmt->execute([$username]);
            $admin = $stmt->fetch();
            
            if ($admin && password_verify($password, $admin['password'])) {
                $_SESSION['admin_id'] = $admin['id'];
                $_SESSION['admin_username'] = $admin['username'];
                $_SESSION['admin_logged_in'] = true;
                
                $response['success'] = true;
                $response['message'] = 'Connexion réussie';
            } else {
                $response['message'] = 'Identifiants incorrects';
            }
        } catch(PDOException $e) {
            $response['message'] = 'Erreur serveur';
        }
    }
    
    elseif ($action === 'logout') {
        session_destroy();
        $response['success'] = true;
        $response['message'] = 'Déconnexion réussie';
    }
    
    elseif ($action === 'check') {
        $response['success'] = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'];
    }
}

echo json_encode($response);
?>