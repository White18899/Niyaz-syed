/* ============================================================
   NIYAZ SYED — MINIMALIST PORTFOLIO CONTROLLER
   Scroll appear/disappear animations · Parallax · Colour compare
   ============================================================ */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  /* -------------------- TOAST -------------------- */
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  /* -------------------- THEME TOGGLE (B&W LIGHT / DARK) -------------------- */
  const html = document.documentElement;
  const savedTheme = localStorage.getItem("ns-theme") || "dark";
  setTheme(savedTheme);

  function setTheme(theme) {
    html.setAttribute("data-theme", theme);
    localStorage.setItem("ns-theme", theme);
    const icon = $("#themeIcon");
    if (theme === "dark") {
      icon.innerHTML =
        '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
    } else {
      icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    }
  }

  $("#themeToggle").addEventListener("click", () => {
    setTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* -------------------- MOBILE MENU -------------------- */
  const menuBtn = $("#menuBtn");
  const mobileDrawer = $("#mobileDrawer");
  menuBtn.addEventListener("click", () => {
    const open = mobileDrawer.hidden;
    mobileDrawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileDrawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      mobileDrawer.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* -------------------- BIDIRECTIONAL SCROLL REVEAL (APPEAR + DISAPPEAR) -------------------- */
  let revealObserver = null;
  function setupRevealObserver() {
    if (revealObserver) revealObserver.disconnect();

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.remove("is-exit-top");
            el.classList.add("is-visible");
          } else {
            el.classList.remove("is-visible");
            if (entry.boundingClientRect.top < 0) {
              el.classList.add("is-exit-top");
            } else {
              el.classList.remove("is-exit-top");
            }
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "-40px 0px -40px 0px"
      }
    );

    $$("[data-reveal]").forEach((el, idx) => {
      const delay = el.dataset.delay ? Number(el.dataset.delay) : (idx % 4) * 45;
      el.style.transitionDelay = `${delay}ms`;
      revealObserver.observe(el);
    });
  }

  /* -------------------- SCROLL PROGRESS & SUBTLE PARALLAX -------------------- */
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
    $("#scrollProgress").style.width = `${pct}%`;
    $("#siteHeader").classList.toggle("is-scrolled", y > 12);

    $$("[data-parallax]").forEach((el) => {
      const rate = Number(el.dataset.parallax) || 0.04;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top - window.innerHeight / 2) * rate;
      const target = el.querySelector("img") || el;
      target.style.translate = `0 ${offset.toFixed(1)}px`;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* -------------------- BEFORE / AFTER (STATIC DISPLAY) -------------------- */

  /* -------------------- ABOUT & TOOLS -------------------- */
  function renderAbout() {
    $("#disciplinesList").innerHTML = DATA.disciplines
      .map(
        (d, i) => `
      <div class="disc-row" data-reveal="up" data-delay="${i * 55}">
        <span class="disc-row__idx mono">${d.index}</span>
        <h3 class="disc-row__title">${d.title}</h3>
        <p class="disc-row__desc">${d.desc}</p>
      </div>`
      )
      .join("");

    $("#toolsRows").innerHTML = DATA.tools
      .map(
        (t, i) => `
      <article class="tool-item" data-reveal="up" data-delay="${i * 55}">
        <div class="tool-item__top">
          <h4 class="tool-item__name">${t.name}</h4>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.45">
            <rect x="3" y="3" width="18" height="18" rx="3"></rect>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        </div>
        <div class="tool-item__role">${t.role}</div>
        <p class="tool-item__desc">${t.desc}</p>
      </article>`
      )
      .join("");
  }

  /* -------------------- CONTACT -------------------- */
  $("#copyEmailBtn").addEventListener("click", async () => {
    const email = DATA.profile.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast(`Copied ${email}`);
  });

  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cName").value.trim();
    const email = $("#cEmail").value.trim();
    const format = $("#cCategory").value;
    const msg = $("#cMessage").value.trim();
    const subject = encodeURIComponent(`Project Inquiry — ${format} (${name})`);
    const body = encodeURIComponent(
      `Hi Niyaz,\n\nName: ${name}\nEmail: ${email}\nFormat: ${format}\n\nDetails:\n${msg}\n`
    );
    window.location.href = `mailto:${DATA.profile.email}?subject=${subject}&body=${body}`;
    toast("Opening email draft...");
  });

  /* -------------------- INIT -------------------- */
  renderAbout();
  setupRevealObserver();
  onScroll();
})();
