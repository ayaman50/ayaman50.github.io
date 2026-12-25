/* ==========================================================================
   Alperen Cemal Yaman — Portfolyo Etkileşimleri
   Saf JavaScript — internet ve sunucu gerektirmez.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Mobil Menü ve Projeler Açılır Menüsü
     ------------------------------------------------------------------------ */
  function initNavigation() {
    var navToggle = document.querySelector("[data-nav-toggle]");
    var siteNav = document.querySelector("[data-site-nav]");
    var dropdownItem = document.querySelector("[data-dropdown]");
    var subToggle = document.querySelector("[data-dropdown-toggle]");

    if (navToggle && siteNav) {
      navToggle.addEventListener("click", function () {
        var expanded = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!expanded));
        siteNav.classList.toggle("is-open", !expanded);
        document.body.style.overflow = !expanded ? "hidden" : "";
      });
    }

    if (dropdownItem && subToggle) {
      subToggle.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var isOpen = dropdownItem.classList.toggle("is-open");
        subToggle.setAttribute("aria-expanded", String(isOpen));
      });

      document.addEventListener("click", function (event) {
        if (!dropdownItem.contains(event.target)) {
          dropdownItem.classList.remove("is-open");
          subToggle.setAttribute("aria-expanded", "false");
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          dropdownItem.classList.remove("is-open");
          subToggle.setAttribute("aria-expanded", "false");
          if (navToggle && siteNav && siteNav.classList.contains("is-open")) {
            navToggle.setAttribute("aria-expanded", "false");
            siteNav.classList.remove("is-open");
            document.body.style.overflow = "";
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Anasayfa Vitrin Slider'ı
     ------------------------------------------------------------------------ */
  function initHeroSlider() {
    var slider = document.querySelector("[data-hero-slider]");
    if (!slider) return;

    var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-slide]"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-slide-dot]"));
    var prevBtn = slider.querySelector("[data-slider-prev]");
    var nextBtn = slider.querySelector("[data-slider-next]");
    if (slides.length === 0) return;

    var currentIndex = 0;
    var intervalMs = 5500;
    var timer = null;
    var isPaused = false;
    var touchStartX = 0;

    function goTo(index) {
      currentIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        var active = idx === currentIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach(function (dot, idx) {
        var active = idx === currentIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
      });
    }

    function startAutoplay() {
      stopAutoplay();
      if (isPaused) return;
      timer = window.setInterval(function () {
        goTo(currentIndex + 1);
      }, intervalMs);
    }

    function stopAutoplay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(currentIndex - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(currentIndex + 1);
        startAutoplay();
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () {
        goTo(idx);
        startAutoplay();
      });
    });

    slider.addEventListener("mouseenter", function () {
      isPaused = true;
      stopAutoplay();
    });

    slider.addEventListener("mouseleave", function () {
      isPaused = false;
      startAutoplay();
    });

    slider.addEventListener("focusin", function () {
      isPaused = true;
      stopAutoplay();
    });

    slider.addEventListener("focusout", function (event) {
      if (!slider.contains(event.relatedTarget)) {
        isPaused = false;
        startAutoplay();
      }
    });

    slider.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(currentIndex - 1);
        startAutoplay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(currentIndex + 1);
        startAutoplay();
      }
    });

    slider.addEventListener("touchstart", function (event) {
      if (event.touches && event.touches.length === 1) {
        touchStartX = event.touches[0].clientX;
      }
    }, { passive: true });

    slider.addEventListener("touchend", function (event) {
      if (!event.changedTouches || event.changedTouches.length !== 1) return;
      var deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        if (deltaX < 0) {
          goTo(currentIndex + 1);
        } else {
          goTo(currentIndex - 1);
        }
        startAutoplay();
      }
    }, { passive: true });

    goTo(0);
    startAutoplay();
  }

  /* ------------------------------------------------------------------------
     3. Ürün Sayfası Galeri ve Tam Ekran Lightbox
     ------------------------------------------------------------------------ */
  function initProductGallery() {
    var gallery = document.querySelector("[data-product-gallery]");
    if (!gallery) return;

    var stageImg = gallery.querySelector("[data-stage-img]");
    var stageVideo = gallery.querySelector("[data-stage-video]");
    var stageCaption = gallery.querySelector("[data-stage-caption]");
    var zoomBtn = gallery.querySelector("[data-open-lightbox]");
    var thumbBtns = Array.prototype.slice.call(gallery.querySelectorAll("[data-thumb]"));

    var lightbox = document.querySelector("[data-lightbox]");
    var lbImg = lightbox ? lightbox.querySelector("[data-lb-img]") : null;
    var lbVideo = lightbox ? lightbox.querySelector("[data-lb-video]") : null;
    var lbCaption = lightbox ? lightbox.querySelector("[data-lb-caption]") : null;
    var lbCounter = lightbox ? lightbox.querySelector("[data-lb-counter]") : null;
    var lbClose = lightbox ? lightbox.querySelector("[data-lb-close]") : null;
    var lbPrev = lightbox ? lightbox.querySelector("[data-lb-prev]") : null;
    var lbNext = lightbox ? lightbox.querySelector("[data-lb-next]") : null;

    var items = thumbBtns.map(function (btn) {
      return {
        type: btn.getAttribute("data-type") || "image",
        src: btn.getAttribute("data-src") || "",
        alt: btn.getAttribute("data-alt") || "",
        caption: btn.getAttribute("data-caption") || ""
      };
    });

    if (items.length === 0) return;

    var currentIndex = 0;

    function pauseStageVideo() {
      if (stageVideo && !stageVideo.paused) {
        stageVideo.pause();
      }
    }

    function pauseLightboxVideo() {
      if (lbVideo && !lbVideo.paused) {
        lbVideo.pause();
      }
    }

    function setStage(index) {
      currentIndex = (index + items.length) % items.length;
      var item = items[currentIndex];

      thumbBtns.forEach(function (btn, idx) {
        var active = idx === currentIndex;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (item.type === "video" && stageVideo) {
        if (stageImg) stageImg.hidden = true;
        if (zoomBtn) zoomBtn.hidden = true;
        stageVideo.hidden = false;
        if (stageVideo.getAttribute("src") !== item.src) {
          stageVideo.setAttribute("src", item.src);
          stageVideo.load();
        }
        stageVideo.muted = true;
      } else {
        pauseStageVideo();
        if (stageVideo) stageVideo.hidden = true;
        if (stageImg) {
          stageImg.hidden = false;
          stageImg.src = item.src;
          stageImg.alt = item.alt;
        }
        if (zoomBtn) zoomBtn.hidden = false;
      }

      if (stageCaption) {
        stageCaption.textContent = item.caption;
      }
    }

    function renderLightbox(index) {
      if (!lightbox) return;
      currentIndex = (index + items.length) % items.length;
      setStage(currentIndex);
      var item = items[currentIndex];

      if (item.type === "video" && lbVideo) {
        if (lbImg) lbImg.hidden = true;
        lbVideo.hidden = false;
        if (lbVideo.getAttribute("src") !== item.src) {
          lbVideo.setAttribute("src", item.src);
          lbVideo.load();
        }
        lbVideo.muted = true;
      } else {
        pauseLightboxVideo();
        if (lbVideo) lbVideo.hidden = true;
        if (lbImg) {
          lbImg.hidden = false;
          lbImg.src = item.src;
          lbImg.alt = item.alt;
        }
      }

      if (lbCaption) {
        lbCaption.textContent = item.caption || item.alt;
      }
      if (lbCounter) {
        lbCounter.textContent = (currentIndex + 1) + " / " + items.length;
      }
    }

    function openLightbox() {
      if (!lightbox) return;
      pauseStageVideo();
      renderLightbox(currentIndex);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      pauseLightboxVideo();
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    thumbBtns.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        setStage(idx);
      });
    });

    if (stageImg) {
      stageImg.addEventListener("click", openLightbox);
    }

    if (zoomBtn) {
      zoomBtn.addEventListener("click", openLightbox);
    }

    if (lightbox) {
      if (lbClose) lbClose.addEventListener("click", closeLightbox);
      if (lbPrev) {
        lbPrev.addEventListener("click", function () {
          renderLightbox(currentIndex - 1);
        });
      }
      if (lbNext) {
        lbNext.addEventListener("click", function () {
          renderLightbox(currentIndex + 1);
        });
      }

      lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });

      document.addEventListener("keydown", function (event) {
        if (lightbox.hidden) return;
        if (event.key === "Escape") {
          event.preventDefault();
          closeLightbox();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          renderLightbox(currentIndex - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          renderLightbox(currentIndex + 1);
        }
      });
    }

    setStage(0);
  }

  /* ------------------------------------------------------------------------
     4. İletişim Formu Doğrulama ve Mailto Gönderimi
     ------------------------------------------------------------------------ */
  function initContactForm() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;

    var statusEl = form.querySelector("[data-form-status]");
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var fields = {
      adSoyad: form.querySelector("#ad-soyad"),
      eposta: form.querySelector("#eposta"),
      konu: form.querySelector("#konu"),
      telefon: form.querySelector("#telefon"),
      mesaj: form.querySelector("#mesaj")
    };

    function setFieldError(input, message) {
      if (!input) return;
      var wrapper = input.closest(".form-field");
      var errorEl = wrapper ? wrapper.querySelector(".field-error") : null;
      if (wrapper) {
        wrapper.classList.toggle("has-error", Boolean(message));
      }
      if (errorEl) {
        errorEl.textContent = message || "";
      }
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validateField(name) {
      var input = fields[name];
      if (!input) return true;
      var value = input.value.trim();

      if (name === "adSoyad") {
        if (!value) {
          setFieldError(input, "Lütfen adınızı ve soyadınızı yazın.");
          return false;
        }
      } else if (name === "eposta") {
        if (!value) {
          setFieldError(input, "Lütfen e-posta adresinizi yazın.");
          return false;
        }
        if (!emailPattern.test(value)) {
          setFieldError(input, "Lütfen geçerli bir e-posta adresi yazın.");
          return false;
        }
      } else if (name === "konu") {
        if (!value) {
          setFieldError(input, "Lütfen bir konu seçin.");
          return false;
        }
      } else if (name === "mesaj") {
        if (!value) {
          setFieldError(input, "Lütfen mesajınızı yazın.");
          return false;
        }
      }

      setFieldError(input, "");
      return true;
    }

    ["adSoyad", "eposta", "konu", "mesaj"].forEach(function (name) {
      var input = fields[name];
      if (!input) return;
      var eventName = input.tagName === "SELECT" ? "change" : "input";
      input.addEventListener(eventName, function () {
        if (input.closest(".form-field").classList.contains("has-error")) {
          validateField(name);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (statusEl) statusEl.hidden = true;

      var requiredOrder = ["adSoyad", "eposta", "konu", "mesaj"];
      var firstInvalid = null;

      requiredOrder.forEach(function (name) {
        var valid = validateField(name);
        if (!valid && !firstInvalid) {
          firstInvalid = fields[name];
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var adSoyad = fields.adSoyad.value.trim();
      var eposta = fields.eposta.value.trim();
      var konu = fields.konu.value.trim();
      var telefon = fields.telefon ? fields.telefon.value.trim() : "";
      var mesaj = fields.mesaj.value.trim();

      var mailSubject = "[Portfolyo — " + konu + "] " + adSoyad;
      var bodyLines = [
        "Ad soyad: " + adSoyad,
        "E-posta: " + eposta,
        "Konu: " + konu
      ];
      if (telefon) {
        bodyLines.push("Telefon: " + telefon);
      }
      bodyLines.push("", "Mesaj:", mesaj);

      var mailtoUrl =
        "mailto:12a.yaman.ay@gmail.com" +
        "?subject=" + encodeURIComponent(mailSubject) +
        "&body=" + encodeURIComponent(bodyLines.join("\r\n"));

      if (statusEl) {
        statusEl.textContent = "E-posta uygulaman açıldı, göndermek için oradan onayla";
        statusEl.hidden = false;
      }

      window.location.href = mailtoUrl;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initHeroSlider();
    initProductGallery();
    initContactForm();
  });
})();
