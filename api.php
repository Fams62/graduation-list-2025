<?php
declare(strict_types=1);

/*
 * Wiawso College of Education - Graduation list backend.
 * All data lives on the server in data/store.php (protected, not readable from the web).
 * Works on PHP 7.4 or newer. No database needed.
 */

error_reporting(E_ALL);
ini_set('display_errors', '0'); // warnings must never break the JSON reply
ob_start();

const STORE = __DIR__ . '/data/store.php';
const SEED  = __DIR__ . '/data/seed.php';
const GUARD = "<?php exit; ?>\n";
const CLASSES = ['First Class', 'Second Class Upper Division', 'Second Class Lower Division', 'Third Class', 'Pass'];
const ROLES = ['assessment' => 'Assessment Officer', 'registrar' => 'Registrar', 'records' => 'Records Officer'];

/* Who may do what. Change a list here to change a role's rights. */
const PERMS = [
    'save'       => ['assessment', 'registrar', 'records'],   // add / edit one student
    'delete'     => ['assessment', 'registrar'],              // delete one student
    'import'     => ['assessment', 'registrar'],              // import a whole list
    'empty'      => ['assessment'],                           // empty a list (e.g. after testing)
    'settings'   => ['assessment'],                           // graduation year and date
    'programmes' => ['assessment'],                           // add a programme
    'accounts'   => ['assessment'],                           // add / manage other admins, see activity
];

/* Fallbacks in case the server lacks the mbstring extension */
if (!function_exists('mb_strlen')) { function mb_strlen($s) { return strlen($s); } }
if (!function_exists('mb_substr')) { function mb_substr($s, $a, $l = null) { return substr($s, $a, $l); } }
if (!function_exists('mb_strtolower')) { function mb_strtolower($s) { return strtolower($s); } }

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out(array $data, int $code = 200): void
{
    while (ob_get_level() > 0) {
        ob_end_clean(); // drop any stray output so the reply is clean JSON
    }
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $message, int $code = 400): void
{
    out(['ok' => false, 'error' => $message], $code);
}
set_exception_handler(function (Throwable $e): void {
    if ($e instanceof RuntimeException) {
        fail($e->getMessage(), 500);
    }
    fail('Server error. Please try again.', 500);
});

/* ---------------- Storage (one locked JSON file) ---------------- */

function seed_data(): array
{
    $seed = require SEED;
    return [
        'settings'   => $seed['settings'],
        'programmes' => $seed['programmes'],
        'admins'     => [[
            'id' => 'u1', 'username' => 'admin', 'name' => 'Administrator', 'role' => 'assessment',
            'hash' => password_hash('1234', PASSWORD_DEFAULT), 'must_change' => true, 'created' => time(),
        ]],
        'log'      => [],
        'throttle' => [],
    ];
}

/* Read, change and save the data under an exclusive lock so two admins never overwrite each other. */
function txn(callable $fn)
{
    $dir = dirname(STORE);
    if (!is_dir($dir) || !is_writable($dir)) {
        throw new RuntimeException('The "data" folder is missing or the server cannot write to it. Set its permissions to allow writing.');
    }
    $fh = fopen(STORE, 'c+');
    if (!$fh) {
        throw new RuntimeException('The server could not open its data file.');
    }
    try {
        flock($fh, LOCK_EX);
        $raw = stream_get_contents($fh);
        if ($raw === false || trim($raw) === '') {
            $d = seed_data();
            $before = '';
        } else {
            $d = json_decode(substr($raw, (int) strpos($raw, "\n") + 1), true);
            if (!is_array($d)) {
                throw new RuntimeException('The data file is damaged. Restore it from a backup.');
            }
            $before = json_encode($d);
        }
        // Add new result-display settings to existing installations without changing their current values.
        $d['settings'] = array_merge([
            'year' => '2025', 'date' => '',
            'showEligibility' => true, 'showProgram' => true,
            'showClass' => true, 'showCongratulation' => true,
        ], is_array($d['settings'] ?? null) ? $d['settings'] : []);
        $result = $fn($d);
        $failed = is_array($result) && ($result['ok'] ?? true) === false && empty($result['_save']);
        if (!$failed && json_encode($d) !== $before) {
            rewind($fh);
            ftruncate($fh, 0);
            fwrite($fh, GUARD . json_encode($d, JSON_UNESCAPED_UNICODE));
            fflush($fh);
        }
        return $result;
    } finally {
        flock($fh, LOCK_UN);
        fclose($fh);
    }
}

