WIAWSO COLLEGE OF EDUCATION - GRADUATION LIST
=============================================

REQUIREMENTS
- A web host with PHP 7.4 or newer (any normal cPanel host works). No database needed.
- The site must run on the host (or XAMPP/WAMP on your computer). Opening index.html by
  double-clicking it will NOT work any more, because the list now lives on the server.

SET UP
1. Upload everything in this folder to your host (for example into public_html).
2. Make sure the "data" folder is writable by the server (permissions 755, or 775 if needed).
3. Open yoursite/check.php first. It shows in plain words if anything is missing (PHP version,
   data folder not writable, files not uploaded). Fix any item marked Fail, then DELETE check.php.
4. Open admin.html (or use "Admin login" at the bottom of the student page).
5. First login:   username  admin     password  1234
   You will be forced to choose a new password straight away.
6. The first time the system runs it loads the original 2025 list (417 students).
   After that, everything is stored on the server in data/store.php.

HOW DATA WORKS NOW
- Every change (add, edit, delete, import, empty) is saved on the server immediately and the
  student page uses it immediately. There is no data.js to download or upload any more.
- "Empty student list" permanently removes students from the live system. Use it after testing.
- Back up the file data/store.php from time to time (download it via your host's File Manager).
- To start again from the original 2025 list, delete data/store.php (this also resets admin
  accounts back to admin / 1234).

ROLES (who can do what)
                              Assessment   Registrar   Records
                              Officer                  Officer
  Add / edit one student         yes          yes        yes
  Delete one student             yes          yes        no
  Import a list (Excel/PDF/CSV)  yes          yes        no
  Empty a list                   yes          no         no
  Graduation year/date           yes          no         no
  Add a programme                yes          no         no
  Manage admin accounts + log    yes          no         no

To change what a role can do, edit the PERMS list near the top of api.php.
New admins get a temporary password and must change it the first time they log in.
After 5 wrong passwords the login is locked for 10 minutes.

IF YOU SEE "The server did not answer correctly" or a similar message
- The site is not running on a PHP server (for example it was opened by double-clicking, or put on a
  static host such as GitHub Pages or Netlify). Use a PHP host or XAMPP/WAMP, then open check.php.
- If check.php itself shows as code or downloads, PHP is not enabled on that host.
