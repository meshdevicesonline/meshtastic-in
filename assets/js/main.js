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
    // 'sales' + '@' + 'meshtastic' + '.' + 'in'
    const e1 = ["s","a","l","e","s"].join("");
    const e2 = String.fromCharCode(64);
    const e3 = ["m","e","s","h","t","a","s","t","i","c"].join("");
    const e4 = String.fromCharCode(46);
    const e5 = ["i","n"].join("");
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

  // Exposed so late-appearing contact spans (e.g. the form's error panel)
  // can be painted on demand.
  window.__renderContacts = paintAllContacts;

  // Wait for fonts so canvas measures correctly
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(paintAllContacts);
  } else {
    window.addEventListener("load", paintAllContacts);
  }
})();

// ===== Enquiry form (Web3Forms) =====
(function () {
  const form = document.getElementById("enquiry-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");
  const okEl = document.getElementById("form-success");
  const errEl = document.getElementById("form-error");
  const submit = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    okEl.classList.remove("show");
    errEl.classList.remove("show");

    const key = form.querySelector('input[name="access_key"]').value;
    if (!key || key === "WEB3FORMS_ACCESS_KEY") {
      statusEl.textContent = "";
      errEl.classList.add("show");
      return;
    }

    submit.disabled = true;
    statusEl.textContent = "Sending…";

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const data = await res.json().catch(function () { return {}; });

      if (res.ok && data.success) {
        form.reset();
        statusEl.textContent = "";
        okEl.classList.add("show");
        okEl.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        throw new Error(data.message || "submit failed");
      }
    } catch (e) {
      statusEl.textContent = "";
      errEl.classList.add("show");
      // repaint the fallback address inside the error panel
      document.querySelectorAll("#form-error .contact-render").forEach(function (el) {
        el.classList.remove("contact-render-ready");
      });
      if (window.__renderContacts) window.__renderContacts();
    } finally {
      submit.disabled = false;
    }
  });
})();

// ===== Nav dropdown =====
(function () {
  const drops = document.querySelectorAll(".has-drop");
  if (!drops.length) return;

  drops.forEach(function (d) {
    const btn = d.querySelector(".drop-toggle");
    if (!btn) return;

    // Mark the parent active when the current page lives inside the menu
    const here = location.pathname.split("/").pop() || "index.html";
    const bare = here.replace(/\.html$/, "");
    d.querySelectorAll(".drop-menu a").forEach(function (a) {
      const href = (a.getAttribute("href") || "").split("#")[0];
      if (href && (href === here || href.replace(/\.html$/, "") === bare)) {
        d.classList.add("is-active");
      }
    });

    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      const open = d.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  // Desktop hover convenience, without breaking click on touch.
  // The close is delayed so a diagonal move from the button towards the menu
  // does not shut it before the pointer arrives.
  if (window.matchMedia("(min-width: 981px)").matches) {
    drops.forEach(function (d) {
      let closeTimer = null;
      const btn = d.querySelector(".drop-toggle");

      function open() {
        clearTimeout(closeTimer);
        d.classList.add("open");
        if (btn) btn.setAttribute("aria-expanded", "true");
      }
      function scheduleClose() {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(function () {
          d.classList.remove("open");
          if (btn) btn.setAttribute("aria-expanded", "false");
        }, 220);
      }

      d.addEventListener("mouseenter", open);
      d.addEventListener("mouseleave", scheduleClose);
      // Keyboard users get the same behaviour
      d.addEventListener("focusin", open);
      d.addEventListener("focusout", function (ev) {
        if (!d.contains(ev.relatedTarget)) scheduleClose();
      });
    });
  }

  document.addEventListener("click", function () {
    drops.forEach(function (d) {
      d.classList.remove("open");
      const b = d.querySelector(".drop-toggle");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      drops.forEach(function (d) { d.classList.remove("open"); });
    }
  });
})();
