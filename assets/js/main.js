(function () {
  "use strict";

  var DESTINATION_EMAIL = "contacto@rebiplast.com.pe";
  var RESEND_ENDPOINT = "https://321.pe/api/contact-form";
  var DEFAULT_TENANT_SLUG = "rebiplast";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // 1. Navegación suave en anclas internas y enfoque directo en formulario #cotizar
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;
    var target = document.getElementById(hash.slice(1));
    if (!target) return;
    ev.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (hash === "#cotizar") {
      var nameEl = document.getElementById("reb-name");
      if (nameEl) {
        window.setTimeout(function () {
          try {
            nameEl.focus({ preventScroll: true });
          } catch (e) {}
        }, 450);
      }
    }
  });

  // 2. Carrusel accesible de Logros, Misión, Visión y Valores
  var slider = document.querySelector("[data-reb-slider]");
  if (slider) {
    var slides = Array.prototype.slice.call(
      slider.querySelectorAll("[data-reb-slide]")
    );
    var dots = Array.prototype.slice.call(
      slider.querySelectorAll("[data-reb-dot]")
    );
    var prevBtn = slider.querySelector("[data-reb-prev]");
    var nextBtn = slider.querySelector("[data-reb-next]");
    var current = 0;
    var autoTimer = null;
    var touchStartX = null;

    function showSlide(nextIdx) {
      if (!slides.length) return;
      current = ((nextIdx % slides.length) + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        var active = idx === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach(function (dot, idx) {
        var active = idx === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    function stopAuto() {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAuto() {
      stopAuto();
      autoTimer = window.setInterval(function () {
        showSlide(current + 1);
      }, 12000);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        showSlide(current - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        showSlide(current + 1);
        startAuto();
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () {
        showSlide(idx);
        startAuto();
      });
    });

    slider.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") {
        showSlide(current - 1);
        startAuto();
      } else if (ev.key === "ArrowRight") {
        showSlide(current + 1);
        startAuto();
      }
    });

    slider.addEventListener(
      "touchstart",
      function (ev) {
        touchStartX = ev.changedTouches[0].clientX;
      },
      { passive: true }
    );

    slider.addEventListener(
      "touchend",
      function (ev) {
        if (touchStartX === null) return;
        var dx = ev.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 42) {
          showSlide(dx < 0 ? current + 1 : current - 1);
          startAuto();
        }
      },
      { passive: true }
    );

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    slider.addEventListener("focusin", stopAuto);
    slider.addEventListener("focusout", startAuto);

    showSlide(0);
    startAuto();
  }

  // 3. Formulario de cotización y envío directo al correo vía Resend (321.pe)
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

    if (typeof window.__rebHandleMailto === "function") {
      window.__rebHandleMailto(mailtoUrl);
    } else {
      try {
        var tmpLink = document.createElement("a");
        tmpLink.href = mailtoUrl;
        tmpLink.style.display = "none";
        document.body.appendChild(tmpLink);
        tmpLink.click();
        document.body.removeChild(tmpLink);
      } catch (err) {}
    }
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
