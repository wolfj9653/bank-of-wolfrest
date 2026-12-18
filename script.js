// Bank of Wolfrest — small, purely client-side interactions.
// No authentication, no database, no network requests.

(function () {
  "use strict";

  // ----- Footer year -----
  document.getElementById("year").textContent = new Date().getFullYear();

  // ----- Header background on scroll -----
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ----- Click the header to go back to the top -----
  // Any click on the header bar (logo or empty space) scrolls to the top,
  // except the section links and the mobile menu button, which keep their own behavior.
  header.addEventListener("click", (e) => {
    if (e.target.closest(".nav-links a, .nav-toggle, .theme-toggle")) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", location.pathname);
  });

  // ----- Dark mode toggle -----
  // The starting theme is set by a small script in <head> (saved choice, else the system setting).
  // The choice is remembered in this browser only (localStorage) — nothing leaves the device.
  const root = document.documentElement;
  const themeBtn = document.querySelector(".theme-toggle");
  const syncThemeButton = () => {
    const dark = root.getAttribute("data-theme") === "dark";
    const label = dark ? "Switch to light mode" : "Switch to dark mode";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.title = label;
  };
  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("wolfrest-theme", next); } catch (e) { /* storage unavailable: theme still switches */ }
    syncThemeButton();
  });
  syncThemeButton();

  // ----- Mobile nav -----
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    header.classList.add("scrolled");
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  // ----- Fireflies in the hero -----
  const fireflies = document.querySelector(".fireflies");
  for (let i = 0; i < 28; i++) {
    const f = document.createElement("span");
    f.className = "firefly";
    f.style.left = Math.random() * 100 + "%";
    f.style.top = 35 + Math.random() * 55 + "%";
    f.style.animationDelay = `${Math.random() * 9}s, ${Math.random() * 2.5}s`;
    f.style.animationDuration = `${7 + Math.random() * 6}s, ${1.8 + Math.random() * 2}s`;
    fireflies.appendChild(f);
  }

  // ----- Count-up stats -----
  const fmt = new Intl.NumberFormat("en-US");
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const start = performance.now();
    const duration = 1600;
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt.format(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // ----- Reveal on scroll -----
  document
    .querySelectorAll(".card, .section-head, blockquote, .branch, .calculator, .about-art, .values div")
    .forEach((el) => el.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          if (entry.target.dataset.count) countUp(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal, .stat").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    document.querySelectorAll(".stat").forEach(countUp);
  }

  // ----- Savings calculator (monthly compounding) -----
  const $ = (id) => document.getElementById(id);
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  function calculate() {
    const P = Math.max(0, Number($("deposit").value) || 0);
    const PMT = Math.max(0, Number($("monthly").value) || 0);
    const years = Number($("years").value);
    const r = Number($("rate").value) / 100 / 12;
    const n = years * 12;

    const growth = Math.pow(1 + r, n);
    const total = P * growth + (r > 0 ? PMT * ((growth - 1) / r) : PMT * n);
    const contributed = P + PMT * n;

    $("years-out").textContent = years;
    $("calc-total").textContent = money.format(total);
    // Fill bar shows how much of the total is interest earned (scaled for visibility)
    const interestShare = total > 0 ? (total - contributed) / total : 0;
    $("tree-fill").style.width = Math.min(100, 20 + interestShare * 200) + "%";
  }
  ["deposit", "monthly", "years", "rate"].forEach((id) => $(id).addEventListener("input", calculate));
  calculate();

  // ----- Branch filter -----
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.toggle("active", c === chip));
      const region = chip.dataset.region;
      document.querySelectorAll(".branch").forEach((b) => {
        b.classList.toggle("hidden", region !== "all" && b.dataset.region !== region);
      });
    })
  );

  // ----- Newsletter (static demo: nothing is sent or stored) -----
  $("newsletter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("nl-name").value.trim();
    $("form-msg").textContent = name
      ? `Welcome to the pack, ${name}! 🐺 (Demo only — nothing was sent.)`
      : "Please tell us your name first.";
  });
})();
