<?php
/**
 * Logistic Santos Transport · buzón de los formularios
 * -----------------------------------------------------
 * Recibe los dos formularios de la web (presupuesto y contacto), valida
 * y manda un correo a info@logisticst-zurich.ch.
 *
 * Por qué así y no con mailto o WhatsApp:
 *  - mailto abre el programa de correo del visitante: en muchos móviles
 *    no hay ninguno configurado y el mensaje se pierde.
 *  - WhatsApp manda nombre, teléfono y dirección a Meta (EE. UU.), y eso
 *    es una transferencia de datos al extranjero que hay que declarar.
 *
 * El correo sale con el dominio de la agencia (que tiene SPF y DKIM
 * configurados) y con «responder a» del visitante, para que al contestar
 * le llegue a él.
 */

// ── configuración ──────────────────────────────────────────────────────
$DESTINO      = "info@logisticst-zurich.ch";
$COPIA        = "info@zentraf.ch";      // copia oculta, para comprobar la entrega
$REMITENTE    = "info@zentraf.ch";        // cuenta real: SPF y DKIM alineados
$NOMBRE_REMIT = "Logistic Santos Transport";
$ASUNTO_BASE  = "Web · Logistic Santos Transport";

// ── cabeceras ──────────────────────────────────────────────────────────
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") { http_response_code(204); exit; }
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["ok" => false, "error" => "Método no permitido"]);
    exit;
}

// ── leer el cuerpo ─────────────────────────────────────────────────────
$crudo = file_get_contents("php://input");
$datos = json_decode($crudo, true);
if (!is_array($datos)) { $datos = $_POST; }

/** Limpia un campo: quita saltos de línea (evita inyección de cabeceras) y recorta. */
function campo($d, $clave, $largo = 200) {
    $v = isset($d[$clave]) ? $d[$clave] : "";
    if (is_array($v)) { $v = implode(", ", $v); }
    $v = str_replace(["\r", "\n", "%0a", "%0d"], " ", (string)$v);
    return trim(mb_substr($v, 0, $largo));
}

$tipo     = campo($datos, "tipo", 60);
$nombre   = campo($datos, "nombre", 120);
$telefono = campo($datos, "telefono", 60);
$correo   = campo($datos, "email", 160);
$origen   = campo($datos, "origen", 40);       // «presupuesto» o «contacto»
$mensaje  = campo($datos, "mensaje", 6000);    // el resumen ya montado
$trampa   = campo($datos, "web", 100);         // honeypot: debe venir vacío

// ── validación ─────────────────────────────────────────────────────────
if ($trampa !== "") {                          // bot
    http_response_code(200);
    echo json_encode(["ok" => true]);
    exit;
}
if ($nombre === "" || $telefono === "") {
    http_response_code(422);
    echo json_encode(["ok" => false, "error" => "Falta el nombre o el teléfono."]);
    exit;
}
if ($correo !== "" && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(["ok" => false, "error" => "El correo no parece válido."]);
    exit;
}
if ($mensaje === "" || strlen($mensaje) < 20) {
    http_response_code(422);
    echo json_encode(["ok" => false, "error" => "El mensaje está vacío."]);
    exit;
}

// ── freno anti-spam: una petición por IP cada 20 segundos ──────────────
$ip    = $_SERVER["REMOTE_ADDR"] ?? "0.0.0.0";
$marca = sys_get_temp_dir() . "/ls-form-" . md5($ip);
if (file_exists($marca) && (time() - filemtime($marca)) < 20) {
    http_response_code(429);
    echo json_encode(["ok" => false, "error" => "Espera un momento antes de enviar otra vez."]);
    exit;
}
@touch($marca);

// ── montar el correo ───────────────────────────────────────────────────
$etiqueta = $origen === "contacto" ? "Contacto" : "Presupuesto";
$asunto   = $ASUNTO_BASE . " · " . $etiqueta . " · " . $nombre;

$cuerpo  = "Solicitud recibida desde la web\n";
$cuerpo .= "════════════════════════════════════\n\n";
$cuerpo .= $mensaje . "\n\n";
$cuerpo .= "════════════════════════════════════\n";
$cuerpo .= "Enviado: " . date("d.m.Y H:i") . " (hora de Zúrich)\n";
$cuerpo .= "IP: " . $ip . "\n";

$cabeceras  = [];
$cabeceras[] = "From: " . $NOMBRE_REMIT . " <" . $REMITENTE . ">";
$cabeceras[] = "To: " . $DESTINO;
if ($correo !== "") { $cabeceras[] = "Reply-To: " . $nombre . " <" . $correo . ">"; }
$cabeceras[] = "Content-Type: text/plain; charset=UTF-8";
$cabeceras[] = "MIME-Version: 1.0";
$cabeceras[] = "X-Mailer: Logistic Santos Web";

ini_set("sendmail_from", $REMITENTE);
$extra = "-f" . $REMITENTE;

// ── enviar ─────────────────────────────────────────────────────────────
// mail() no respeta el remitente del sobre: Hostinger fuerza uno suyo
// (noreply@srv…) y entonces el DMARC del dominio falla y el correo cae en
// spam. Se llama al binario directamente, que sí acepta -f.
function enviarPorSendmail($para, $asunto, $cuerpo, $cabeceras, $de) {
    $mensaje  = "To: " . $para . "\r\n";
    $mensaje .= "Subject: =?UTF-8?B?" . base64_encode($asunto) . "?=\r\n";
    $mensaje .= "Date: " . date("r") . "\r\n";
    $mensaje .= "Message-ID: <" . bin2hex(random_bytes(8)) . "@logisticst-zurich.ch>\r\n";
    $mensaje .= "MIME-Version: 1.0\r\n";
    $mensaje .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $mensaje .= "Content-Transfer-Encoding: 8bit\r\n";
    $mensaje .= $cabeceras . "\r\n\r\n";
    $mensaje .= $cuerpo;

    $orden = "/usr/sbin/hsendmail -t -i -f " . escapeshellarg($de);
    $proceso = proc_open($orden, [0 => ["pipe", "r"], 1 => ["pipe", "w"], 2 => ["pipe", "w"]], $tubos);
    if (!is_resource($proceso)) { return false; }
    fwrite($tubos[0], $mensaje);
    fclose($tubos[0]);
    $error = stream_get_contents($tubos[2]);
    fclose($tubos[1]); fclose($tubos[2]);
    $codigo = proc_close($proceso);
    if ($codigo !== 0) { error_log("hsendmail devolvió " . $codigo . ": " . $error); }
    return $codigo === 0;
}

$cabecerasLimpias = array_values(array_filter($cabeceras, fn($c) => stripos($c, "To:") !== 0));
$enviado = enviarPorSendmail($DESTINO, $asunto, $cuerpo, implode("\r\n", $cabecerasLimpias), $REMITENTE);
if ($enviado && $COPIA !== "") {
    enviarPorSendmail($COPIA, "[copia] " . $asunto, $cuerpo, implode("\r\n", $cabecerasLimpias), $REMITENTE);
}

if ($enviado) {
    echo json_encode(["ok" => true]);
} else {
    error_log("Falló el envío del formulario: " . $asunto);
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "No se pudo enviar. Prueba por WhatsApp o por teléfono."]);
}