/* ---------------- Helpers ---------------- */

function clean_name(string $s): string
{
    $s = trim(preg_replace('/\s+/', ' ', $s));
    return function_exists('mb_strtoupper') ? mb_strtoupper($s, 'UTF-8') : strtoupper($s);
}
function valid_reg($reg): bool
{
    return is_string($reg) && preg_match('/^\d{7,9}$/', $reg) === 1;
}
function prog_index(array $d, string $id): int
{
    foreach ($d['programmes'] as $i => $p) {
        if ($p['id'] === $id) {
            return $i;
        }
    }
    return -1;
}
function st_find(array $d, string $reg): ?array
{
    foreach ($d['programmes'] as $p) {
        foreach ($p['classes'] as $c) {
            foreach ($c['students'] as $s) {
                if ($s[0] === $reg) {
                    return ['reg' => $reg, 'name' => $s[1], 'prog' => $p['id'], 'program' => $p['title'], 'cls' => $c['name']];
                }
            }
        }
    }
    return null;
}
function st_remove(array &$d, string $reg): void
{
    foreach ($d['programmes'] as $i => $p) {
        foreach ($p['classes'] as $j => $c) {
            $d['programmes'][$i]['classes'][$j]['students'] = array_values(array_filter($c['students'], function ($s) use ($reg) {
                return $s[0] !== $reg;
            }));
        }
    }
}
function st_put(array &$d, string $reg, string $name, string $cls, string $progId): void
{
    st_remove($d, $reg); // a registration number appears only once
    $i = prog_index($d, $progId);
    $j = -1;
    foreach ($d['programmes'][$i]['classes'] as $k => $c) {
        if ($c['name'] === $cls) {
            $j = $k;
        }
    }
    if ($j < 0) {
        $d['programmes'][$i]['classes'][] = ['name' => $cls, 'students' => []];
        usort($d['programmes'][$i]['classes'], function ($a, $b) {
            return array_search($a['name'], CLASSES, true) <=> array_search($b['name'], CLASSES, true);
        });
        foreach ($d['programmes'][$i]['classes'] as $k => $c) {
            if ($c['name'] === $cls) {
                $j = $k;
            }
        }
    }
    $d['programmes'][$i]['classes'][$j]['students'][] = [$reg, $name];
}
function log_add(array &$d, array $user, string $text): void
{
    $d['log'][] = ['t' => time(), 'user' => $user['name'] . ' (' . ROLES[$user['role']] . ')', 'text' => $text];
    $d['log'] = array_slice($d['log'], -200);
}
function str_in($in, string $key, int $max = 200): string
{
    $v = $in[$key] ?? '';
    return is_string($v) ? mb_substr(trim($v), 0, $max) : '';
}

/* ---------------- Sessions and permissions ---------------- */

