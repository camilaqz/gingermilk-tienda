<?php
class Conexion {
    // Usamos 'localhost' puro o el punto '.' que en Windows significa "esta misma máquina de forma nativa"
    private $host = '.'; 
    private $dbname = 'GingerMilk_BD';   
    private $username = '';              
    private $password = '';              
    
    private $gestor = 'odbc_sqlserver'; 

    private $pdo;
    private $error;

    public function __construct() {
        // Probamos con la cadena nativa de Windows mas compatible que existe:
        $dsn = "odbc:Driver={SQL Server};Server=" . $this->host . ";Database=" . $this->dbname . ";Trusted_Connection=yes;";

        try {
            $this->pdo = new PDO($dsn, $this->username, $this->password, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
            ]);
        } catch (PDOException $e) {
            $this->error = $e->getMessage();
            $this->pdo = null;
        }
    }

    public function getConexion() {
        return $this->pdo;
    }

    public function getError() {
        return $this->error;
    }
}
?>