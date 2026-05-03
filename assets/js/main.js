// Meshtastic India — site interactions

(function () {
  // Mobile nav toggle
  const toggle = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      links.classList.toggle("open");
      const expanded = links.classList.contains("open");
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    });
  }

  // Active link highlight
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === here || (here === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  // Reveal-on-scroll
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));

  // Year in footer
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // ===== Spam-resistant contact rendering =====
  // Email & phone never appear in HTML source. Assembled at runtime from
  // char-code parts and painted into <canvas> — bots that only scrape HTML
  // see nothing scannable. Click still launches mailto: / tel: handlers.
  function buildContacts() {
    // 'suppliesindia' + '@' + 'gmail' + '.' + 'com'
    const e1 = ["s","u","p","p","l","i","e","s","i","n","d","i","a"].join("");
    const e2 = String.fromCharCode(64);
    const e3 = ["g","m","a","i","l"].join("");
    const e4 = String.fromCharCode(46);
    const e5 = ["c","o","m"].join("");
    const email = e1 + e2 + e3 + e4 + e5;

    // Phone: +91 96675 59379
    const digits = [9,6,6,7,5,5,9,3,7,9];
    const tel = "+91" + digits.join("");
    const phoneDisplay = "+91 " + digits.slice(0,5).join("") + " " + digits.slice(5).join("");

    return { email, tel, phoneDisplay };
  }

  function renderContactSpan(el, contacts) {
    const kind = el.getAttribute("data-kind");
    const text = kind === "email" ? contacts.email : contacts.phoneDisplay;
    const link = kind === "email" ? "mailto:" + contacts.email : "tel:" + contacts.tel;

    const cs = getComputedStyle(el);
    const fontSize = parseFloat(cs.fontSize) || 16;
    const fontWeight = cs.fontWeight || "400";
    const fontFamily = cs.fontFamily || "Inter, sans-serif";
    const color = cs.color || "currentColor";
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const fontStr = fontWeight + " " + fontSize + "px " + fontFamily;
    ctx.font = fontStr;
    const metrics = ctx.measureText(text);
    const width = Math.ceil(metrics.width) + 2;
    const height = Math.ceil(fontSize * 1.35);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.style.verticalAlign = "middle";
    canvas.style.display = "inline-block";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", kind === "email" ? "Email address" : "Phone number");

    ctx.scale(dpr, dpr);
    ctx.font = fontStr;
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 1, height / 2);

    el.innerHTML = "";
    el.appendChild(canvas);
    el.style.cursor = "pointer";
    el.classList.add("contact-render-ready");

    el.addEventListener("click", function (ev) {
      ev.preventDefault();
      window.location.href = link;
    });
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        window.location.href = link;
      }
    });
    el.setAttribute("tabindex", "0");
  }

  function paintAllContacts() {
    const contacts = buildContacts();
    document.querySelectorAll(".contact-render").forEach(function (el) {
      try { renderContactSpan(el, contacts); } catch (e) { /* fail silently */ }
    });
  }

  // Wait for fonts so canvas measures correctly
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(paintAllContacts);
  } else {
    window.addEventListener("load", paintAllContacts);
  }
})();
