/* ==========================================================================
   SIDIBAY DIGITAL SOLUTIONS — SHOWROOM & ORDERING ENGINE (app.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const initializers = [
    initScrollProgressAndHeader,
    initNavigation,
    initHeroVideo,
    initHeroParticles,
    init3DTiltPreview,
    initParallaxHero,
    initShowroomSlideshow,
    initOrderModalAndForm,
    initScrollReveal
  ];

  initializers.forEach((fn) => {
    try {
      if (typeof fn === "function") fn();
    } catch (err) {
      console.warn(`SIDIBAY init skipped (${fn.name}):`, err);
    }
  });
});

/* --------------------------------------------------------------------------
   1. SCROLL PROGRESS & HEADER SHADOW
   -------------------------------------------------------------------------- */
function initScrollProgressAndHeader() {
  const bar = document.getElementById("scrollProgress");
  const header = document.getElementById("mainHeader");
  window.addEventListener(
    "scroll",
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      if (bar) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      if (header) header.classList.toggle("scrolled", scrollTop > 20);
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   2. NAVIGATION & ACTIVE SECTION SCROLL-SPY
   -------------------------------------------------------------------------- */
function initNavigation() {
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const navLinksList = document.getElementById("navLinks");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  if (mobileBtn && navLinksList) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = navLinksList.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
    });
    navLinksList.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => {
        navLinksList.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
  );
  sections.forEach((sec) => observer.observe(sec));
}

/* --------------------------------------------------------------------------
   3. HERO BACKGROUND VIDEO PLAYBACK & PERFORMANCE HANDLER
   -------------------------------------------------------------------------- */
function initHeroVideo() {
  const video = document.getElementById("heroBgVideo");
  if (!video) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.pause();
    video.style.display = "none";
    return;
  }

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      const resume = () => {
        video.play().catch(() => {});
        document.removeEventListener("touchstart", resume);
        document.removeEventListener("click", resume);
      };
      document.addEventListener("touchstart", resume, { once: true });
      document.addEventListener("click", resume, { once: true });
    });
  }

  video.addEventListener("error", () => {
    console.warn("SIDIBAY Hero Video could not load from assets/video/city-showroom.mp4");
    video.style.display = "none";
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.05 }
  );
  observer.observe(video);
}

/* --------------------------------------------------------------------------
   4. CHAMPAGNE & SAGE AMBIENT PARTICLES + 3D TILT + PARALLAX
   -------------------------------------------------------------------------- */
function initHeroParticles() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let animId = null;

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const count = window.innerWidth < 768 ? 16 : 28;
  const dots = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    r: Math.random() * 2 + 1,
    gold: i % 2 === 0
  }));

  function render() {
    ctx.clearRect(0, 0, w, h);
    dots.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold ? "rgba(197, 160, 89, 0.45)" : "rgba(143, 211, 203, 0.42)";
      ctx.fill();
    });
    animId = requestAnimationFrame(render);
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !animId) render();
      else if (!entry.isIntersecting && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    });
  });
  obs.observe(canvas);
}

function init3DTiltPreview() {
  const card = document.getElementById("tiltCard");
  if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateY(0deg) rotateX(0deg)";
  });
}

function initParallaxHero() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const targets = document.querySelectorAll("[data-parallax]");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (y > 850) return;
      targets.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0;
        el.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
    },
    { passive: true }
  );
}
/* --------------------------------------------------------------------------
   5. SHOWROOM CINEMATIC CROSSFADE SLIDESHOW (4.8s AUTO + MANUAL INDICATORS)
   -------------------------------------------------------------------------- */
function initShowroomSlideshow() {
  const stage = document.getElementById("showroomStage");
  const slides = document.querySelectorAll(".showroom-slide");
  const dots = document.querySelectorAll(".indicator-dot");
  if (!stage || !slides.length) return;

  let current = 0;
  let timer = null;

  function goToSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === current);
    });
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(() => goToSlide(current + 1), 4800);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.dataset.slide, 10);
      goToSlide(idx);
      startAuto();
    });
  });

  stage.addEventListener("mouseenter", stopAuto);
  stage.addEventListener("mouseleave", startAuto);

  startAuto();
}

/* --------------------------------------------------------------------------
   6. AUTO-POPULATING CLIENT ORDERING MODAL & FORM SUBMISSION
   -------------------------------------------------------------------------- */
