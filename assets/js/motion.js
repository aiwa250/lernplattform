(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    items.forEach(function (item) {
      var siblings = item.parentElement
        ? Array.prototype.filter.call(item.parentElement.children, function (child) {
            return child.hasAttribute && child.hasAttribute("data-reveal");
          })
        : [];
      var index = siblings.indexOf(item);
      if (index > 0) {
        item.style.setProperty("--reveal-delay", Math.min(index, 4) * 70 + "ms");
      }
      observer.observe(item);
    });
  }

  function initPathMotion() {
    var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-path-motion]"));
    if (!boxes.length) return;

    var scenes = boxes.map(function (box) {
      var line = box.querySelector("[data-path-line]");
      var marker = box.querySelector("[data-path-marker]");
      var svg = box.querySelector("svg");
      var total = 0;

      if (line && line.getTotalLength) {
        try {
          total = line.getTotalLength();
          line.style.strokeDasharray = total + " " + total;
          line.style.strokeDashoffset = total;
        } catch (error) {
          total = 0;
        }
      }

      return {
        box: box,
        line: line,
        marker: marker,
        svg: svg,
        total: total,
        origin: marker && marker.parentElement ? marker.parentElement : box,
      };
    });

    function update() {
      var viewport = window.innerHeight || 800;

      scenes.forEach(function (scene) {
        var rect = scene.box.getBoundingClientRect();
        var progress = reduceMotion
          ? 1
          : clamp((viewport * 0.92 - rect.top) / Math.max(rect.height * 1.05, 1), 0, 1);

        scene.box.style.setProperty("--pfad-p", progress.toFixed(4));

        if (scene.line && scene.total) {
          scene.line.style.strokeDashoffset = String((scene.total * (1 - progress)).toFixed(1));
        }

        if (!scene.marker || !scene.line || !scene.total) return;

        var originRect = scene.origin.getBoundingClientRect();
        if (!originRect.width) return;

        try {
          var point = scene.line.getPointAtLength(scene.total * progress);
          var matrix = scene.line.getScreenCTM();
          if (!matrix) return;
          var x = matrix.a * point.x + matrix.c * point.y + matrix.e - originRect.left;
          var y = matrix.b * point.x + matrix.d * point.y + matrix.f - originRect.top;
          scene.marker.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
          scene.marker.style.opacity = "1";
        } catch (error) {
          /* Pfad nicht messbar: Marker bleibt am Startpunkt */
        }
      });
    }

    var pending = false;
    function request() {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(function () {
        pending = false;
        update();
      });
    }

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("load", request);
    update();
  }

  function init() {
    initPathMotion();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