function start_session(): void
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    ini_set('session.use_strict_mode', '1');
    session_name('wce_admin');
    $path = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/'), '/\\') . '/';
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params(['lifetime' => 0, 'path' => $path, 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
    } else {
        session_set_cookie_params(0, $path . '; samesite=Lax', '', $https, true); // older PHP
    }
    session_start();
    if (isset($_SESSION['seen']) && time() - $_SESSION['seen'] > 7200) { // 2 hours idle
        $_SESSION = [];
    }
    $_SESSION['seen'] = time();
}
function current_user(array $d): ?array
{
    $uid = $_SESSION['uid'] ?? null;
    if (!$uid) {
        return null;
    }
    foreach ($d['admins'] as $a) {
        if ($a['id'] === $uid) {
            return $a;
        }
    }
    return null;
}
function can(?array $user, string $perm): bool
{
    return $user !== null && in_array($user['role'], PERMS[$perm], true);
}
function need(?array $user, string $perm): void
{
    if ($user === null) {
        fail('Please log in again.', 401);
    }
    if (!empty($user['must_change'])) {
        fail('Please change your password first.', 403);
    }
    if (!can($user, $perm)) {
        fail('Your role is not allowed to do this.', 403);
    }
}
function public_admin(array $a): array
{
    return ['id' => $a['id'], 'username' => $a['username'], 'name' => $a['name'], 'role' => $a['role'], 'created' => $a['created'], 'must_change' => !empty($a['must_change'])];
}
function build_state(array $d, array $user): array
{
    $students = [];
    foreach ($d['programmes'] as $p) {
        foreach ($p['classes'] as $c) {
            foreach ($c['students'] as $s) {
                $students[] = ['reg' => (string) $s[0], 'name' => $s[1], 'prog' => $p['id'], 'cls' => $c['name']];
            }
        }
    }
    $perms = [];
    foreach (PERMS as $k => $roles) {
        if (in_array($user['role'], $roles, true)) {
            $perms[] = $k;
        }
    }
    $programmes = [];
    foreach ($d['programmes'] as $p) {
        $programmes[] = ['id' => $p['id'], 'title' => $p['title']];
    }
    $state = [
        'user' => public_admin($user), 'perms' => empty($user['must_change']) ? $perms : [],
        'settings' => $d['settings'], 'programmes' => $programmes, 'students' => empty($user['must_change']) ? $students : [],
        'classes' => CLASSES, 'roles' => ROLES,
    ];
    if (can($user, 'accounts') && empty($user['must_change'])) {
        $state['admins'] = array_map('public_admin', $d['admins']);
        $state['log'] = array_reverse(array_slice($d['log'], -25));
    }
    return $state;
}
function check_password_rule(string $p): void
{
    if (mb_strlen($p) < 8) {
        fail('Use a password with at least 8 characters.');
    }
}
function count_role(array $d, string $role): int
{
    return count(array_filter($d['admins'], function ($a) use ($role) {
        return $a['role'] === $role;
    }));
}

/* ---------------- Request ---------------- */

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'fetch') {
    fail('Bad request.', 400);
}
$in = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($in)) {
    fail('Bad request.', 400);
}
$action = (string) ($in['action'] ?? '');
start_session();

