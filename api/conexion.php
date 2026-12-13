<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$configFile = __DIR__ . '/config_sqlserver.json';
$config = file_exists($configFile) ? json_decode(file_get_contents($configFile), true) : [];

$serverName = $config['host']   ?? 'localhost\SQLEXPRESS';
$database   = $config['dbname'] ?? 'gingermilk_db';
$username   = $config['user']   ?? '';
$password   = $config['pass']   ?? '';

$pdo = null;
$dbConnected = false;

try {
    if (class_exists('PDO')) {
        $dsn = "sqlsrv:Server=$serverName;Database=$database;TrustServerCertificate=true";
        $pdo = new PDO($dsn, $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $dbConnected = true;
    }
} catch (PDOException $e) {
    $dbConnected = false;
}
?>