window.openOrderModal = function (categoryName, purchaseOption) {
  const modal = document.getElementById("orderModal");
  const catSelect = document.getElementById("ordCategory");
  const typeSelect = document.getElementById("ordPurchaseType");
  const feedback = document.getElementById("orderFeedback");

  if (feedback) feedback.textContent = "";
  if (catSelect && categoryName) {
    catSelect.value = categoryName;
  }
  if (typeSelect && purchaseOption && (purchaseOption === "BUY AS DISPLAYED" || purchaseOption === "CUSTOMISE THIS WEBSITE")) {
    typeSelect.value = purchaseOption;
  }
  if (modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
};

window.orderFromPricing = function (packageTier) {
  const pricingCat = document.getElementById("pricingCategorySelect");
  const pkgSelect = document.getElementById("ordPackage");
  const selectedCategory = pricingCat ? pricingCat.value : "Company and Corporate Websites";
  if (pkgSelect && packageTier) {
    pkgSelect.value = packageTier;
  }
  openOrderModal(selectedCategory, "CUSTOMISE THIS WEBSITE");
};

function initOrderModalAndForm() {
  const modal = document.getElementById("orderModal");
  const closeBtn = document.getElementById("closeOrderModal");
  const form = document.getElementById("clientOrderForm");
  const feedback = document.getElementById("orderFeedback");

  const closeModal = () => {
    if (modal) modal.classList.remove("open");
    document.body.style.overflow = "";
  };

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) {
      closeModal();
    }
  });

  if (!form || !feedback) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("ordFullName").value.trim();
    const businessName = document.getElementById("ordBusinessName").value.trim();
    const email = document.getElementById("ordEmail").value.trim();
    const phone = document.getElementById("ordPhone").value.trim();
    const category = document.getElementById("ordCategory").value;
    const purchaseType = document.getElementById("ordPurchaseType").value;
    const pkg = document.getElementById("ordPackage").value;
    const timeframe = document.getElementById("ordTimeframe").value.trim();
    const colors = document.getElementById("ordColors").value.trim() || "Open to recommendation";
    const budget = document.getElementById("ordBudget").value.trim() || "Requesting quotation";
    const customNotes = document.getElementById("ordCustomNotes").value.trim();

    if (!fullName || !businessName || !email || !phone || !timeframe || !customNotes) {
      feedback.style.color = "#b91c1c";
      feedback.textContent = "Please complete all required fields marked with *.";
      return;
    }

    feedback.style.color = "var(--sage-dark)";
    feedback.textContent = "Submitting your website enquiry...";

    const summaryText =
      `Full Name: ${fullName}\n` +
      `Business/Organisation: ${businessName}\n` +
      `Email: ${email}\n` +
      `WhatsApp/Phone: ${phone}\n` +
      `Website Product: ${category}\n` +
      `Purchasing Option: ${purchaseType}\n` +
      `Package Level: ${pkg}\n` +
      `Delivery Timeframe: ${timeframe}\n` +
      `Preferred Colours: ${colors}\n` +
      `Budget Range: ${budget}\n\n` +
      `Customisations & Requirements:\n${customNotes}`;

    try {
      const res = await fetch("https://formsubmit.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `SIDIBAY Enquiry: ${businessName} (${category} - ${purchaseType})`,
          Full_Name: fullName,
          Business_Name: businessName,
          Email: email,
          Phone_WhatsApp: phone,
          Website_Product: category,
          Purchasing_Option: purchaseType,
          Package_Level: pkg,
          Delivery_Timeframe: timeframe,
          Preferred_Colors: colors,
          Budget_Range: budget,
          Custom_Requirements: customNotes
        })
      });

      if (res.ok) {
        feedback.style.color = "#15803d";
        feedback.textContent = "✓ Enquiry received! We will review your requirements and contact you shortly with a quotation.";
        form.reset();
        return;
      }
    } catch (_) {
      // Fallback to direct Gmail / Mailto if offline or blocked
    }

    const sub = encodeURIComponent(`Website Enquiry: ${businessName} — ${category}`);
    const body = encodeURIComponent(summaryText);
    const gmailUrl = `https://google.com{sub}&body=${body}`;
    feedback.innerHTML = `Please confirm delivery via <a href="${gmailUrl}" target="_blank" rel="noopener" style="color:var(--sage-dark); font-weight:700; text-decoration:underline;">Gmail ↗</a> or <a href="mailto:osmansidibay6@https://gmail.com{sub}&body=${body}" style="color:var(--sage-dark); font-weight:700; text-decoration:underline;">Default Email App</a>.`;
  });
}

/* --------------------------------------------------------------------------
   7. FAIL-SAFE STAGGERED SCROLL REVEALS
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".stagger-group").forEach((group) => {
    group.querySelectorAll(".stagger-item").forEach((item, idx) => {
      item.style.transitionDelay = `${(idx % 4) * 75}ms`;
    });
  });

  const targets = document.querySelectorAll(".reveal, .stagger-item");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -25px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}
