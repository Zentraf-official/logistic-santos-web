<?php
/**
 * Página de un solo uso: guarda las credenciales SMTP FUERA de la carpeta
 * pública (en el directorio padre) y después se borra a sí misma.
 * No lleva ninguna contraseña escrita: se la mandan por POST una vez.
 */
header("Content-Type: text/plain; charset=utf-8");

$destino = dirname(__DIR__) . "/smtp-config.php";

if (file_exists($destino)) {
    http_response_code(409);
    echo "Ya está configurado.\n";
    exit;
}
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo "POST only\n";
    exit;
}

$entrada = json_decode(file_get_contents("php://input"), true);
if (!is_array($entrada)) { $entrada = $_POST; }

$host  = $entrada["host"] ?? "smtp.hostinger.com";
$puerto = (int)($entrada["puerto"] ?? 587);
$usuario = $entrada["usuario"] ?? "";
$clave   = $entrada["clave"] ?? "";
$remitente = $entrada["remitente"] ?? $usuario;

if ($usuario === "" || $clave === "") {
    http_response_code(422);
    echo "Faltan usuario o clave.\n";
    exit;
}

$contenido = "<?php\nreturn " . var_export([
    "host" => $host,
    "puerto" => $puerto,
    "usuario" => $usuario,
    "clave" => $clave,
    "remitente" => $remitente,
], true) . ";\n";

if (file_put_contents($destino, $contenido) === false) {
    http_response_code(500);
    echo "No se pudo escribir: " . $destino . "\n";
    exit;
}
@chmod($destino, 0600);

@unlink(__FILE__);           // se borra tras usarse
echo "OK · credenciales guardadas en " . $destino . "\n";
