(function () {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  root.classList.remove("no-js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Preloader ---------- */

  body.classList.add("is-loading");

  const loaderPct = document.querySelector(".preloader-pct");
  const introStart = performance.now();
  let loaderValue = 0;
  const loaderTick = setInterval(() => {
    loaderValue = Math.min(loaderValue + 3 + Math.random() * 7, 96);
    if (loaderPct) {
      loaderPct.textContent = String(Math.floor(loaderValue)).padStart(2, "0") + "%";
    }
  }, 85);

  let loaderDone = false;
  let introCommitted = false;

  function commitIntro() {
    if (introCommitted) return;
    introCommitted = true;
    clearInterval(loaderTick);
    if (loaderPct) loaderPct.textContent = "100%";
    body.classList.remove("is-loading");
    body.classList.add("is-ready");
    setTimeout(() => document.dispatchEvent(new Event("intro:done")), 140);
    setTimeout(bootHero, 480);
  }

  function finishLoading() {
    if (loaderDone) return;
    loaderDone = true;
    const elapsed = performance.now() - introStart;
    setTimeout(commitIntro, Math.max(0, 1500 - elapsed));
  }

  window.addEventListener("load", () => setTimeout(finishLoading, 450));
  setTimeout(finishLoading, 2600);

  /* ---------- Header & scroll progress ---------- */

  const header = document.getElementById("siteHeader");
  const progressBar = document.querySelector(".scroll-progress span");
  const heroSection = document.querySelector(".hero");
  let heroHeight = heroSection ? heroSection.offsetHeight : 1;
  let scrollTicking = false;

  function measureHero() {
    heroHeight = heroSection ? heroSection.offsetHeight : 1;
  }

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 30);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    }

    if (heroSection) {
      const hp = Math.min(y / Math.max(heroHeight, 1), 1);
      heroSection.style.setProperty("--hp", hp.toFixed(3));
    }
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();
  window.addEventListener("resize", measureHero, { passive: true });
  window.addEventListener("load", measureHero);

  /* ---------- Mobile navigation ---------- */

  const navToggle = document.getElementById("navToggle");
  const navScrim = document.getElementById("navScrim");
  const navLinks = document.querySelectorAll(".site-nav a");

  function setNav(open) {
    body.classList.toggle("nav-open", open);
    if (navToggle) navToggle.setAttribute("aria-expanded", String(open));
    if (navToggle) navToggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => setNav(!body.classList.contains("nav-open")));
  }
  if (navScrim) navScrim.addEventListener("click", () => setNav(false));
  navLinks.forEach((link) => link.addEventListener("click", () => setNav(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setNav(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 920) setNav(false);
  });

  /* ---------- Custom cursor ---------- */

  if (finePointer && !reduceMotion) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");

    if (dot && ring) {
      root.classList.add("js-cursor");
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;
      let cursorVisible = false;

      function showCursor() {
        if (cursorVisible) return;
        cursorVisible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }

      document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        showCursor();
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      });

      document.addEventListener("mouseleave", () => {
        cursorVisible = false;
        dot.style.opacity = "0";
        ring.style.opacity = "0";
      });

      const hoverSelector =
        "a, button, [role='button'], input, textarea, select, .project-card, .filter-btn";

      document.addEventListener("mouseover", (e) => {
        if (e.target.closest(hoverSelector)) ring.classList.add("is-hover");
      });
      document.addEventListener("mouseout", (e) => {
        if (e.target.closest(hoverSelector)) ring.classList.remove("is-hover");
      });

      (function animateRing() {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        requestAnimationFrame(animateRing);
      })();
    }
  }

  /* ---------- Reveal on scroll ---------- */

  const revealItems = document.querySelectorAll("[data-reveal]");
  let revealStarted = false;

  function initReveal() {
    if (revealStarted) return;
    revealStarted = true;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  if (body.classList.contains("is-ready")) {
    initReveal();
  } else {
    document.addEventListener("intro:done", initReveal, { once: true });
    setTimeout(initReveal, 3400);
  }

  /* ---------- Counters ---------- */

  const counters = document.querySelectorAll(".count");

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => countObserver.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Typing effect ---------- */

  const typedEl = document.getElementById("typed");
  let typingStarted = false;

  function bootHero() {
    if (typingStarted || !typedEl) return;
    typingStarted = true;

    const words = [
      "seorang pelajar yang haus tahu.",
      "seorang atlet yang disiplin.",
      "seorang pembangun di dunia digital.",
      "seorang pemecah masalah.",
    ];

    if (reduceMotion) {
      typedEl.textContent = words[0];
      return;
    }

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function type() {
      const word = words[wordIndex];
      if (!deleting) {
        charIndex++;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          setTimeout(type, 1900);
          return;
        }
        setTimeout(type, 48 + Math.random() * 45);
      } else {
        charIndex--;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          setTimeout(type, 420);
          return;
        }
        setTimeout(type, 26);
      }
    }
    setTimeout(type, 420);
  }

  /* ---------- Spotlight cards ---------- */

  const spotlightItems = document.querySelectorAll("[data-spotlight]");
  spotlightItems.forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - rect.left + "px");
      el.style.setProperty("--my", e.clientY - rect.top + "px");
    });
  });

  /* ---------- 3D tilt ---------- */

  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const maxTilt = 7;

      el.addEventListener("pointerenter", () => {
        el.classList.remove("is-resetting");
        el.style.transition = "transform 0.12s ease-out";
      });

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(950px) rotateX(${(-py * maxTilt).toFixed(
          2
        )}deg) rotateY(${(px * maxTilt).toFixed(2)}deg)`;
      });

      el.addEventListener("pointerleave", () => {
        el.style.transition = "";
        el.style.transform = "";
        el.classList.add("is-resetting");
        setTimeout(() => el.classList.remove("is-resetting"), 700);
      });
    });
  }

  /* ---------- Hero depth parallax ---------- */

  if (finePointer && !reduceMotion) {
    const hero = document.querySelector(".hero");

    if (hero) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let parallaxFrame = null;

      function stepParallax() {
        currentX += (targetX - currentX) * 0.075;
        currentY += (targetY - currentY) * 0.075;
        hero.style.setProperty("--px", currentX.toFixed(4));
        hero.style.setProperty("--py", currentY.toFixed(4));
        if (
          Math.abs(targetX - currentX) > 0.0015 ||
          Math.abs(targetY - currentY) > 0.0015
        ) {
          parallaxFrame = requestAnimationFrame(stepParallax);
        } else {
          parallaxFrame = null;
        }
      }

      function kickParallax() {
        if (parallaxFrame === null) parallaxFrame = requestAnimationFrame(stepParallax);
      }

      hero.addEventListener(
        "pointermove",
        (e) => {
          const rect = hero.getBoundingClientRect();
          targetX = (e.clientX - rect.left) / rect.width - 0.5;
          targetY = (e.clientY - rect.top) / rect.height - 0.5;
          kickParallax();
        },
        { passive: true }
      );

      hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        kickParallax();
      });
    }
  }

  /* ---------- Magnetic buttons ---------- */

  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(
          y * 0.28
        ).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Skill bars ---------- */

  const skillBars = document.querySelectorAll(".bar span");

  function fillBar(bar) {
    const value = bar.dataset.value || "0";
    bar.style.width = value + "%";
  }

  if ("IntersectionObserver" in window) {
    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          fillBar(entry.target);
          barObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    skillBars.forEach((bar) => barObserver.observe(bar));
  } else {
    skillBars.forEach(fillBar);
  }

  /* ---------- Work filters ---------- */

  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const emptyState = document.querySelector(".filter-empty");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });

      let visible = 0;
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-filtered-out", !match);
        card.classList.remove("is-entering");
        if (match) {
          visible++;
          void card.offsetWidth;
          card.classList.add("is-entering");
        }
      });

      if (emptyState) emptyState.hidden = visible > 0;
    });
  });

  /* ---------- Project modal ---------- */

  const PROJECTS = {
    aurora: {
      title: "Aurora Study Dashboard",
      cat: "Teknologi",
      year: "2025",
      art: "art-aurora",
      desc: "Dashboard belajar personal yang menggabungkan timer fokus, statistik sesi, dan ringkasan progres mingguan dalam satu antarmuka gelap yang tenang.",
      points: [
        "Merancang alur belajar dari mulai sesi sampai evaluasi mingguan.",
        "Membangun timer fokus dan penyimpanan sesi tanpa dependensi berat.",
        "Menyusun visualisasi progres dengan grafik sederhana dan tipografi yang jelas.",
      ],
      tags: ["HTML", "CSS", "JavaScript", "Chart"],
    },
    latihanku: {
      title: "LatihanKu",
      cat: "Sport",
      year: "2025",
      art: "art-latihanku",
      desc: "Aplikasi web progresif untuk mencatat latihan harian: volume, durasi, jenis sesi, dan konsistensi mingguan.",
      points: [
        "Mendefinisikan metrik latihan yang benar-benar dipakai saat berlatih.",
        "Membuat pencatatan cepat yang bisa digunakan langsung di lapangan.",
        "Menampilkan tren konsistensi untuk membantu menjaga ritme latihan.",
      ],
      tags: ["PWA", "LocalStorage", "JavaScript"],
    },
    catatan: {
      title: "Catatan Kelas",
      cat: "Akademik",
      year: "2024",
      art: "art-catatan",
      desc: "Ruang catatan sekolah dengan pencarian instan, tag mata pelajaran, dan mode fokus untuk belajar tanpa gangguan.",
      points: [
        "Merancang struktur catatan yang mudah dicari dan dirapikan.",
        "Membangun pencarian instan di sisi klien dengan filter tag.",
        "Menambahkan mode fokus untuk membaca dan menulis lebih tenang.",
      ],
      tags: ["HTML", "CSS", "Pencarian"],
    },
    orbit: {
      title: "Orbit UI Kit",
      cat: "Teknologi",
      year: "2024",
      art: "art-orbit",
      desc: "Kumpulan komponen antarmuka bertema gelap dengan animasi mikro halus, dibuat untuk mempercepat proyek-proyek pribadi.",
      points: [
        "Menyusun token warna, radius, dan tipografi yang konsisten.",
        "Membuat komponen tombol, kartu, navigasi, dan formulir yang dapat dipakai ulang.",
        "Menambahkan animasi mikro yang halus tanpa mengganggu keterbacaan.",
      ],
      tags: ["Figma", "CSS", "Motion"],
    },
    trackday: {
      title: "TrackDay",
      cat: "Sport",
      year: "2023",
      art: "art-trackday",
      desc: "Timer interval dan log lari untuk latihan mandiri, lengkap dengan catatan sesi dan target waktu.",
      points: [
        "Membangun timer interval dengan kontrol start, jeda, dan reset.",
        "Menyimpan log sesi untuk melihat perkembangan waktu.",
        "Menyederhanakan tampilan agar mudah dibaca saat tubuh lelah.",
      ],
      tags: ["Timer", "JavaScript", "UX"],
    },
    papan: {
      title: "Papan Progres",
      cat: "Teknologi",
      year: "2023",
      art: "art-papan",
      desc: "Papan kanban sederhana untuk mengatur tugas sekolah dan target semester, dengan alur yang jelas dan rapi.",
      points: [
        "Membuat struktur papan dengan kolom rencana, proses, dan selesai.",
        "Menerapkan interaksi drag and drop yang ringan.",
        "Menyimpan status tugas agar tetap ada setelah halaman dimuat ulang.",
      ],
      tags: ["Kanban", "Drag & Drop", "CSS"],
    },
  };

  const modal = document.getElementById("projectModal");

  if (modal) {
    const modalTitle = document.getElementById("modalTitle");
    const modalCat = document.getElementById("modalCat");
    const modalYear = document.getElementById("modalYear");
    const modalDesc = document.getElementById("modalDesc");
    const modalPoints = document.getElementById("modalPoints");
    const modalTags = document.getElementById("modalTags");
    const modalArt = document.getElementById("modalArt");

    function openProject(id) {
      const project = PROJECTS[id];
      if (!project) return;

      modalTitle.textContent = project.title;
      modalCat.textContent = project.cat;
      modalYear.textContent = project.year;
      modalDesc.textContent = project.desc;
      modalArt.className = "modal-art " + project.art;

      modalPoints.innerHTML = "";
      project.points.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        modalPoints.appendChild(li);
      });

      modalTags.innerHTML = "";
      project.tags.forEach((tag) => {
        const li = document.createElement("li");
        li.textContent = tag;
        modalTags.appendChild(li);
      });

      modal.showModal();
      body.classList.add("modal-open");
    }

    projectCards.forEach((card) => {
      card.addEventListener("click", () => openProject(card.dataset.project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProject(card.dataset.project);
        }
      });
    });

    function closeProject() {
      if (modal.open) modal.close();
      body.classList.remove("modal-open");
    }

    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeProject);

    modal.addEventListener("cancel", () => {
      body.classList.remove("modal-open");
    });

    modal.addEventListener("close", () => {
      body.classList.remove("modal-open");
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProject();
    });
  }

  /* ---------- Page transitions ---------- */

  const transition = document.querySelector(".page-transition");

  if (transition && !reduceMotion) {
    document.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const link = e.target.closest("a");
      if (!link) return;

      const href = link.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.hasAttribute("data-no-transition")
      ) {
        return;
      }

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.hash) return;

      e.preventDefault();
      transition.classList.add("is-active");
      setTimeout(() => {
        window.location.href = url.href;
      }, 380);
    });

    window.addEventListener("pageshow", (e) => {
      if (e.persisted) {
        transition.classList.remove("is-active");
        body.classList.add("is-ready");
        body.classList.remove("is-loading");
      }
    });
  }

  /* ---------- Hero particle canvas ---------- */

  function initParticles() {
    const canvas = document.getElementById("heroCanvas");
    if (!canvas || reduceMotion) return;

    const hero = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = ["139, 92, 246", "34, 211, 238", "110, 231, 183", "255, 122, 89"];
    const mouse = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let active = true;
    let resizeTimer = null;
    let onScreen = true;
    let pageVisible = !document.hidden;

    function makeParticles() {
      const count = Math.max(26, Math.min(78, Math.floor(width / 19)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: 0.7 + Math.random() * 1.4,
        c: colors[Math.floor(Math.random() * colors.length)],
      }));
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParticles();
    }

    function draw() {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);

      const maxDist = Math.min(145, Math.max(95, width / 8));

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dist / maxDist) * 0.16})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        if (mouse.x > -1000) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 165) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - mdist / 165) * 0.28})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.c}, 0.65)`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (rafId !== null) return;
      active = true;
      rafId = requestAnimationFrame(draw);
    }

    function stop() {
      active = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function syncParticles() {
      if (onScreen && pageVisible) start();
      else stop();
    }

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    hero.addEventListener("pointerleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    });

    document.addEventListener("visibilitychange", () => {
      pageVisible = !document.hidden;
      syncParticles();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            onScreen = entry.isIntersecting;
            syncParticles();
          });
        },
        { threshold: 0.05 }
      ).observe(hero);
    }

    resize();
    syncParticles();
  }

  initParticles();
})();
