$(function () {

  // false = works on GitHub Pages (no PHP). true = send the form to confirm.php (XAMPP / PHP hosting).
  var USE_PHP = false;

  var EVENTS = [
    { id: "hack", name: "Hackathon", cat: "Technical", fee: 200, desc: "24-hour coding challenge in teams of 3." },
    { id: "web", name: "Web Design Contest", cat: "Technical", fee: 100, desc: "Build a responsive page using HTML, CSS and jQuery." },
    { id: "quiz", name: "Tech Quiz", cat: "Technical", fee: 100, desc: "Test your computer science knowledge." },
    { id: "dance", name: "Group Dance", cat: "Cultural", fee: 150, desc: "Show your moves on the main stage." },
    { id: "sing", name: "Singing", cat: "Cultural", fee: 150, desc: "Solo singing with live music." },
    { id: "cric", name: "Cricket", cat: "Sports", fee: 200, desc: "Inter-college knockout tournament." }
  ];
  var STAY_FEE = 300;
  var EVENT_DATE = "2027-03-15T09:00:00";

  function find(id) { return $.grep(EVENTS, function (e) { return e.id === id; })[0]; }
  function getRegs() {
    try { return JSON.parse(localStorage.getItem("regs")) || []; } catch (e) { return []; }
  }
  function table(rows) {
    var $t = $("<table></table>");
    $.each(rows, function (i, r) {
      $t.append($("<tr></tr>").append($("<th></th>").text(r[0]), $("<td></td>").text(r[1])));
    });
    return $t;
  }

  // ----- Dark mode -----
  if (localStorage.getItem("theme") === "dark") { $("body").addClass("dark"); }
  $("#themeBtn").click(function () {
    $("body").toggleClass("dark");
    localStorage.setItem("theme", $("body").hasClass("dark") ? "dark" : "light");
  });

  // ----- Highlight current page in navbar -----
  var page = location.pathname.split("/").pop() || "index.html";
  $("nav a").each(function () {
    if ($(this).attr("href") === page) { $(this).addClass("active"); }
  });

  // ----- Countdown timer (Home page) -----
  if ($("#days").length) {
    var tick = function () {
      var d = new Date(EVENT_DATE) - new Date();
      if (d < 0) d = 0;
      $("#days").text(Math.floor(d / 864e5));
      $("#hours").text(Math.floor(d / 36e5) % 24);
      $("#mins").text(Math.floor(d / 6e4) % 60);
      $("#secs").text(Math.floor(d / 1e3) % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  // ----- Events page: cards and filter buttons -----
  if ($("#eventList").length) {
    var show = function (cat) {
      $("#eventList").empty();
      $.each(EVENTS, function (i, e) {
        if (cat !== "All" && e.cat !== cat) return;
        $("#eventList").append(
          $('<div class="card"></div>').append(
            $('<img class="evimg">').attr({ src: "images/" + e.id + ".jpg", alt: e.name }).on("error", function () { $(this).remove(); }),
            $('<span class="tag"></span>').text(e.cat),
            $("<h3></h3>").text(e.name),
            $("<p></p>").text(e.desc),
            $('<p class="fee"></p>').text("Fee: \u20B9" + e.fee),
            $('<a class="btn"></a>').attr("href", "register.html?e=" + e.id).text("Register")
          ).hide().fadeIn(500)
        );
      });
    };
    show("All");
    $(".filters .btn").click(function () {
      $(".filters .btn").addClass("outline");
      $(this).removeClass("outline");
      show($(this).data("cat"));
    });
  }

  // ----- Register page: event choices, fee and validation -----
  if ($("#regForm").length) {
    $.each(EVENTS, function (i, e) {
      var $l = $('<label class="pill"><input type="checkbox" name="ev[]"><span></span></label>');
      $l.find("input").val(e.id);
      $l.find("span").text(e.name + " (\u20B9" + e.fee + ")");
      $("#choices").append($l);
    });
    var m = location.search.match(/e=(\w+)/);
    if (m) { $("input[name='ev[]'][value=" + m[1] + "]").prop("checked", true); }

    var total = function () {
      var t = 0;
      $("input[name='ev[]']:checked").each(function () { t += find($(this).val()).fee; });
      $("#fee").text("\u20B9" + t);
    };
    $("#regForm").on("change", "input", total);
    total();

    $("#usn").on("input", function () { this.value = this.value.toUpperCase(); });
    $("#phone").on("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 10); });

    $("#regForm").submit(function (e) {
      var f = {
        name: $.trim($("#name").val()), usn: $.trim($("#usn").val()),
        email: $.trim($("#email").val()), phone: $.trim($("#phone").val()),
        dept: $("#dept").val(), sem: $("#sem").val(), address: $.trim($("#address").val())
      };
      var err = "";
      if (!f.name || !f.usn || !f.email || !f.phone || !f.dept || !f.sem || !f.address) {
        err = "Please fill in all the fields.";
      } else if (!/^[A-Za-z .]{3,50}$/.test(f.name)) {
        err = "Name should contain letters only.";
      } else if (!/^[1-9][A-Za-z]{2}\d{2}[A-Za-z]{2}\d{3}$/.test(f.usn)) {
        err = "USN must look like 1AB23CS045.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
        err = "Please enter a valid email address.";
      } else if (!/^[6-9]\d{9}$/.test(f.phone)) {
        err = "Phone number must be 10 digits.";
      } else if (f.address.length < 10) {
        err = "Address is too short.";
      } else if ($("input[name='ev[]']:checked").length === 0) {
        err = "Please select at least one event.";
      } else if (!$("#agree").is(":checked")) {
        err = "Please accept the terms to continue.";
      }
      if (err) {
        e.preventDefault();
        $("#formMsg").addClass("error").text(err);
        return;
      }
      if (USE_PHP) { return; } // no error: the form is sent to confirm.php

      // No PHP available: save in this browser and show the confirmation here
      e.preventDefault();
      var chosen = [], total = 0;
      $("input[name='ev[]']:checked").each(function () {
        var ev = find($(this).val());
        chosen.push(ev.name);
        total += ev.fee;
      });
      var ref = "SAR" + Date.now().toString().slice(-6);
      var all = getRegs();
      all.push({ ref: ref, name: f.name, usn: f.usn, email: f.email, phone: f.phone,
                 dept: f.dept, sem: f.sem, address: f.address, events: chosen, fee: total });
      try { localStorage.setItem("regs", JSON.stringify(all)); } catch (x) {}

      var $box = $('<section class="card"></section>').append(
        $("<h1></h1>").text("Registration Successful"),
        $('<p class="muted"></p>').text("Thank you, " + f.name + "! Your registration for Sarang 2027 is confirmed."),
        table([
          ["Reference No.", ref], ["Name", f.name], ["USN", f.usn], ["Email", f.email],
          ["Phone", f.phone], ["Department", f.dept], ["Semester", f.sem],
          ["Address", f.address], ["Events", chosen.join(", ")], ["Total Fee", "\u20B9" + total]
        ]),
        $('<button class="btn" id="printBtn" type="button">Print</button>'),
        $('<a class="btn outline" href="register.html">New Registration</a>')
      );
      $("main").empty().append($box);
      window.scrollTo(0, 0);
    });
  }

  // ----- Print button (confirmation page) -----
  $(document).on("click", "#printBtn", function () { window.print(); });

});
