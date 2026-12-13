<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$freq = $_GET['freq'] ?? null;

$reports = [
    ["title" => "Reporte de Caja y Ventas del Día", "freq" => "Diario", "schedule" => "Todos los días a las 9:00 PM", "desc" => "Detalle de facturas emitidas y entregas completadas."],
    ["title" => "Reporte de Alertas de Stock Bajo", "freq" => "Diario", "schedule" => "Todos los días a las 8:00 AM", "desc" => "Productos con menos de 10 unidades disponibles."],
    ["title" => "Reporte de Rotación y Logística", "freq" => "Semanal", "schedule" => "Cada domingo a las 6:00 PM", "desc" => "Tiempos de entrega por zona y frecuencia semanal."],
    ["title" => "Balance Financiero y Productos Estrella", "freq" => "Mensual", "schedule" => "Último día de cada mes", "desc" => "Ingresos brutos, costos operativos y margen neto."],
    ["title" => "Informe Ejecutivo de Crecimiento Anual", "freq" => "Anual", "schedule" => "Cada 31 de diciembre", "desc" => "Comparativa interanual de ventas y retención."]
];

if ($freq) {
    $filtered = array_values(array_filter($reports, function($r) use ($freq) {
        return strcasecmp($r['freq'], $freq) === 0;
    }));
    echo json_encode($filtered);
} else {
    echo json_encode($reports);
}
?>