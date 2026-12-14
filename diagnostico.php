<?php
header("Content-Type: text/plain; charset=utf-8");
echo "PHP " . PHP_VERSION . "\n";
echo "sendmail_path: " . ini_get("sendmail_path") . "\n";
echo "sendmail_from: " . ini_get("sendmail_from") . "\n";
echo "mail.force_extra_parameters: " . ini_get("mail.force_extra_parameters") . "\n";
echo "open_basedir: " . ini_get("open_basedir") . "\n";
echo "usuario: " . get_current_user() . " · " . posix_getpwuid(posix_geteuid())["name"] . "\n";
echo "home: " . getenv("HOME") . "\n";
echo "directorio: " . __DIR__ . "\n";
echo "escribible: " . (is_writable(__DIR__) ? "sí" : "no") . "\n";
echo "padre escribible: " . (is_writable(dirname(__DIR__)) ? "sí" : "no") . "\n";
foreach (["/usr/sbin/sendmail", "/usr/bin/sendmail"] as $p) {
    echo "$p: " . (file_exists($p) ? "existe" : "no existe") . "\n";
}
