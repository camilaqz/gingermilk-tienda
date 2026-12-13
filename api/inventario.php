<?php
require_once 'conexion.php';
$method = $_SERVER['REQUEST_METHOD'];

if (!$dbConnected || !$pdo) {
    http_response_code(503);
    echo json_encode(["error" => "SQL Server no disponible", "fallback" => true]);
    exit;
}

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT id, 'GM-00' + CAST(id AS VARCHAR(10)) AS code, nombre AS name, categoria AS category, precio AS price, stock FROM productos ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $stmt = $pdo->prepare("INSERT INTO productos (nombre, categoria, precio, stock) OUTPUT INSERTED.id VALUES (?, ?, ?, ?)");
    $stmt->execute([$data['name'], $data['category'], $data['price'], $data['stock']]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode(["success" => true, "id" => $row['id']]);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $stmt = $pdo->prepare("UPDATE productos SET nombre = ?, categoria = ?, precio = ?, stock = ? WHERE id = ?");
    $stmt->execute([$data['name'], $data['category'], $data['price'], $data['stock'], $data['id']]);
    echo json_encode(["success" => true]);
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? 0;
    $stmt = $pdo->prepare("DELETE FROM productos WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["success" => true]);
}
?>