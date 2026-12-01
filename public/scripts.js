(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const THEME_KEY = "theme";
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const getStoredTheme = () => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  };

  const applyTheme = (theme, animate = false) => {
    if (animate && !reduceMotion) {
      root.classList.add("theme-transition");
      window.setTimeout(() => root.classList.remove("theme-transition"), 400);
    }
    root.setAttribute("data-bs-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#05060a" : "#f5f7fb");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
  };

  applyTheme(root.getAttribute("data-bs-theme") || "light");

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        
      }
      applyTheme(next, true);
    });
  });

  systemDark.addEventListener("change", (e) => {
    if (!getStoredTheme()) applyTheme(e.matches ? "dark" : "light", true);
  });

  const mainNav = document.getElementById("mainNav");
  if (mainNav) {
    const onScroll = () => mainNav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.querySelectorAll(".navbar-collapse").forEach((menu) => {
    menu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        if (menu.classList.contains("show") && window.bootstrap) {
          window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
      });
    });
  });

  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  document.querySelectorAll("[data-typewriter]").forEach((el) => {
    const target = el.querySelector(".typewriter-text");
    const text = el.getAttribute("data-typewriter") || "";
    if (!target) return;

    if (reduceMotion) {
      target.textContent = text;
      return;
    }

    const speed = 38;
    const pause = 2500;
    let i = 0;

    const tick = () => {
      if (i <= text.length) {
        target.textContent = text.slice(0, i);
        i += 1;
        window.setTimeout(tick, speed);
      } else {
        window.setTimeout(() => {
          i = 0;
          tick();
        }, pause);
      }
    };
    tick();
  });

  document.querySelectorAll("form[data-ajax-form]").forEach((form) => {
    form.noValidate = true;
    const button = form.querySelector('[type="submit"]');
    const success = form.querySelector("[data-form-success]");
    const error = form.querySelector("[data-form-error]");
    const buttonHtml = button ? button.innerHTML : "";

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      success?.classList.add("d-none");
      error?.classList.add("d-none");

      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        form.querySelector(":invalid")?.focus();
        return;
      }

      if (button) {
        button.disabled = true;
        button.innerHTML =
          '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Sending…';
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new URLSearchParams(new FormData(form)),
        });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        form.reset();
        form.classList.remove("was-validated");
        success?.classList.remove("d-none");
      } catch (err) {
        console.error(err);
        error?.classList.remove("d-none");
      } finally {
        if (button) {
          button.disabled = false;
          button.innerHTML = buttonHtml;
        }
      }
    });
  });
})();
