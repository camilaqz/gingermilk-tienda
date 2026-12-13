<?php
require_once 'conexion.php';
$method = $_SERVER['REQUEST_METHOD'];

if (!$dbConnected || !$pdo) {
    http_response_code(503);
    echo json_encode(["error" => "SQL Server no disponible", "fallback" => true]);
    exit;
}

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT id, cliente AS client, productos AS items, total, estado AS status FROM pedidos ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $id = $data['id'] ?? ('GM-' . rand(1000, 9999));
    $stmt = $pdo->prepare("INSERT INTO pedidos (id, cliente, productos, total, estado) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([
        $id,
        $data['client'] ?? 'Cliente',
        $data['items'] ?? '',
        $data['total'] ?? 0,
        $data['status'] ?? 'Pendiente'
    ]);
    echo json_encode(["success" => true, "id" => $id]);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $stmt = $pdo->prepare("UPDATE pedidos SET estado = ? WHERE id = ?");
    $stmt->execute([$data['status'], $data['id']]);
    echo json_encode(["success" => true]);
}
?>