$result = txn(function (array &$d) use ($in, $action) {
    $user = current_user($d);

    switch ($action) {

        /* ----- Public: used by the student page ----- */
        case 'settings':
            return ['ok' => true, 'settings' => $d['settings']];

        case 'check':
            $reg = preg_replace('/\s/', '', str_in($in, 'reg', 20));
            $s = valid_reg($reg) ? st_find($d, $reg) : null;
            return ['ok' => true, 'settings' => $d['settings'],
                'student' => $s ? ['name' => $s['name'], 'program' => $s['program'], 'className' => $s['cls']] : null];

        /* ----- Login / session ----- */
        case 'me':
            return $user ? ['ok' => true, 'state' => build_state($d, $user)] : ['ok' => true, 'state' => null];

        case 'login':
            $username = strtolower(str_in($in, 'username', 40));
            $pass = is_string($in['password'] ?? null) ? $in['password'] : '';
            $key = ($_SERVER['REMOTE_ADDR'] ?? '?') . '|' . $username;
            $now = time();
            foreach ($d['throttle'] as $k => $times) {
                $d['throttle'][$k] = array_values(array_filter($times, function ($t) use ($now) {
                    return $now - $t < 600;
                }));
                if (!$d['throttle'][$k]) {
                    unset($d['throttle'][$k]);
                }
            }
            if (count($d['throttle'][$key] ?? []) >= 5) {
                return ['ok' => false, 'error' => 'Too many failed attempts. Try again in 10 minutes.', '_code' => 429];
            }
            $found = null;
            foreach ($d['admins'] as $a) {
                if ($a['username'] === $username) {
                    $found = $a;
                }
            }
            $hash = $found ? $found['hash'] : '$2y$10$usesomesillystringforsalt.fakehashfakehashfakehashfakehashfak';
            if ($found && password_verify($pass, $hash)) {
                session_regenerate_id(true);
                $_SESSION['uid'] = $found['id'];
                $_SESSION['seen'] = time();
                unset($d['throttle'][$key]);
                return ['ok' => true, 'state' => build_state($d, $found)];
            }
            password_verify($pass, $hash); // keep timing similar for unknown users
            $d['throttle'][$key][] = $now;
            return ['ok' => false, 'error' => 'Wrong username or password.', '_code' => 401, '_save' => true];

        case 'logout':
            $_SESSION = [];
            session_destroy();
            return ['ok' => true];

        case 'changePassword':
            if (!$user) {
                return ['ok' => false, 'error' => 'Please log in again.', '_code' => 401];
            }
            $cur = is_string($in['current'] ?? null) ? $in['current'] : '';
            $new = is_string($in['password'] ?? null) ? $in['password'] : '';
            if (!password_verify($cur, $user['hash'])) {
                return ['ok' => false, 'error' => 'Your current password is not correct.'];
            }
            if (mb_strlen($new) < 8) {
                return ['ok' => false, 'error' => 'Use a new password with at least 8 characters.'];
            }
            if ($new === $cur) {
                return ['ok' => false, 'error' => 'The new password must be different from the current one.'];
            }
            foreach ($d['admins'] as $i => $a) {
                if ($a['id'] === $user['id']) {
                    $d['admins'][$i]['hash'] = password_hash($new, PASSWORD_DEFAULT);
                    $d['admins'][$i]['must_change'] = false;
                    $user = $d['admins'][$i];
                }
            }
            log_add($d, $user, 'Changed their own password');
            return ['ok' => true, 'message' => 'Password changed.', 'state' => build_state($d, $user)];

        case 'state':
            if (!$user) {
                return ['ok' => false, 'error' => 'Please log in again.', '_code' => 401];
            }
            return ['ok' => true, 'state' => build_state($d, $user)];
    }

    /* ----- Everything below needs a logged-in admin with the right role ----- */
    switch ($action) {

        case 'saveStudent':
            need($user, 'save');
            $reg = str_in($in, 'reg', 12);
            $orig = str_in($in, 'original', 12);
            $name = clean_name(str_in($in, 'name', 120));
            $cls = str_in($in, 'cls');
            $prog = str_in($in, 'prog');
            if (!valid_reg($reg)) { return ['ok' => false, 'error' => 'The registration number must be 7 to 9 digits.']; }
            if ($name === '') { return ['ok' => false, 'error' => 'Enter the student\'s name.']; }
            if (!in_array($cls, CLASSES, true)) { return ['ok' => false, 'error' => 'Choose a class.']; }
            if (prog_index($d, $prog) < 0) { return ['ok' => false, 'error' => 'Choose a programme.']; }
            $clash = st_find($d, $reg);
            if ($clash && $reg !== $orig) {
                return ['ok' => false, 'error' => 'That registration number already belongs to ' . $clash['name'] . '.'];
            }
            if ($orig !== '' && !st_find($d, $orig)) { $orig = ''; }
            if ($orig !== '') { st_remove($d, $orig); }
            st_put($d, $reg, $name, $cls, $prog);
            $msg = $orig !== '' ? 'Student updated.' : 'Student added.';
            log_add($d, $user, ($orig !== '' ? 'Updated student ' : 'Added student ') . $reg . ' ' . $name);
            return ['ok' => true, 'message' => $msg, 'state' => build_state($d, $user)];

        case 'deleteStudent':
            need($user, 'delete');
            $reg = str_in($in, 'reg', 12);
            $s = st_find($d, $reg);
            if (!$s) { return ['ok' => false, 'error' => 'Student not found.']; }
            st_remove($d, $reg);
            log_add($d, $user, 'Deleted student ' . $reg . ' ' . $s['name']);
            return ['ok' => true, 'message' => 'Student deleted.', 'state' => build_state($d, $user)];

        case 'import':
            need($user, 'import');
            $prog = str_in($in, 'prog');
            $mode = str_in($in, 'mode') === 'add' ? 'add' : 'replace';
            $rows = $in['students'] ?? null;
            if (prog_index($d, $prog) < 0) { return ['ok' => false, 'error' => 'Choose a programme.']; }
            if (!is_array($rows) || !$rows || count($rows) > 20000) { return ['ok' => false, 'error' => 'No students to import.']; }
            $clean = [];
            foreach ($rows as $r) {
                $reg = is_array($r) && is_string($r['reg'] ?? null) ? $r['reg'] : '';
                $name = is_array($r) && is_string($r['name'] ?? null) ? clean_name($r['name']) : '';
                $cls = is_array($r) && is_string($r['cls'] ?? null) ? $r['cls'] : '';
                if (valid_reg($reg) && $name !== '' && in_array($cls, CLASSES, true)) {
                    $clean[] = [$reg, mb_substr($name, 0, 120), $cls];
                }
            }
            if (!$clean) { return ['ok' => false, 'error' => 'No valid students found in the file.']; }
            if ($mode === 'replace') { $d['programmes'][prog_index($d, $prog)]['classes'] = []; }
            foreach ($clean as $r) { st_put($d, $r[0], $r[1], $r[2], $prog); }
            $title = $d['programmes'][prog_index($d, $prog)]['title'];
            log_add($d, $user, 'Imported ' . count($clean) . ' students into ' . $title . ($mode === 'replace' ? ' (replaced the list)' : ' (added to the list)'));
            return ['ok' => true, 'message' => 'Imported ' . count($clean) . ' students.', 'state' => build_state($d, $user)];

        case 'empty':
            need($user, 'empty');
            if (str_in($in, 'confirm') !== 'EMPTY') { return ['ok' => false, 'error' => 'Nothing was removed.']; }
            $prog = str_in($in, 'prog');
            $removed = 0;
            foreach ($d['programmes'] as $i => $p) {
                if ($prog === '' || $p['id'] === $prog) {
                    foreach ($p['classes'] as $c) { $removed += count($c['students']); }
                    $d['programmes'][$i]['classes'] = [];
                }
            }
            $what = $prog === '' ? 'all programmes' : $d['programmes'][max(0, prog_index($d, $prog))]['title'];
            log_add($d, $user, 'Emptied the student list for ' . $what . ' (' . $removed . ' removed)');
            return ['ok' => true, 'message' => $removed . ' student(s) permanently removed from the system.', 'state' => build_state($d, $user)];

        case 'saveSettings':
            need($user, 'settings');
            $year = str_in($in, 'year', 4);
            $date = str_in($in, 'date', 10);
            if (!preg_match('/^(20\d\d|2100)$/', $year)) { return ['ok' => false, 'error' => 'Enter a valid year.']; }
            if ($date !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) { return ['ok' => false, 'error' => 'Enter a valid date.']; }
            $d['settings'] = [
                'year' => $year,
                'date' => $date,
                'showEligibility' => !empty($in['showEligibility']),
                'showProgram' => !empty($in['showProgram']),
                'showClass' => !empty($in['showClass']),
                'showCongratulation' => !empty($in['showCongratulation']),
            ];
            log_add($d, $user, 'Saved graduation settings and student result display options');
            return ['ok' => true, 'message' => 'Graduation settings and result display options saved.', 'state' => build_state($d, $user)];

        case 'addProgramme':
            need($user, 'programmes');
            $title = preg_replace('/\s+/', ' ', str_in($in, 'title', 100));
            if (mb_strlen($title) < 3) { return ['ok' => false, 'error' => 'Enter the programme name.']; }
            foreach ($d['programmes'] as $p) {
                if (mb_strtolower($p['title']) === mb_strtolower($title)) { return ['ok' => false, 'error' => 'That programme already exists.']; }
            }
            $id = 'p' . substr(md5($title . microtime()), 0, 8);
            $d['programmes'][] = ['id' => $id, 'title' => $title, 'classes' => []];
            log_add($d, $user, 'Added programme ' . $title);
            return ['ok' => true, 'message' => 'Programme added.', 'state' => build_state($d, $user)];

        case 'addAdmin':
            need($user, 'accounts');
            $name = preg_replace('/\s+/', ' ', str_in($in, 'name', 80));
            $username = strtolower(str_in($in, 'username', 30));
            $role = str_in($in, 'role');
            $pass = is_string($in['password'] ?? null) ? $in['password'] : '';
            if ($name === '') { return ['ok' => false, 'error' => 'Enter the person\'s full name.']; }
            if (!preg_match('/^[a-z0-9._-]{3,30}$/', $username)) { return ['ok' => false, 'error' => 'Username: 3 to 30 letters, numbers, dots, dashes or underscores.']; }
            if (!isset(ROLES[$role])) { return ['ok' => false, 'error' => 'Choose a role.']; }
            if (mb_strlen($pass) < 8) { return ['ok' => false, 'error' => 'The temporary password needs at least 8 characters.']; }
            foreach ($d['admins'] as $a) {
                if ($a['username'] === $username) { return ['ok' => false, 'error' => 'That username is already taken.']; }
            }
            $d['admins'][] = ['id' => 'u' . substr(md5($username . microtime()), 0, 8), 'username' => $username, 'name' => $name,
                'role' => $role, 'hash' => password_hash($pass, PASSWORD_DEFAULT), 'must_change' => true, 'created' => time()];
            log_add($d, $user, 'Created ' . ROLES[$role] . ' account for ' . $name . ' (' . $username . ')');
            return ['ok' => true, 'message' => 'Account created. They must change the password when they first log in.', 'state' => build_state($d, $user)];

        case 'updateAdmin':
            need($user, 'accounts');
            $id = str_in($in, 'id', 20);
            $idx = -1;
            foreach ($d['admins'] as $i => $a) { if ($a['id'] === $id) { $idx = $i; } }
            if ($idx < 0) { return ['ok' => false, 'error' => 'Account not found.']; }
            $target = $d['admins'][$idx];
            $notes = [];
            if (isset($in['role'])) {
                $role = str_in($in, 'role');
                if (!isset(ROLES[$role])) { return ['ok' => false, 'error' => 'Choose a role.']; }
                if ($target['id'] === $user['id'] && $role !== $target['role']) { return ['ok' => false, 'error' => 'You cannot change your own role.']; }
                $d['admins'][$idx]['role'] = $role;
                $notes[] = 'role set to ' . ROLES[$role];
            }
            if (isset($in['password'])) {
                $pass = is_string($in['password']) ? $in['password'] : '';
                if (mb_strlen($pass) < 8) { return ['ok' => false, 'error' => 'The temporary password needs at least 8 characters.']; }
                $d['admins'][$idx]['hash'] = password_hash($pass, PASSWORD_DEFAULT);
                $d['admins'][$idx]['must_change'] = true;
                $notes[] = 'password reset';
            }
            if (!$notes) { return ['ok' => false, 'error' => 'Nothing to change.']; }
            if (count_role($d, 'assessment') < 1) { return ['ok' => false, 'error' => 'There must always be at least one Assessment Officer.']; }
            log_add($d, $user, 'Updated account ' . $target['username'] . ': ' . implode(', ', $notes));
            return ['ok' => true, 'message' => 'Account updated.', 'state' => build_state($d, $user)];

        case 'deleteAdmin':
            need($user, 'accounts');
            $id = str_in($in, 'id', 20);
            if ($id === $user['id']) { return ['ok' => false, 'error' => 'You cannot delete your own account.']; }
            $target = null;
            foreach ($d['admins'] as $a) { if ($a['id'] === $id) { $target = $a; } }
            if (!$target) { return ['ok' => false, 'error' => 'Account not found.']; }
            $d['admins'] = array_values(array_filter($d['admins'], function ($a) use ($id) { return $a['id'] !== $id; }));
            if (count_role($d, 'assessment') < 1) { return ['ok' => false, 'error' => 'There must always be at least one Assessment Officer.']; }
            log_add($d, $user, 'Deleted account ' . $target['username']);
            return ['ok' => true, 'message' => 'Account deleted.', 'state' => build_state($d, $user)];
    }
    return ['ok' => false, 'error' => 'Unknown request.'];
});

/* A failed change inside txn must not be saved: txn only writes when data changed,
   and failed branches above return before changing anything. */
$code = 200;
if (isset($result['_code'])) {
    $code = (int) $result['_code'];
    unset($result['_code']);
}
unset($result['_save']);
out($result, $code);
