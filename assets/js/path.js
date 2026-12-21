(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function progressOf(rect, viewport) {
    if (reduceMotion) return 1;
    var start = viewport * 0.92;
    var span = Math.max(rect.height + viewport * 0.45, 1);
    return clamp((start - rect.top) / span, 0, 1);
  }

  function initPaths() {
    var scenes = Array.prototype.slice
      .call(document.querySelectorAll("[data-path]"))
      .map(function (host) {
        var line = host.querySelector("[data-path-line]");
        var marker = host.querySelector("[data-path-dot]");
        var svg = host.querySelector("svg");
        var box = svg && svg.viewBox && svg.viewBox.baseVal;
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
          host: host,
          line: line,
          marker: marker,
          total: total,
          viewX: box && box.width ? box.x : 0,
          viewY: box && box.width ? box.y : 0,
          viewW: box && box.width ? box.width : 1200,
          viewH: box && box.height ? box.height : 400,
        };
      })
      .filter(function (scene) {
        return scene.line && scene.total;
      });

    var connectors = Array.prototype.slice
      .call(document.querySelectorAll("[data-connector]"))
      .map(function (host) {
        var line = host.querySelector("[data-connector-line]");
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
        return { host: host, line: line, total: total };
      })
      .filter(function (item) {
        return item.line && item.total;
      });

    var timers = [];

    function entrances() {
      if (reduceMotion || !window.setInterval) return;

      scenes.forEach(function (scene) {
        var target = progressOf(scene.host.getBoundingClientRect(), window.innerHeight || 800);
        if (target < 0.04) return;
        var started = Date.now();
        var duration = 1250;
        var timer = window.setInterval(function () {
          var elapsed = (Date.now() - started) / duration;
          if (elapsed >= 1) {
            window.clearInterval(timer);
            timers = timers.filter(function (item) {
              return item !== timer;
            });
            paint(scene, progressOf(scene.host.getBoundingClientRect(), window.innerHeight || 800));
            return;
          }
          var eased = 1 - Math.pow(1 - elapsed, 3);
          paint(scene, target * eased);
        }, 16);
        timers.push(timer);
      });
    }

    function stopEntrances() {
      timers.forEach(function (timer) {
        window.clearInterval(timer);
      });
      timers = [];
    }

    function paint(scene, progress) {
      if (scene.line && scene.total) {
        scene.line.style.strokeDashoffset = String((scene.total * (1 - progress)).toFixed(1));
      }
      if (!scene.marker) return;
      var svg = scene.host.querySelector("svg");
      if (!svg || !svg.getBoundingClientRect().width) return;
      try {
        var point = scene.line.getPointAtLength(scene.total * progress);
        var x = ((point.x - scene.viewX) / scene.viewW) * 100;
        var y = ((point.y - scene.viewY) / scene.viewH) * 100;
        scene.marker.style.left = x.toFixed(3) + "%";
        scene.marker.style.top = y.toFixed(3) + "%";
        scene.marker.style.opacity = "1";
      } catch (error) {
        /* nicht messbar: Marker bleibt am Start */
      }
    }

    function update() {
      var viewport = window.innerHeight || 800;

      scenes.forEach(function (scene) {
        paint(scene, progressOf(scene.host.getBoundingClientRect(), viewport));
      });

      connectors.forEach(function (item) {
        var rect = item.host.getBoundingClientRect();
        var done = item.host.getAttribute("data-done") === "true";
        var progress = done ? 1 : progressOf(rect, viewport);
        item.line.style.strokeDashoffset = String((item.total * (1 - progress)).toFixed(1));
      });
    }

    var last = 0;
    function onScroll() {
      if (timers.length) stopEntrances();
      var now = Date.now();
      if (now - last < 16) return;
      last = now;
      update();
    }

    update();
    entrances();

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
    return update;
  }

  function initRails() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-rail]"), function (rail) {
      var list = rail.querySelector("[data-rail-list]");
      var fill = rail.querySelector("[data-rail-fill]");
      if (!list || !fill) return;
      var items = Array.prototype.slice.call(list.querySelectorAll("[data-rail-item]"));
      if (!items.length) return;
      var done = items.filter(function (item) {
        return item.getAttribute("data-state") === "done";
      }).length;
      var ratio = done / items.length;
      var height = list.getBoundingClientRect().height;
      fill.style.height = Math.max(0, height * ratio - 14) + "px";
    });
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
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    items.forEach(function (item) {
      var siblings = item.parentElement
        ? Array.prototype.filter.call(item.parentElement.children, function (child) {
            return child.hasAttribute && child.hasAttribute("data-reveal");
          })
        : [];
      var index = siblings.indexOf(item);
      if (index > 0) item.style.setProperty("--reveal-delay", Math.min(index, 4) * 70 + "ms");
      observer.observe(item);
    });
  }

  function init() {
    initPaths();
    initRails();
    initReveal();
  }

  window.Lernpfad = {
    refresh: function () {
      initPaths();
      initRails();
      initReveal();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
