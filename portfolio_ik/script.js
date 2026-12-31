document.addEventListener("DOMContentLoaded", () => {
  // 1. Trigger entrance animations
  requestAnimationFrame(() => document.body.classList.add("loaded"));

  // 2. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 3. Scroll progress bar, sticky nav, timeline fill & mountain parallax
  const progress = document.getElementById("progress");
  const nav = document.getElementById("nav");
  const timeline = document.getElementById("timeline");
  const tlFill = document.getElementById("tlFill");
  const range = document.getElementById("range");

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && docHeight > 0) {
      progress.style.transform = `scaleX(${Math.min(scrollTop / docHeight, 1)})`;
    }
    if (nav) {
      nav.classList.toggle("scrolled", scrollTop > 24);
    }
    if (timeline && tlFill) {
      const rect = timeline.getBoundingClientRect();
      const pct = Math.min(Math.max((window.innerHeight * 0.65 - rect.top) / rect.height, 0), 1);
      tlFill.style.height = `${pct * 100}%`;
    }
    if (range) {
      const bandRect = range.parentElement.getBoundingClientRect();
      if (bandRect.top < window.innerHeight && bandRect.bottom > 0) {
        range.style.transform = `translateY(${bandRect.top * 0.08}px)`;
      }
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 4. Mobile menu toggle
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.querySelectorAll(".links a");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 5. Scroll reveal (.rv) & active nav link highlight
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".rv").forEach((el) => revealObserver.observe(el));

  const sections = document.querySelectorAll("main section[id]");
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((sec) => navObserver.observe(sec));

  // 6. Animated stat counters
  const stats = document.querySelectorAll(".stat b[data-count]");
  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10) || 0;
        const suffix = el.dataset.suffix || "";
        const duration = 1200;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = `${Math.round(eased * target)}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        statObserver.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  stats.forEach((s) => statObserver.observe(s));

  // 7. Venture cards 3D tilt + spotlight
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      const rx = ((y / r.height) - 0.5) * -6;
      const ry = ((x / r.width) - 0.5) * 6;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // 8. Magnetic buttons
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  // 9. Expertise accordion
  const expItems = document.querySelectorAll(".exp-item");
  expItems.forEach((item) => {
    const btn = item.querySelector("button");
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      expItems.forEach((i) => {
        i.classList.remove("open");
        i.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 10. Toast helper, copy email & contact form
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  };

  const copyBtn = document.getElementById("copyEmail");
  const emailText = document.getElementById("emailText");
  if (copyBtn && emailText) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(emailText.textContent.trim());
        showToast("Email copied to clipboard");
      } catch {
        showToast("Email: " + emailText.textContent.trim());
      }
    });
  }

  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      showToast(`Thank you, ${name || "friend"}! Your message has been sent.`);
      form.reset();
    });
  }
});