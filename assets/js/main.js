(function () {
  "use strict";

  var DESTINATION_EMAIL = "contacto@rebiplast.com.pe";
  var RESEND_ENDPOINT = "https://321.pe/api/contact-form";
  var DEFAULT_TENANT_SLUG = "rebiplast";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Drawer menú accesible
  var menuBtn = document.querySelector("[data-drawer-open]");
  var closeDrawerBtn = document.querySelector("[data-drawer-close]");
  var drawer = document.getElementById("nav-drawer");

  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      setDrawer(!drawer.classList.contains("is-open"));
    });
  }
  if (closeDrawerBtn) {
    closeDrawerBtn.addEventListener("click", function () {
      setDrawer(false);
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      setDrawer(false);
      closeAllModals();
    }
  });

  // 2. Navegación suave hacia anclas (incluyendo CTA hacia #cotizar)
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;
    var target = document.getElementById(hash.slice(1));
    if (!target) return;
    ev.preventDefault();
    setDrawer(false);
    closeAllModals();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    if (hash === "#cotizar") {
      var nameInput = document.getElementById("reb-name");
      if (nameInput) {
        window.setTimeout(function () {
          try {
            nameInput.focus({ preventScroll: true });
          } catch (e) {}
        }, 450);
      }
    }
  });

  // 3. Reproducción automática eficiente de video (pausa cuando sale de pantalla)
  var heroVideo = document.getElementById("hero-video");
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.playsInline = true;
    heroVideo.play().catch(function () {});
    if ("IntersectionObserver" in window) {
      var vidObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              heroVideo.play().catch(function () {});
            } else {
              heroVideo.pause();
            }
          });
        },
        { threshold: 0.05 }
      );
      vidObs.observe(heroVideo);
    }
  }

  // 4. Modales de servicios y lightbox de certificado CESVI
  function closeAllModals() {
    document.querySelectorAll(".cinema-modal.is-open").forEach(function (m) {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
  }

  document.addEventListener("click", function (ev) {
    var opener = ev.target.closest("[data-open-modal]");
    if (opener) {
      var targetId = opener.getAttribute("data-open-modal");
      var modal = targetId ? document.getElementById(targetId) : null;
      if (modal) {
        closeAllModals();
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
      }
      return;
    }

    var closer = ev.target.closest("[data-close-modal]");
    if (closer) {
      closeAllModals();
      return;
    }

    if (ev.target.classList && ev.target.classList.contains("cinema-modal")) {
      closeAllModals();
    }
  });

  // 5. Motor unificado de desplazamientos y efectos (PC + móvil, 60fps via rAF)
  var heroWrap = document.getElementById("home");
  var heroScenes = Array.prototype.slice.call(
    document.querySelectorAll("[data-hero-scene]")
  );
  var heroDots = Array.prototype.slice.call(
    document.querySelectorAll("[data-hero-dot]")
  );

  var horizSection = document.getElementById("areas");
  var horizTrack = document.getElementById("horizontal-track");
  var horizFill = document.getElementById("horizontal-progress");
  var horizViewport = document.getElementById("horizontal-viewport");

  var processSection = document.getElementById("proceso");
  var curtainBoxes = Array.prototype.slice.call(
    document.querySelectorAll("[data-curtain-box]")
  );
  var parallaxImg = document.getElementById("process-parallax-img");

  var stepCards = Array.prototype.slice.call(
    document.querySelectorAll("[data-step-reveal]")
  );

  // Baraja apilada (#valores)
  var reviewSection = document.getElementById("valores");
  var deckCards = Array.prototype.slice.call(
    document.querySelectorAll("[data-deck-card]")
  );
  var quoteSlides = Array.prototype.slice.call(
    document.querySelectorAll("[data-quote-slide]")
  );
  var deckDots = Array.prototype.slice.call(
    document.querySelectorAll("[data-deck-dot]")
  );
  var activeDeckIdx = 0;

  function applyDeckIndex(idx) {
    if (!deckCards.length) return;
    var total = deckCards.length;
    activeDeckIdx = ((idx % total) + total) % total;
    var isMob = window.innerWidth <= 991;
    var stepX = isMob ? 7 : 14;
    var stepY = isMob ? -7 : -12;
    var stepRot = isMob ? 0.9 : 1.4;

    deckCards.forEach(function (card, i) {
      var rel = (i - activeDeckIdx + total) % total;
      if (rel === 0) {
        card.style.zIndex = String(total);
        card.style.opacity = "1";
        card.style.transform = "translate3d(0, 0, 0) scale(1) rotate(0deg)";
      } else {
        var offsetX = rel * stepX;
        var offsetY = rel * stepY;
        var scale = Math.max(0.84, 1 - rel * 0.05);
        var rot = (rel % 2 === 1 ? -1 : 1) * rel * stepRot;
        card.style.zIndex = String(total - rel);
        card.style.opacity = String(Math.max(0.45, 1 - rel * 0.16));
        card.style.transform =
          "translate3d(" +
          offsetX +
          "px, " +
          offsetY +
          "px, 0) scale(" +
          scale.toFixed(3) +
          ") rotate(" +
          rot.toFixed(1) +
          "deg)";
      }
    });

    quoteSlides.forEach(function (s, i) {
      s.classList.toggle("is-active", i === activeDeckIdx);
    });
    deckDots.forEach(function (d, i) {
      var active = i === activeDeckIdx;
      d.classList.toggle("is-active", active);
      d.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  var deckPrev = document.querySelector("[data-deck-prev]");
  var deckNext = document.querySelector("[data-deck-next]");
  if (deckPrev) {
    deckPrev.addEventListener("click", function () {
      applyDeckIndex(activeDeckIdx - 1);
    });
  }
  if (deckNext) {
    deckNext.addEventListener("click", function () {
      applyDeckIndex(activeDeckIdx + 1);
    });
  }
  deckDots.forEach(function (d, i) {
    d.addEventListener("click", function () {
      applyDeckIndex(i);
    });
  });
  deckCards.forEach(function (c, i) {
    c.addEventListener("click", function () {
      applyDeckIndex((i + 1) % deckCards.length);
    });
  });
  applyDeckIndex(0);

  // Swipe en baraja móvil/tablet
  var deckStack = document.getElementById("deck-stack");
  if (deckStack) {
    var swipeStartX = null;
    deckStack.addEventListener(
      "touchstart",
      function (ev) {
        swipeStartX = ev.changedTouches[0].clientX;
      },
      { passive: true }
    );
    deckStack.addEventListener(
      "touchend",
      function (ev) {
        if (swipeStartX === null) return;
        var dx = ev.changedTouches[0].clientX - swipeStartX;
        swipeStartX = null;
        if (Math.abs(dx) > 36) {
          applyDeckIndex(dx < 0 ? activeDeckIdx + 1 : activeDeckIdx - 1);
        }
      },
      { passive: true }
    );
  }

  // Botones móviles para deslizar tarjetas horizontales #areas y galería #galeria
  var hPrev = document.querySelector("[data-horiz-prev]");
  var hNext = document.querySelector("[data-horiz-next]");
  if (horizViewport && hPrev && hNext) {
    hPrev.addEventListener("click", function () {
      horizViewport.scrollBy({ left: -290, behavior: "smooth" });
    });
    hNext.addEventListener("click", function () {
      horizViewport.scrollBy({ left: 290, behavior: "smooth" });
    });
  }

  var galleryRail = document.getElementById("gallery-rail");
  var gPrev = document.querySelector("[data-gallery-prev]");
  var gNext = document.querySelector("[data-gallery-next]");
  if (galleryRail && gPrev && gNext) {
    gPrev.addEventListener("click", function () {
      galleryRail.scrollBy({ left: -340, behavior: "smooth" });
    });
    gNext.addEventListener("click", function () {
      galleryRail.scrollBy({ left: 340, behavior: "smooth" });
    });
  }

  var rafPending = false;
  function updateScrollEffects() {
    rafPending = false;
    var vh = Math.max(1, window.innerHeight);
    var desktop = window.innerWidth > 991;

    // A) Escenas Hero sobre video en escritorio
    if (heroWrap && heroScenes.length && desktop && !reduceMotion) {
      var hRect = heroWrap.getBoundingClientRect();
      var hScrollable = Math.max(1, heroWrap.offsetHeight - vh);
      var hProg = Math.min(1, Math.max(0, -hRect.top / hScrollable));
      var sceneIdx = hProg < 0.34 ? 0 : hProg < 0.68 ? 1 : 2;
      heroScenes.forEach(function (sc, i) {
        sc.classList.toggle("is-active", i === sceneIdx);
      });
      heroDots.forEach(function (dt, i) {
        dt.classList.toggle("is-active", i === sceneIdx);
      });
    } else if (heroScenes.length) {
      heroScenes.forEach(function (sc, i) {
        sc.classList.toggle("is-active", i === 0);
      });
    }

    // B) Desplazamiento horizontal #areas en escritorio
    if (horizSection && horizTrack) {
      if (desktop && !reduceMotion) {
        var xRect = horizSection.getBoundingClientRect();
        var xScrollable = Math.max(1, horizSection.offsetHeight - vh);
        var xProg = Math.min(1, Math.max(0, -xRect.top / xScrollable));
        var maxShift = Math.max(
          0,
          horizTrack.scrollWidth - horizViewport.clientWidth + 32
        );
        horizTrack.style.transform =
          "translate3d(-" + (xProg * maxShift).toFixed(1) + "px, 0, 0)";
        if (horizFill) {
          horizFill.style.width = Math.round(25 + xProg * 75) + "%";
        }
      } else {
        horizTrack.style.transform = "none";
      }
    }

    // C) Fondo dinámico (#0b2b1d <-> #f4ecdc crema) y cortinas deslizantes (PC y móvil!)
    if (processSection) {
      var pRect = processSection.getBoundingClientRect();
      var nearProcess = pRect.top < vh * 0.72 && pRect.bottom > vh * 0.15;
      processSection.classList.toggle("is-dark", !nearProcess && pRect.top >= vh * 0.72);
    }

    curtainBoxes.forEach(function (box, idx) {
      var shutter = box.querySelector("[data-curtain-shutter]");
      var img = box.querySelector("img");
      if (!shutter) return;
      if (reduceMotion) {
        shutter.style.transform = "translate3d(105%, 0, 0)";
        return;
      }
      var r = box.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, (vh * 0.98 - r.top) / (vh * 0.25)));
      var dir = idx % 2 === 0 ? -1 : 1;
      shutter.style.transform =
        "translate3d(" + (dir * prog * 105).toFixed(1) + "%, 0, 0)";
      if (img) {
        var scaleVal = 1.08 - prog * 0.08;
        img.style.transform = "scale(" + scaleVal.toFixed(3) + ")";
      }
    });

    // D) Parallax suave en panorámica de taller (PC y móvil!)
    if (parallaxImg && !reduceMotion) {
      var pr = parallaxImg.parentElement.getBoundingClientRect();
      var pp = Math.min(1, Math.max(0, (vh - pr.top) / (vh + pr.height)));
      var shiftY = -12 + pp * 16;
      parallaxImg.style.transform = "translate3d(0, " + shiftY.toFixed(2) + "%, 0)";
    }

    // E) Pasos de trabajo revelados al entrar en vista
    stepCards.forEach(function (card) {
      var cr = card.getBoundingClientRect();
      if (cr.top < vh * 0.9) {
        card.classList.add("is-revealed");
      }
    });

    // F) Avance sutil de tarjetas apiladas en scroll en escritorio si el usuario está recorriendo #valores
    if (reviewSection && desktop && !reduceMotion) {
      var rr = reviewSection.getBoundingClientRect();
      if (rr.top < vh * 0.3 && rr.bottom > vh * 0.5) {
        var ratio = Math.min(0.99, Math.max(0, (vh * 0.3 - rr.top) / Math.max(1, rr.height * 0.45)));
        var autoIdx = Math.min(deckCards.length - 1, Math.floor(ratio * deckCards.length));
        if (autoIdx !== activeDeckIdx && !reviewSection.dataset.manualLock) {
          applyDeckIndex(autoIdx);
        }
      }
    }
  }

  function scheduleEffects() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateScrollEffects);
  }

  if (deckPrev || deckNext) {
    [deckPrev, deckNext].concat(deckDots, deckCards).forEach(function (el) {
      if (!el) return;
      el.addEventListener("click", function () {
        if (reviewSection) reviewSection.dataset.manualLock = "1";
      });
    });
  }

  window.addEventListener("scroll", scheduleEffects, { passive: true });
  window.addEventListener(
    "resize",
    function () {
      applyDeckIndex(activeDeckIdx);
      scheduleEffects();
    },
    { passive: true }
  );
  updateScrollEffects();

  // 6. Formulario funcional vía Resend hacia contacto@rebiplast.com.pe
  var form = document.getElementById("quote-form");
  var feedback = document.getElementById("quote-feedback");

  function setFeedback(htmlOrText, isHtml) {
    if (!feedback) return;
    feedback.hidden = false;
    if (isHtml) feedback.innerHTML = htmlOrText;
    else feedback.textContent = htmlOrText;
  }

  function triggerMailtoFallback(name, email, detail) {
    var runtimeD = window.__321_DATA__ || null;
    var targetEmail =
      runtimeD &&
      typeof runtimeD.email === "string" &&
      EMAIL_RE.test(runtimeD.email.trim())
        ? runtimeD.email.trim()
        : DESTINATION_EMAIL;

    var bizName =
      runtimeD && typeof runtimeD.tenantName === "string" && runtimeD.tenantName.trim()
        ? runtimeD.tenantName.trim()
        : "REBIPLAST E.I.R.L.";

    var subject = "Cotización de reparación — " + name;
    var body =
      "Hola " +
      bizName +
      ",\n\nSolicito evaluación y cotización desde el formulario web:\n\n" +
      "Nombre o empresa: " +
      name +
      "\nCorreo de contacto: " +
      email +
      "\nDetalle de la pieza y vehículo:\n" +
      detail +
      "\n";

    var mailtoUrl =
      "mailto:" +
      targetEmail +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);

    setFeedback(
      '¡Consulta preparada para <strong>' +
        targetEmail +
        '</strong>! Si tu programa de correo no se abrió automáticamente, <a href="' +
        mailtoUrl +
        '">haz clic aquí para enviarla por correo</a>.',
      true
    );

    try {
      var tmpLink = document.createElement("a");
      tmpLink.href = mailtoUrl;
      tmpLink.style.display = "none";
      document.body.appendChild(tmpLink);
      tmpLink.click();
      document.body.removeChild(tmpLink);
    } catch (err) {}
  }

  function resolveContactEndpoint() {
    var host = (window.location.hostname || "").toLowerCase();
    if (host === "321.pe" || host.endsWith(".321.pe")) {
      return "/api/contact-form";
    }
    return RESEND_ENDPOINT;
  }

  if (form) {
    window.__321_CLONED_FORM_BOUND__ = true;
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultBtnLabel = submitBtn ? submitBtn.textContent : "Enviar consulta por correo";

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nameInput = document.getElementById("reb-name");
      var emailInput = document.getElementById("reb-email");
      var detailInput = document.getElementById("reb-detail");
      var hpInput = document.getElementById("reb-hp");

      var name = nameInput ? nameInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var detail = detailInput ? detailInput.value.trim() : "";
      var hpTrap = hpInput ? hpInput.value.trim() : "";

      if (hpTrap) {
        setFeedback("¡Mensaje enviado! Tu consulta fue enviada al correo del taller.", false);
        return;
      }

      if (!name || !email || !detail) {
        setFeedback(
          "Por favor completa tu nombre o empresa, correo electrónico y detalle de la pieza.",
          false
        );
        return;
      }

      if (!EMAIL_RE.test(email)) {
        setFeedback("Por favor ingresa un correo electrónico válido.", false);
        if (emailInput) emailInput.focus();
        return;
      }

      var runtimeD = window.__321_DATA__ || null;
      var tenantSlug =
        (runtimeD &&
          typeof runtimeD.tenantSlug === "string" &&
          runtimeD.tenantSlug.trim()) ||
        DEFAULT_TENANT_SLUG;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando consulta…";
      }

      fetch(resolveContactEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantSlug: tenantSlug,
          senderName: name,
          senderEmail: email,
          subject: "Cotización web — " + name,
          message: detail,
          pageUrl: window.location.href,
          hp_trap: "",
          fields: [
            { label: "Nombre o empresa", value: name },
            { label: "Correo electrónico", value: email },
            { label: "Detalle de la autoparte y vehículo", value: detail },
          ],
        }),
      })
        .then(function (r) {
          return r.json().then(function (d) {
            return { ok: r.ok, d: d };
          });
        })
        .then(function (res) {
          if (res.ok && res.d && res.d.success) {
            form.reset();
            setFeedback(
              "¡Mensaje enviado! Tu consulta fue enviada al correo del taller. Te responderemos muy pronto.",
              false
            );
          } else {
            triggerMailtoFallback(name, email, detail);
          }
        })
        .catch(function () {
          triggerMailtoFallback(name, email, detail);
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = defaultBtnLabel;
          }
        });
    });
  }
})();
