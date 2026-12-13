<?php
require_once 'conexion.php';

$summary = [
    "mode" => $dbConnected ? "sqlserver" : "local_fallback",
    "ventas_mes" => 2840000,
    "pedidos_completados" => 642,
    "ticket_promedio" => 4423,
    "crecimiento" => "+14.8%",
    "envios" => [
        "pendientes" => 38,
        "en_proceso" => 25,
        "en_camino" => 12,
        "entregados_hoy" => 98
    ],
    "atencion_cliente" => [
        "consultas_abiertas" => 18,
        "envios" => 10,
        "productos" => 5,
        "direcciones" => 3
    ],
    "productos_estrella" => [
        ["rank" => 1, "name" => "Leave-in Hidratante", "price" => 850, "frequency_days" => 21, "monthly_units" => 1450],
        ["rank" => 2, "name" => "Mascarilla Nutritiva", "price" => 1200, "frequency_days" => 30, "monthly_units" => 1120],
        ["rank" => 3, "name" => "Agua Lamelar Brillo", "price" => 950, "frequency_days" => 15, "monthly_units" => 980]
    ]
];

if ($dbConnected && $pdo) {
    try {
        $stmtOrders = $pdo->query("SELECT COUNT(*) AS total_orders, COALESCE(SUM(total), 0) AS sum_total FROM pedidos");
        $rowOrders = $stmtOrders->fetch(PDO::FETCH_ASSOC);
        if ($rowOrders && intval($rowOrders['total_orders']) > 0) {
            $summary["db_pedidos_count"] = intval($rowOrders['total_orders']);
            $summary["db_pedidos_monto"] = floatval($rowOrders['sum_total']);
        }
        $stmtLow = $pdo->query("SELECT nombre, stock FROM productos WHERE stock <= 10 ORDER BY stock ASC");
        $summary["stock_bajo"] = $stmtLow->fetchAll(PDO::FETCH_ASSOC);
    } catch (Exception $e) {
        // Mantiene valores base si la tabla aún no tiene filas
    }
}

echo json_encode($summary);
?>