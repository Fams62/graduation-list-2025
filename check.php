<?php
// Setup check. Open this page once to see if the server is ready, then DELETE this file.
error_reporting(E_ALL); ini_set('display_errors', '0');
$dir = __DIR__ . '/data';
$rows = [];
$add = function ($label, $ok, $detail = '', $fatal = true) use (&$rows) { $rows[] = [$label, $ok, $detail, $fatal]; };

$add('PHP version', PHP_VERSION_ID >= 70100, 'Running ' . PHP_VERSION . '. Needs 7.1 or newer. Ask your host to switch PHP version if this fails.');
$add('JSON support', function_exists('json_encode'), 'Required.');
$add('Password hashing', function_exists('password_hash'), 'Required for admin logins.');
$add('mbstring (optional)', function_exists('mb_strlen'), 'Not required. The system works without it.', false);
$add('api.php is uploaded', is_file(__DIR__ . '/api.php'), 'It must be in the same folder as index.html.');
$add('data folder exists', is_dir($dir), 'Upload the whole "data" folder.');
$add('data/seed.php is uploaded', is_file($dir . '/seed.php'), 'Holds the original 2025 list.');
$w = is_dir($dir) && is_writable($dir);
$add('data folder is writable', $w, 'Set the folder permissions to 755 or 775 (File Manager > Permissions).');
$canWrite = false;
if ($w) { $t = $dir . '/.write-test'; $canWrite = @file_put_contents($t, 'x') !== false; @unlink($t); }
$add('Server can save files in data', $canWrite, 'If this fails, ask your host to allow writing to the folder.');
$sessionOk = false;
if (PHP_SESSION_ACTIVE !== session_status()) { $sessionOk = @session_start(); } else { $sessionOk = true; }
$add('Sessions (keeps admins logged in)', (bool) $sessionOk, 'The server must allow PHP sessions.');
$store = $dir . '/store.php';
$add('Live data file', true, is_file($store) ? 'Exists (' . round(filesize($store) / 1024) . ' KB). The system is in use.' : 'Not created yet. It is created automatically the first time the system runs.', false);

$allOk = true;
foreach ($rows as $r) { if (!$r[1] && $r[3]) { $allOk = false; } }
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Setup check</title>
<style>
body{font-family:system-ui,Segoe UI,Arial,sans-serif;background:#f3f6fb;color:#1b2236;margin:0;padding:24px}
main{max-width:640px;margin:0 auto;background:#fff;border:1px solid #dfe5f0;border-top:4px solid #12307a;border-radius:10px;padding:24px}
h1{margin:0 0 4px;font-size:1.5rem;color:#12307a}
.banner{margin:14px 0 18px;padding:12px 14px;border-radius:8px;font-weight:700}
.good{background:#e5f4ec;color:#17653a}.bad{background:#fbe6de;color:#b4401a}
ul{list-style:none;padding:0;margin:0}li{padding:10px 0;border-bottom:1px solid #edf0f7}li:last-child{border:0}
b.ok{color:#17653a}b.no{color:#b4401a}b.warn{color:#8a6d00}small{display:block;color:#5f6880;margin-top:2px}
</style>
<main>
<h1>Setup check</h1>
<p>Wiawso College of Education graduation list</p>
<div class="banner <?= $allOk ? 'good' : 'bad' ?>"><?= $allOk ? 'Everything needed is in place. You can use the site now.' : 'Something needs fixing. See the items marked Fail below.' ?></div>
<ul>
<?php foreach ($rows as $r): ?>
<li><b class="<?= $r[1] ? 'ok' : ($r[3] ? 'no' : 'warn') ?>"><?= $r[1] ? 'OK' : ($r[3] ? 'Fail' : 'Note') ?></b> <?= htmlspecialchars($r[0]) ?>
<small><?= htmlspecialchars($r[2]) ?></small></li>
<?php endforeach; ?>
</ul>
<p><small>For security, delete <b>check.php</b> from your host when you are done.</small></p>
</main></html>
