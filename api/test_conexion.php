<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true) ?: [];

$serverName = $data['host']   ?? 'localhost\SQLEXPRESS';
$database   = $data['dbname'] ?? 'gingermilk_db';
$username   = $data['user']   ?? '';
$password   = $data['pass']   ?? '';

file_put_contents(__DIR__ . '/config_sqlserver.json', json_encode([
    'host' => $serverName,
    'dbname' => $database,
    'user' => $username,
    'pass' => $password
], JSON_PRETTY_PRINT));

try {
    $dsn = "sqlsrv:Server=$serverName;Database=$database;TrustServerCertificate=true";
    $pdo = new PDO($dsn, $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo json_encode([
        "success" => true,
        "status" => "connected",
        "message" => "Conectado correctamente a SQL Server ($database)"
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "status" => "fallback_local",
        "message" => "Configuración guardada. SQL Server no respondió en este entorno (" . $e->getMessage() . "). El dashboard seguirá operando con respaldo local."
    ]);
}
?>