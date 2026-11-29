<?php
// Only accept data sent from the registration form
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: register.html");
    exit;
}
date_default_timezone_set("Asia/Kolkata");

function h($v) { return htmlspecialchars($v, ENT_QUOTES, "UTF-8"); }

$events = [
    "hack" => ["Hackathon", 200], "web" => ["Web Design Contest", 100],
    "quiz" => ["Tech Quiz", 100], "dance" => ["Group Dance", 150],
    "sing" => ["Singing", 150], "cric" => ["Cricket", 200]
];

// Read the submitted data
$name    = trim($_POST["name"] ?? "");
$usn     = strtoupper(trim($_POST["usn"] ?? ""));
$email   = trim($_POST["email"] ?? "");
$phone   = trim($_POST["phone"] ?? "");
$dept    = trim($_POST["dept"] ?? "");
$sem     = trim($_POST["sem"] ?? "");
$address = trim($_POST["address"] ?? "");
$chosen  = (array) ($_POST["ev"] ?? []);

// Server-side validation
$errors = [];
if (!preg_match('/^[A-Za-z .]{3,50}$/', $name))        $errors[] = "Enter a valid name (letters only).";
if (!preg_match('/^[1-9][A-Z]{2}\d{2}[A-Z]{2}\d{3}$/', $usn)) $errors[] = "USN must look like 1AB23CS045.";
if (!filter_var($email, FILTER_VALIDATE_EMAIL))        $errors[] = "Enter a valid email address.";
if (!preg_match('/^[6-9]\d{9}$/', $phone))             $errors[] = "Phone number must be 10 digits.";
if (!in_array($dept, ["CSE", "ISE", "ECE", "EEE", "Mechanical", "Civil", "Other"], true)) $errors[] = "Select a department.";
if (!in_array($sem, ["1", "2", "3", "4", "5", "6", "7", "8"], true)) $errors[] = "Select a semester.";
if (strlen($address) < 10)                             $errors[] = "Address is too short.";

$picked = [];
$fee = 0;
foreach ($chosen as $id) {
    if (isset($events[$id])) {
        $picked[] = $events[$id][0];
        $fee += $events[$id][1];
    }
}
if (count($picked) === 0) $errors[] = "Select at least one event.";

$regId = "SA" . substr((string) time(), -6);
$when  = date("d-m-Y h:i A");
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation | Sarang 2027</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="extra.css">
</head>
<body>
<header>
  <nav>
    <span class="logo">Sarang 2027</span>
    <a href="index.html">Home</a>
    <a href="events.html">Events</a>
    <a href="register.html">Register</a>
    <a href="contact.html">Contact</a>
    <button id="themeBtn" title="Toggle dark mode">&#9788;</button>
  </nav>
</header>
<main>
<?php if (count($errors) > 0): ?>
  <section class="card">
    <h1>Please correct the following</h1>
    <ul class="list">
      <?php foreach ($errors as $e): ?>
        <li class="error"><?= h($e) ?></li>
      <?php endforeach; ?>
    </ul>
    <a class="btn" href="register.html">Go Back</a>
  </section>
<?php else: ?>
  <section class="card">
    <h1>Registration Successful!</h1>
    <p class="success">Thank you, <?= h($name) ?>! Your registration is confirmed.</p>
    <table style="margin-top:14px">
      <tr><th>Registration ID</th><td><?= h($regId) ?></td></tr>
      <tr><th>Name</th><td><?= h($name) ?></td></tr>
      <tr><th>USN</th><td><?= h($usn) ?></td></tr>
      <tr><th>Email</th><td><?= h($email) ?></td></tr>
      <tr><th>Phone Number</th><td><?= h($phone) ?></td></tr>
      <tr><th>Department</th><td><?= h($dept) ?></td></tr>
      <tr><th>Semester</th><td><?= h($sem) ?></td></tr>
      <tr><th>Address</th><td><?= nl2br(h($address)) ?></td></tr>
      <tr><th>Events</th><td><?= h(implode(", ", $picked)) ?></td></tr>
      <tr><th>Total Fee</th><td>&#8377;<?= $fee ?></td></tr>
      <tr><th>Date and Time</th><td><?= h($when) ?></td></tr>
    </table>
    <button class="btn no-print" id="printBtn">Print / Save as PDF</button>
    <a class="btn outline no-print" href="register.html">Register Another</a>
  </section>
<?php endif; ?>
</main>
<footer>&copy; 2027 Sarang | YOUR COLLEGE NAME | Web Technology Lab</footer>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
<script src="app.js"></script>
</body>
</html>
