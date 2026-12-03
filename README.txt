WIAWSO COLLEGE OF EDUCATION - GRADUATION CHECKER

STATIC-HOST FIX
---------------
The public registration checker now includes a browser-readable copy of the
2025 graduation list in data.js. This means the student checker works even on
hosting that cannot execute PHP.

Files required for the public checker:
  index.html
  style.css
  script.js
  api.js
  data.js
  logo.jpg
  favicon.png

For the full Admin login and editing functions, use a PHP-enabled host and
keep api.php, the data/ folder, and the lib/ folder uploaded as well.

TEST
----
Open the site and enter registration number 2125805.
Expected result:
  Name: ASUMAN, FRANK MANU
  Programme: B.Ed in Junior High School
  Class: First Class

IMPORTANT
---------
The browser copy is intended for the public checker. Anyone who can inspect
browser files may be able to read the graduation list. Do not put passwords,
private records, or other confidential information into data.js.
