(function () {
  var EMAIL = "info@bitstine.ai";

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  // Services dropdown: click/tap to toggle, hover on desktop, Escape or outside click to close
  var menu = document.querySelector(".nav-menu");
  if (menu) {
    var menuBtn = menu.querySelector(".nav-menu__btn");
    var setMenu = function (open) {
      menu.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    };
    menuBtn.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });
    var desktop = window.matchMedia("(min-width: 901px) and (hover: hover)");
    var closeTimer;
    menu.addEventListener("mouseenter", function () {
      if (!desktop.matches) return;
      window.clearTimeout(closeTimer);
      setMenu(true);
    });
    menu.addEventListener("mouseleave", function () {
      if (!desktop.matches) return;
      closeTimer = window.setTimeout(function () {
        setMenu(false);
      }, 150);
    });
    document.addEventListener("click", function (event) {
      if (!menu.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Reveal on scroll. Only elements that start below the screen are hidden, and
  // only once this script runs, so content is never hidden without JavaScript.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          revealer.unobserve(el);
          el.classList.add("is-visible");
          window.setTimeout(function () {
            el.classList.remove("reveal", "is-visible");
            el.style.transitionDelay = "";
          }, 1100);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    document
      .querySelectorAll(
        ".band__head, .card, .plan, .use, .feature, .steps li, .split > *, .compare, .specs, .faq, .contact > *"
      )
      .forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        var index = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(index, 5) * 70 + "ms";
        el.classList.add("reveal");
        revealer.observe(el);
      });
  }

  // Availability request: build an email from the form and open the visitor's email app
  var form = document.querySelector(".form");
  if (form) {
    var error = form.querySelector(".form__error");

    // Arriving from a service page's link pre-selects that service
    var params = new URLSearchParams(window.location.search);
    var wanted = params.get("service");
    // Arriving from an address check box pre-fills the address
    if (params.get("address")) form.elements.address.value = params.get("address");
    if (wanted) {
      form.querySelectorAll('input[name="service"]').forEach(function (box) {
        if (box.value === wanted) box.checked = true;
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var services = Array.prototype.map.call(
        form.querySelectorAll('input[name="service"]:checked'),
        function (box) {
          return box.value;
        }
      );
      var address = form.elements.address.value.trim();

      if (!services.length || !address) {
        error.hidden = false;
        (services.length ? form.elements.address : form.querySelector('input[name="service"]')).focus();
        return;
      }
      error.hidden = true;

      var place = form.querySelector('input[name="place"]:checked');
      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      var details = form.elements.details.value.trim();

      var lines = [
        "Availability and quote request",
        "",
        "Services: " + services.join(", "),
        "Property: " + (place ? place.value : "Not specified"),
        "Address: " + address,
      ];
      if (phone) lines.push("Phone: " + phone);
      if (details) lines.push("", details);
      if (name) lines.push("", name);

      window.location.href =
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent("Availability check: " + services.join(", ")) +
        "&body=" +
        encodeURIComponent(lines.join("\n"));
    });
  }
})();
