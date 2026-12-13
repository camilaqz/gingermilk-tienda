<?php
require_once 'conexion.php';
$method = $_SERVER['REQUEST_METHOD'];

if (!$dbConnected || !$pdo) {
    http_response_code(503);
    echo json_encode(["error" => "SQL Server no disponible", "fallback" => true]);
    exit;
}

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT id, usuario AS username, correo AS email, rol AS role, permisos AS permissions FROM usuarios ORDER BY id ASC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $stmt = $pdo->prepare("INSERT INTO usuarios (usuario, correo, rol, permisos) OUTPUT INSERTED.id VALUES (?, ?, ?, ?)");
    $stmt->execute([$data['username'], $data['email'], $data['role'], $data['permissions']]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode(["success" => true, "id" => $row['id']]);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $stmt = $pdo->prepare("UPDATE usuarios SET usuario = ?, correo = ?, rol = ?, permisos = ? WHERE id = ?");
    $stmt->execute([$data['username'], $data['email'], $data['role'], $data['permissions'], $data['id']]);
    echo json_encode(["success" => true]);
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? 0;
    $stmt = $pdo->prepare("DELETE FROM usuarios WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["success" => true]);
}
?>