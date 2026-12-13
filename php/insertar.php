<?php
include 'conexion.php'; // Asegúrate de que conexion.php esté en la misma carpeta o ajusta su ruta

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Capturamos respetando las mayúsculas exactas del HTML
    $nombre       = trim($_POST['Nombre']);
    $apellido     = trim($_POST['Apellido']);
    $cedula       = trim($_POST['Cedula']);
    $correo       = trim($_POST['Correo']);
    $telefono     = trim($_POST['Telefono']);
    $direccion    = trim($_POST['Direccion']);
    $id_municipio = trim($_POST['ID_Municipio']);
    
    $id_empresa   = 1; // Fijo como lo solicitaste

    // RECUERDA: Cambia 'usuarios' por el nombre real de tu tabla si es diferente (ej: Clientes)
    $sql = "INSERT INTO Clientes (Nombre, Apellido, Cedula, Correo, Telefono, Direccion, ID_Empresa, ID_Municipio)
            VALUES (:nombre, :apellido, :cedula, :correo, :telefono, :direccion, :id_empresa, :id_municipio)";
    
    $stmt = $conn->prepare($sql);
    
    $stmt->bindParam(':nombre', $nombre, PDO::PARAM_STR);
    $stmt->bindParam(':apellido', $apellido, PDO::PARAM_STR);
    $stmt->bindParam(':cedula', $cedula, PDO::PARAM_STR);
    $stmt->bindParam(':correo', $correo, PDO::PARAM_STR);
    $stmt->bindParam(':telefono', $telefono, PDO::PARAM_STR);
    $stmt->bindParam(':direccion', $direccion, PDO::PARAM_STR);
    $stmt->bindParam(':id_empresa', $id_empresa, PDO::PARAM_INT);
    $stmt->bindParam(':id_municipio', $id_municipio, PDO::PARAM_INT);

    if ($stmt->execute()) {
        echo "Registro guardado correctamente.";
    } else {
        $error = $stmt->errorInfo();
        echo "Error al guardar: " . $error[2];
    }
}
?>