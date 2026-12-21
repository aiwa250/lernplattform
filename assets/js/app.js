(function () {
  "use strict";

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 18l6-6"/><path d="M13 6l6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6L12 20l-7.5-7.4A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 7.5 6.2z"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16"/><path d="M4 16h16"/></svg>',
  };

  var TYP_LABEL = {
    uebersicht: "Übersicht",
    theorie: "Theorie",
    beispiel: "Beispiel",
    uebung: "Übung",
    zusammenfassung: "Zusammenfassung",
  };

  var PROGRESS_KEY = "glvideo.progress.v1";
  var MERK_KEY = "glvideo.merkliste.v1";

  function read(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Speicher gesperrt */
    }
  }

  function chapterId(kurs, lektion, index) {
    return kurs + "/" + lektion + "/" + index;
  }

  function isDone(kurs, lektion, index) {
    return read(PROGRESS_KEY).indexOf(chapterId(kurs, lektion, index)) >= 0;
  }

  function setDone(kurs, lektion, index, done) {
    var list = read(PROGRESS_KEY);
    var id = chapterId(kurs, lektion, index);
    var pos = list.indexOf(id);
    if (done && pos < 0) list.push(id);
    if (!done && pos >= 0) list.splice(pos, 1);
    write(PROGRESS_KEY, list);
  }

  function getMerk() {
    return read(MERK_KEY);
  }

  function toggleMerk(kurs, lektion) {
    var list = getMerk();
    var id = kurs + "/" + lektion;
    var pos = list.indexOf(id);
    if (pos >= 0) list.splice(pos, 1);
    else list.push(id);
    write(MERK_KEY, list);
    return pos < 0;
  }

  function courseBySlug(slug) {
    return (window.KURSE || []).filter(function (kurs) {
      return kurs.slug === slug;
    })[0];
  }

  function lessonByName(kurs, slug) {
    for (var i = 0; i < kurs.module.length; i++) {
      for (var j = 0; j < kurs.module[i].lektionen.length; j++) {
        if (kurs.module[i].lektionen[j].slug === slug) {
          return { modul: kurs.module[i], modulIndex: i, lektion: kurs.module[i].lektionen[j] };
        }
      }
    }
    return null;
  }

  function lessonDone(kurs, lektion) {
    return lektion.kapitel.filter(function (_, index) {
      return isDone(kurs.slug, lektion.slug, index);
    }).length;
  }

  function kursStats(kurs) {
    var total = 0;
    var done = 0;
    var current = null;
    kurs.module.forEach(function (modul) {
      modul.lektionen.forEach(function (lektion) {
        var lessonTotal = lektion.kapitel.length;
        var lessonDoneCount = lessonDone(kurs, lektion);
        total += lessonTotal;
        done += lessonDoneCount;
        if (!current && lessonDoneCount < lessonTotal) {
          current = { modul: modul, lektion: lektion, done: lessonDoneCount, total: lessonTotal };
        }
      });
    });
    return {
      done: done,
      total: total,
      pct: total ? Math.round((done / total) * 100) : 0,
      current: current,
      started: done > 0,
    };
  }

  function globalStats() {
    var done = 0;
    var total = 0;
    var current = null;
    (window.KURSE || []).forEach(function (kurs) {
      var stats = kursStats(kurs);
      done += stats.done;
      total += stats.total;
      if (!current && kursStats(kurs).current) current = { kurs: kurs, lektion: stats.current.lektion, stats: stats };
      if (!current && stats.current) current = { kurs: kurs, lektion: stats.current.lektion, stats: stats };
    });
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0, current: current };
  }

  function lessonPath(kurs, lektion) {
    return "lektion.html?kurs=" + encodeURIComponent(kurs) + "&lektion=" + encodeURIComponent(lektion);
  }

  function ringSVG(pct, small) {
    var value = Math.max(0, Math.min(100, pct));
    return (
      '<svg class="ring' +
      (small ? " ring--sm" : "") +
      '" viewBox="0 0 44 44" aria-hidden="true"><circle class="ring__bg" cx="22" cy="22" r="18" pathLength="100"/><circle class="ring__fg" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="' +
      value +
      ' 100"/></svg>'
    );
  }

  function meter(pct, label) {
    return (
      '<div class="meter"><div class="meter__bar"><div class="meter__fill" style="width:' +
      Math.max(0, Math.min(100, pct)) +
      '%"></div></div>' +
      (label ? '<span class="meter__label">' + label + "</span>" : "") +
      "</div>"
    );
  }

  function defsSVG() {
    return (
      '<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">' +
      '<defs><linearGradient id="pfadGrad" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0%" stop-color="#047edf"/><stop offset="100%" stop-color="#06e8bd"/>' +
      "</linearGradient></defs></svg>"
    );
  }

  function brand() {
    return (
      '<a class="brand" href="index.html">' +
      '<span class="brand__mark">' +
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
      "</span><span>Greenlight<small>Akademie Videoproduktion</small></span></a>"
    );
  }

  function header(active) {
    var stats = globalStats();
    var links = [
      ["index.html", "Pfad"],
      ["kurse.html", "Kurse"],
      ["kursaufbau.html", "Kursaufbau"],
      ["methodik.html", "Methodik"],
      ["merkliste.html", "Merkliste"],
    ];
    var nav = links
      .map(function (link) {
        var isActive = link[0].replace(".html", "") === active;
        return '<a href="' + link[0] + '"' + (isActive ? ' aria-current="page"' : "") + ">" + link[1] + "</a>";
      })
      .join("");
    var mobile = links
      .map(function (link) {
        return '<li><a href="' + link[0] + '">' + link[1] + "</a></li>";
      })
      .join("");

    return (
      defsSVG() +
      '<header class="hdr"><div class="shell hdr__inner">' +
      brand() +
      '<nav class="nav" aria-label="Hauptnavigation">' + nav + "</nav>" +
      '<div class="hdr__actions"><a class="gmeter" href="index.html#fortschritt" aria-label="Gesamtfortschritt">' +
      '<span class="gmeter__bar"><span class="gmeter__fill" style="width:' + stats.pct + '%"></span></span>' +
      '<span class="gmeter__pct">' + stats.pct + "%</span></a>" +
      '<a class="btn btn--ghost btn--sm" href="kontakt.html">Kontakt</a></div>' +
      '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="mmenu">Menü ' + ICONS.menu + "</button>" +
      "</div>" +
      '<div class="shell"><div class="mmenu" id="mmenu" data-open="false"><ul>' + mobile + "</ul></div></div>" +
      "</header>"
    );
  }

  function footer() {
    var kursLinks = (window.KURSE || [])
      .map(function (kurs) {
        return '<li><a href="kurs.html?kurs=' + kurs.slug + '">' + kurs.stufe + " · " + kurs.titel + "</a></li>";
      })
      .join("");
    return (
      '<footer class="ftr"><div class="shell"><div class="ftr__inner">' +
      '<div class="ftr__col">' + brand() +
      '<p class="small muted" style="max-width:34ch">Lernplattform für Videoproduktion. Vier Stufen als ein Pfad, mit Fortschritt, der sichtbar bleibt.</p>' +
      '<a class="btn btn--soft btn--sm" href="kurse.html" style="align-self:flex-start">Kurse ansehen ' + ICONS.arrow + "</a></div>" +
      '<div class="ftr__col"><p class="ftr__title">Lernpfad</p><ul class="stack stack--10">' + kursLinks + "</ul></div>" +
      '<div class="ftr__col"><p class="ftr__title">Plattform</p><ul class="stack stack--10">' +
      '<li><a href="kursaufbau.html">Kursaufbau</a></li>' +
      '<li><a href="methodik.html">Methodik</a></li>' +
      '<li><a href="merkliste.html">Merkliste</a></li>' +
      '<li><a href="kontakt.html">Kontakt</a></li></ul></div>' +
      "</div>" +
      '<div class="ftr__bottom"><span>© ' + new Date().getFullYear() + " Greenlight Videoproduktionen</span>" +
      "<span>Basel, Schweiz</span><span>Lerninhalte Videoproduktion</span></div>" +
      "</div></footer>"
    );
  }

  function pathStage(opts) {
    var stations = opts.stations
      .map(function (station, index) {
        return (
          '<a class="station' + (station.current ? " is-current" : "") + '" href="' + station.href + '" style="--x:' +
          station.x + ";--y:" + station.y + ";--dy:" + (station.dy || "0px") + '">' +
          '<div class="station__head"><div><p class="station__kicker">' + station.kicker + '</p>' +
          '<h3 class="station__title">' + station.title + "</h3></div>" +
          (station.pct === null || station.pct === undefined ? "" : ringSVG(station.pct)) +
          "</div>" +
          (station.flag ? '<span class="station__flag">' + station.flag + "</span>" : "") +
          '<p class="station__meta">' + station.meta + "</p>" +
          "</a>"
        );
      })
      .join("");

    return (
      '<div class="pfad pfad--wide" data-path>' +
      '<svg class="pfad__svg" viewBox="' + opts.viewBox + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="pfad__track" d="' + opts.d + '"/>' +
      '<path class="pfad__line" data-path-line d="' + opts.d + '"/>' +
      "</svg>" +
      '<span class="pfad__dot" data-path-dot aria-hidden="true">' + ICONS.play + "</span>" +
      stations +
      "</div>"
    );
  }

  function pathStack(stations) {
    return (
      '<ol class="pfad-stack">' +
      stations
        .map(function (station) {
          var state = station.pct >= 100 ? "is-done" : station.current ? "is-current" : "";
          return (
            '<li class="pfad-stack__item ' + state + '">' +
            '<span class="pfad-stack__node">' + (station.pct >= 100 ? "✓" : station.index) + "</span>" +
            '<a class="pfad-stack__title" href="' + station.href + '">' + station.title + "</a>" +
            '<p class="small muted">' + station.meta + "</p>" +
            meter(station.pct, station.pct + "%") +
            "</li>"
          );
        })
        .join("") +
      "</ol>"
    );
  }

  function mount() {
    var page = document.body.getAttribute("data-page");
    var headerHost = document.getElementById("site-header");
    var footerHost = document.getElementById("site-footer");
    if (headerHost) headerHost.outerHTML = header(page === "index" ? "index" : page);
    if (footerHost) footerHost.outerHTML = footer();

    var burger = document.getElementById("burger");
    var menu = document.getElementById("mmenu");
    if (burger && menu) {
      burger.addEventListener("click", function () {
        var open = menu.getAttribute("data-open") === "true";
        menu.setAttribute("data-open", String(!open));
        burger.setAttribute("aria-expanded", String(!open));
      });
    }

    var render = {
      index: renderHome,
      kurse: renderKurse,
      kurs: renderKurs,
      lektion: renderLektion,
      kursaufbau: renderKursaufbau,
      methodik: renderMethodik,
      merkliste: renderMerkliste,
      kontakt: function () {},
    }[page];

    if (render) render();
  }

  function params() {
    return new URLSearchParams(window.location.search);
  }

  function heroStations() {
    var kurse = window.KURSE || [];
    var positions = [
      { x: "12.5%", y: "71.4%", dy: "calc(-1 * clamp(80px, 13vw, 180px))" },
      { x: "35%", y: "28.6%", dy: "clamp(80px, 13vw, 180px)" },
      { x: "58.3%", y: "71.4%", dy: "calc(-1 * clamp(80px, 13vw, 180px))" },
      { x: "81.7%", y: "28.6%", dy: "clamp(80px, 13vw, 180px)" },
    ];
    return kurse.map(function (kurs, index) {
      var stats = kursStats(kurs);
      return {
        index: index + 1,
        x: positions[index].x,
        y: positions[index].y,
        dy: positions[index].dy,
        kicker: kurs.stufe,
        title: kurs.titel,
        meta: stats.done + " von " + stats.total + " Kapiteln · " + kurs.dauer,
        pct: stats.pct,
        href: "kurs.html?kurs=" + kurs.slug,
        current: !!stats.current && stats.started,
        flag: stats.current && stats.started ? "du bist hier" : stats.pct === 100 ? "abgeschlossen" : "",
      };
    });
  }

  function renderHome() {
    var stats = globalStats();
    var hero = document.getElementById("hero-path");
    var heroPath =
      "M 150 300 C 250 300 300 120 420 120 C 540 120 590 300 700 300 C 810 300 860 120 980 120 C 1060 120 1090 170 1120 200";
    if (hero) {
      hero.innerHTML = pathStage({
        d: heroPath,
        viewBox: "0 0 1200 420",
        stations: heroStations(),
      }) + pathStack(heroStations());
    }

    var cta = document.getElementById("hero-cta");
    if (cta) {
      var target = stats.current;
      cta.innerHTML = target
        ? '<a class="btn btn--primary btn--lg" href="' +
          lessonPath(target.kurs.slug, target.lektion.slug) +
          '">Weiter bei ' +
          target.lektion.titel +
          " " + ICONS.arrow + "</a>" +
          '<a class="btn btn--ghost btn--lg" href="kurse.html">Alle Stufen</a>'
        : '<a class="btn btn--primary btn--lg" href="kurs.html?kurs=einfaches-video">Bei Stufe 1 starten ' +
          ICONS.arrow + "</a>" + '<a class="btn btn--ghost btn--lg" href="kurse.html">Alle Stufen</a>';
    }

    var panel = document.getElementById("fortschritt-panel");
    if (panel) {
      var kurs = stats.current ? stats.current.kurs : null;
      panel.innerHTML =
        '<div class="panel panel--grad stack stack--18" data-reveal>' +
        '<div class="row" style="justify-content:space-between">' +
        '<p class="eyebrow">Dein Stand</p><span class="small muted">' + stats.done + " von " + stats.total + " Kapiteln</span></div>" +
        '<div class="row" style="align-items:flex-end;gap:22px">' +
        '<p class="stat__value" style="font-size:2.6rem">' + stats.pct + "%</p>" +
        '<div class="stack stack--10" style="flex:1;min-width:180px">' +
        meter(stats.pct) +
        '<p class="small" style="color:var(--ink-soft)">' +
        (stats.current
          ? "Nächster Schritt: <strong>" + stats.current.lektion.titel + "</strong> in " + kurs.titel
          : "Noch nichts abgeschlossen. Beginne mit Stufe 1, Filmidee.") +
        "</p></div></div>" +
        '<div class="row">' +
        (stats.current
          ? '<a class="btn btn--primary btn--md" href="' + lessonPath(kurs.slug, stats.current.lektion.slug) + '">Weiterlernen</a>'
          : '<a class="btn btn--primary btn--md" href="kurs.html?kurs=einfaches-video">Stufe 1 öffnen</a>') +
        '<a class="btn btn--ghost btn--md" href="kursaufbau.html">Kursaufbau</a></div></div>';
    }

    var statsGrid = document.getElementById("home-stats");
    if (statsGrid) {
      var merk = getMerk().length;
      statsGrid.innerHTML =
        '<div class="grid grid--4">' +
        '<div class="panel" data-reveal><p class="stat__value">' + stats.done + "</p><p class=\"stat__label\">Kapitel erledigt</p></div>" +
        '<div class="panel" data-reveal><p class="stat__value">' + (stats.total - stats.done) + "</p><p class=\"stat__label\">Kapitel offen</p></div>" +
        '<div class="panel" data-reveal><p class="stat__value">' + merk + "</p><p class=\"stat__label\">Lektionen gemerkt</p></div>" +
        '<div class="panel" data-reveal><p class="stat__value">4</p><p class="stat__label">Stufen im Pfad</p></div>' +
        "</div>";
    }

    var aktuell = document.getElementById("home-aktuelles");
    if (aktuell) {
      aktuell.innerHTML = (window.AKTUELLES || [])
        .map(function (item) {
          return (
            '<article class="panel stack stack--10" data-reveal>' +
            '<span class="tag">' + item.typ + "</span>" +
            '<h3 class="h3">' + item.titel + "</h3>" +
            '<p class="small muted">' + item.text + "</p>" +
            '<a class="small" style="font-weight:700;color:var(--blue)" href="' + item.link + '">' + item.linkText + "</a>" +
            "</article>"
          );
        })
        .join("");
    }
  }

  function renderKurse() {
    var host = document.getElementById("kurse-grid");
    if (!host) return;
    host.innerHTML = (window.KURSE || [])
      .map(function (kurs) {
        var stats = kursStats(kurs);
        var chips = kurs.module
          .map(function (modul) {
            return '<span class="chip">' + modul.titel + "</span>";
          })
          .join("");
        return (
          '<a class="kurs" href="kurs.html?kurs=' + kurs.slug + '" data-reveal>' +
          '<div class="kurs__head"><div><p class="kurs__stufe">' + kurs.stufe + " · " + kurs.badge + "</p>" +
          '<h2 class="kurs__title">' + kurs.titel + "</h2></div>" + ringSVG(stats.pct) + "</div>" +
          '<p class="small" style="color:var(--ink-soft)">' + kurs.beschreibung + "</p>" +
          '<div class="kurs__meta"><span>' + kurs.module.length + " Module</span><span>" + kurs.dauer +
          "</span><span>" + kurs.lernziel + "</span></div>" +
          meter(stats.pct, stats.done + "/" + stats.total + " Kapitel") +
          '<div class="chips">' + chips + "</div></a>"
        );
      })
      .join("");
  }

  function connectorSVG(done, side) {
    var d = side === "left" ? "M 90 0 C 90 34 10 26 10 60" : "M 10 0 C 10 34 90 26 90 60";
    return (
      '<div data-connector data-done="' + done + '" style="width:120px;height:60px;margin:' +
      (side === "left" ? "0 auto 0 6%" : "0 6% 0 auto") + '">' +
      '<svg viewBox="0 0 100 60" width="120" height="60" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="track" d="' + d + '" fill="none" stroke="#e2ecef" stroke-width="3"/>' +
      '<path data-connector-line d="' + d + '" fill="none" stroke="url(#pfadGrad)" stroke-width="3" stroke-linecap="round"/>' +
      "</svg></div>"
    );
  }

  function renderKurs() {
    var host = document.getElementById("kurs-inhalt");
    var slug = params().get("kurs");
    var kurs = courseBySlug(slug);
    if (!kurs) {
      host.innerHTML = '<p class="empty">Kurs nicht gefunden. <a href="kurse.html">Zur Übersicht</a></p>';
      return;
    }
    document.title = kurs.titel + " – Greenlight Akademie";
    var stats = kursStats(kurs);

    var moduleHTML = kurs.module
      .map(function (modul, index) {
        var lessons = modul.lektionen.map(function (lektion) {
          var done = lessonDone(kurs, lektion);
          var complete = done === lektion.kapitel.length;
          return (
            '<a class="lesson" href="' + lessonPath(kurs.slug, lektion.slug) + '">' +
            '<span class="lesson__title">' +
            '<span class="lesson__check' + (complete ? " lesson__check--done" : "") + '"></span>' + lektion.titel + "</span>" +
            '<span class="lesson__meta">' + done + "/" + lektion.kapitel.length + " · " + lektion.dauer + "</span></a>"
          );
        }).join("");

        var modulTotal = modul.lektionen.reduce(function (sum, lektion) {
          return sum + lektion.kapitel.length;
        }, 0);
        var modulDone = modul.lektionen.reduce(function (sum, lektion) {
          return sum + lessonDone(kurs, lektion);
        }, 0);
        var isCurrent = stats.current && stats.current.modul.slug === modul.slug;

        return (
          '<article class="modul' + (isCurrent ? " is-current" : "") + (modulDone === modulTotal ? " is-done" : "") + '" data-reveal>' +
          '<div class="modul__head"><span class="modul__num">' +
          (modulDone === modulTotal ? "✓" : index + 1) +
          "</span><div style=\"flex:1\"><h2 class=\"h3\">" + modul.titel + "</h2>" +
          '<p class="small muted">' + modul.beschreibung + "</p></div>" + ringSVG(Math.round((modulDone / modulTotal) * 100), true) + "</div>" +
          meter(Math.round((modulDone / modulTotal) * 100), modulDone + "/" + modulTotal) +
          '<div class="stack stack--10">' + lessons + "</div></article>" +
          (index < kurs.module.length - 1 ? connectorSVG(modulDone === modulTotal, index % 2 === 0 ? "right" : "left") : "")
        );
      })
      .join("");

    host.innerHTML =
      '<nav class="breadcrumb"><a href="index.html">Pfad</a><span>/</span><a href="kurse.html">Kurse</a><span>/</span><span>' + kurs.titel + "</span></nav>" +
      '<div class="split split--aside" style="margin-top:18px">' +
      "<div class=\"stack stack--18\">" +
      '<div class="row"><span class="tag">' + kurs.stufe + " · " + kurs.badge + "</span></div>" +
      '<h1 class="display" style="font-size:clamp(1.9rem,3.4vw,2.8rem)">' + kurs.titel + "</h1>" +
      '<p class="lead">' + kurs.beschreibung + "</p>" +
      '<div class="kurs__meta"><span>' + ICONS.layers + " " + kurs.module.length + " Module</span><span>" + ICONS.clock +
      " " + kurs.dauer + "</span></div></div>" +
      '<div class="panel stack stack--10"><div class="row" style="justify-content:space-between">' +
      "<div>" + ringSVG(stats.pct) + '</div><div style="flex:1"><p class="stat__value">' + stats.pct + '%</p><p class="stat__label">' + stats.done + " von " + stats.total + " Kapiteln</p></div></div>" +
      meter(stats.pct) +
      '<p class="small muted" style="margin-top:6px"><strong>Lernziel:</strong> ' + kurs.lernziel + "</p>" +
      (stats.current
        ? '<a class="btn btn--primary btn--md" href="' + lessonPath(kurs.slug, stats.current.lektion.slug) + '">Weiter bei ' + stats.current.lektion.titel + "</a>"
        : '<a class="btn btn--soft btn--md" href="kurs.html?kurs=full-production">Weiter zu Stufe 4</a>') +
      "</div></div>" +
      '<div class="stack stack--18" style="margin-top:34px">' +
      '<h2 class="h2">Stationen</h2>' + moduleHTML + "</div>";
  }

  function renderLektion() {
    var host = document.getElementById("lektion-inhalt");
    var query = params();
    var kurs = courseBySlug(query.get("kurs"));
    if (!kurs) {
      host.innerHTML = '<p class="empty">Lektion nicht gefunden. <a href="kurse.html">Zur Übersicht</a></p>';
      return;
    }
    var found = lessonByName(kurs, query.get("lektion"));
    if (!found) {
      host.innerHTML = '<p class="empty">Lektion nicht gefunden. <a href="kurs.html?kurs=' + kurs.slug + '">Zurück zum Kurs</a></p>';
      return;
    }

    var lektion = found.lektion;
    var modul = found.modul;
    document.title = lektion.titel + " – " + kurs.titel + " – Greenlight Akademie";
    var done = lessonDone(kurs, lektion);
    var pct = Math.round((done / lektion.kapitel.length) * 100);
    var marked = getMerk().indexOf(kurs.slug + "/" + lektion.slug) >= 0;

    var rail = lektion.kapitel
      .map(function (kapitel, index) {
        var state = isDone(kurs.slug, lektion.slug, index) ? "done" : index === done ? "current" : "";
        return (
          '<li class="rail__item' + (state ? " is-" + state : "") + '" data-rail-item data-state="' + (state || "open") + '">' +
          '<span class="rail__node">' + (state === "done" ? "✓" : index + 1) + "</span>" +
          '<a class="rail__link" href="#kapitel-' + (index + 1) + '">' + kapitel.titel + "</a></li>"
        );
      })
      .join("");

    var chapters = lektion.kapitel
      .map(function (kapitel, index) {
        var typ = kapitel.typ || "theorie";
        var doneState = isDone(kurs.slug, lektion.slug, index);
        return (
          '<section class="chapter" id="kapitel-' + (index + 1) + '" data-reveal>' +
          '<div class="chapter__head"><p class="chapter__kicker">Kapitel ' + (index + 1) + " von " + lektion.kapitel.length +
          '</p><h2 class="h2" style="font-size:clamp(1.2rem,2vw,1.5rem)">' + kapitel.titel + "</h2>" +
          '<span class="tag tag--' + typ + '">' + (TYP_LABEL[typ] || typ) + "</span></div>" +
          '<div class="prose">' + kapitel.html + "</div>" +
          '<div class="chapter__foot">' +
          '<button type="button" class="toggle" data-chapter="' + index + '" aria-pressed="' + doneState + '">' +
          '<span class="toggle__box">' + ICONS.check + "</span><span>Kapitel erledigt</span></button>" +
          '<a class="rail__link" href="#kapitel-' + (index + 1) + '">nach oben</a></div></section>'
        );
      })
      .join("");

    var flat = [];
    kurs.module.forEach(function (m) {
      m.lektionen.forEach(function (l) {
        flat.push(l);
      });
    });
    var position = flat.indexOf(lektion);
    var prev = position > 0 ? flat[position - 1] : null;
    var next = position < flat.length - 1 ? flat[position + 1] : null;

    host.innerHTML =
      '<nav class="breadcrumb"><a href="index.html">Pfad</a><span>/</span><a href="kurs.html?kurs=' + kurs.slug + '">' +
      kurs.titel + "</a><span>/</span><span>" + lektion.titel + "</span></nav>" +
      '<div style="margin-top:16px"><p class="eyebrow">' + modul.titel + " · " + kurs.stufe + "</p>" +
      '<h1 class="display" style="font-size:clamp(1.8rem,3.2vw,2.6rem);margin-top:8px">' + lektion.titel + "</h1>" +
      '<div class="row" style="margin-top:12px"><span class="small muted">' + lektion.kapitel.length + " Kapitel · " + lektion.dauer +
      '</span><button type="button" class="toggle" id="merk-toggle" aria-pressed="' + marked + '">' +
      '<span class="toggle__box">' + ICONS.check + "</span><span>" + (marked ? "In der Merkliste" : "Lektion merken") + "</span></button></div>" +
      '<div id="lektion-meter" style="margin-top:12px;max-width:420px">' + meter(pct, pct + "% · " + done + "/" + lektion.kapitel.length) + "</div></div>" +
      '<div class="split split--rail" style="margin-top:26px">' +
      '<aside class="rail" data-rail aria-label="Kapitel"><p class="rail__title">Kapitel</p>' +
      '<div class="rail__list" data-rail-list><span class="rail__fill" data-rail-fill></span>' + rail + "</div>" +
      '<div id="rail-meter" style="margin-top:14px">' + meter(pct, pct + "%") + "</div></aside>" +
      "<div>" + chapters +
      '<div class="row" style="justify-content:space-between;margin-top:22px">' +
      (prev ? '<a class="btn btn--ghost btn--md" href="' + lessonPath(kurs.slug, prev.slug) + '">← ' + prev.titel + "</a>" : "<span></span>") +
      (next
        ? '<a class="btn btn--primary btn--md" href="' + lessonPath(kurs.slug, next.slug) + '">' + next.titel + " →</a>"
        : '<a class="btn btn--primary btn--md" href="kurs.html?kurs=' + kurs.slug + '">Zurück zum Kurs →</a>') +
      "</div></div></div>";

    host.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-chapter]");
      if (toggle) {
        var index = parseInt(toggle.getAttribute("data-chapter"), 10);
        var now = toggle.getAttribute("aria-pressed") !== "true";
        setDone(kurs.slug, lektion.slug, index, now);
        toggle.setAttribute("aria-pressed", String(now));
        renderRailState(kurs, lektion);
        paintLessonProgress(kurs, lektion);
        return;
      }
      var merk = event.target.closest("#merk-toggle");
      if (merk) {
        var added = toggleMerk(kurs.slug, lektion.slug);
        merk.setAttribute("aria-pressed", String(added));
        merk.lastElementChild.textContent = added ? "In der Merkliste" : "Lektion merken";
      }
    });
  }

  function paintLessonProgress(kurs, lektion) {
    var done = lessonDone(kurs, lektion);
    var pct = Math.round((done / lektion.kapitel.length) * 100);
    var targets = [
      [document.getElementById("lektion-meter"), pct + "% \u00b7 " + done + "/" + lektion.kapitel.length],
      [document.getElementById("rail-meter"), pct + "%"],
    ];

    targets.forEach(function (entry) {
      var host = entry[0];
      if (!host) return;
      var fill = host.querySelector(".meter__fill");
      var label = host.querySelector(".meter__label");
      if (fill) fill.style.width = pct + "%";
      if (label) label.textContent = entry[1];
    });

    var stats = globalStats();
    var headerFill = document.querySelector(".gmeter__fill");
    var headerPct = document.querySelector(".gmeter__pct");
    if (headerFill) headerFill.style.width = stats.pct + "%";
    if (headerPct) headerPct.textContent = stats.pct + "%";
  }

  function renderRailState(kurs, lektion) {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-rail-item]"));
    var done = 0;
    items.forEach(function (item, index) {
      var isDoneNow = isDone(kurs.slug, lektion.slug, index);
      if (isDoneNow) done++;
      item.classList.toggle("is-done", isDoneNow);
      item.classList.remove("is-current");
      item.setAttribute("data-state", isDoneNow ? "done" : "open");
      item.querySelector(".rail__node").textContent = isDoneNow ? "✓" : index + 1;
    });
    var current = items[done];
    if (current) {
      current.classList.add("is-current");
      current.setAttribute("data-state", "current");
    }
    var list = document.querySelector("[data-rail-list]");
    var fill = document.querySelector("[data-rail-fill]");
    if (list && fill) {
      var ratio = done / items.length;
      fill.style.height = Math.max(0, list.getBoundingClientRect().height * ratio - 14) + "px";
    }
  }

  function renderKursaufbau() {
    var stats = globalStats();

    var ladder = document.getElementById("aufbau-path");
    if (ladder) {
      var stations = (window.KURSE || []).map(function (kurs, index) {
        var kursStat = kursStats(kurs);
        var ziel = (window.LERNZIELE || [])[index] || {};
        return {
          index: index + 1,
          x: ["10%", "33.3%", "56.7%", "80%"][index],
          y: ["85%", "67.5%", "50%", "32.5%"][index],
          dy: "72px",
          kicker: kurs.stufe,
          title: ziel.ziel || kurs.lernziel,
          meta: kursStat.done + " von " + kursStat.total + " Kapiteln",
          pct: kursStat.pct,
          href: "kurs.html?kurs=" + kurs.slug,
          current: !!kursStat.current && kursStat.started,
          flag: kursStat.pct === 100 ? "abgeschlossen" : kursStat.started ? "in Arbeit" : "",
        };
      });
      ladder.innerHTML =
        pathStage({
          d:
            "M 120 340 C 220 340 300 270 400 270 C 500 270 580 200 680 200 C 780 200 860 130 960 130 C 1030 130 1070 100 1120 80",
          viewBox: "0 0 1200 400",
          stations: stations,
        }) + pathStack(stations);
    }

    var ziele = document.getElementById("lernziele-tabelle");
    if (ziele) {
      ziele.innerHTML =
        "<table><thead><tr><th>Stufe</th><th>Kurs</th><th>Lernziel</th><th>Nachweis</th><th>Stand</th></tr></thead><tbody>" +
        (window.LERNZIELE || [])
          .map(function (ziel) {
            var kurs = courseBySlug(ziel.slug);
            var stats2 = kurs ? kursStats(kurs) : { pct: 0, done: 0, total: 0 };
            return (
              "<tr><td>" + ziel.stufe + '</td><td><a href="kurs.html?kurs=' + ziel.slug +
              '" style="font-weight:700;color:var(--blue)">' + ziel.kurs + "</a></td><td>" + ziel.ziel +
              "</td><td>" + ziel.nachweis + '</td><td style="min-width:120px">' +
              meter(stats2.pct, stats2.pct + "%") + "</td></tr>"
            );
          })
          .join("") + "</tbody></table>";
    }

    var termine = document.getElementById("termine-tabelle");
    if (termine) {
      termine.innerHTML =
        "<table><thead><tr><th>Termin</th><th>Zeitpunkt</th><th>Form</th><th>Kriterium</th></tr></thead><tbody>" +
        (window.TERMINE || [])
          .map(function (termin) {
            return (
              "<tr><td><strong>" + termin.titel + "</strong></td><td>" + termin.zeitpunkt + "</td><td>" +
              termin.form + "</td><td>" + termin.kriterium + "</td></tr>"
            );
          })
          .join("") + "</tbody></table>";
    }

    var akt = document.getElementById("aktivitaeten-grid");
    if (akt) {
      akt.innerHTML =
        '<div class="grid grid--3">' +
        (window.AKTIVITAETEN || [])
          .map(function (item) {
            return (
              '<article class="panel stack stack--10" data-reveal><span class="tag">' + item.dauer +
              '</span><h3 class="h3">' + item.titel + '</h3><p class="small muted">' + item.text + "</p></article>"
            );
          })
          .join("") + "</div>";
    }
  }

  function renderMethodik() {
    var ladder = document.getElementById("methodik-path");
    if (ladder) {
      var positions = [
        { x: "10%", y: "85%", dy: "72px" },
        { x: "33.3%", y: "67.5%", dy: "72px" },
        { x: "56.7%", y: "50%", dy: "72px" },
        { x: "80%", y: "32.5%", dy: "72px" },
      ];
      var stations = (window.KIRKPATRICK || []).map(function (stufe, index) {
        return {
          index: index + 1,
          x: positions[index].x,
          y: positions[index].y,
          dy: positions[index].dy,
          kicker: stufe.ebene,
          title: stufe.titel,
          meta: stufe.kurz,
          pct: null,
          href: "#ebene-" + (index + 1),
        };
      });
      ladder.innerHTML = pathStage({
        d: "M 120 340 C 220 340 300 270 400 270 C 500 270 580 200 680 200 C 780 200 860 130 960 130 C 1030 130 1070 100 1120 80",
        viewBox: "0 0 1200 400",
        stations: stations,
      });
    }

    var host = document.getElementById("kirkpatrick");
    if (!host) return;
    host.innerHTML =
      '<div class="grid grid--2">' +
      (window.KIRKPATRICK || [])
        .map(function (stufe, index) {
          var rows = Object.keys(stufe.fragen)
            .map(function (key) {
              return "<dt>" + key + "</dt><dd>" + stufe.fragen[key] + "</dd>";
            })
            .join("");
          return (
            '<article class="kirk-step" id="ebene-' + (index + 1) + '" data-reveal><p class="kirk-step__level">' + stufe.ebene +
            '</p><h3 class="h3">' + stufe.titel + '</h3><p class="small muted">' + stufe.kurz + "</p><dl>" + rows +
            "</dl></article>"
          );
        })
        .join("") + "</div>";
  }

  function miniPath() {
    var kurse = window.KURSE || [];
    var nodes = kurse
      .map(function (kurs, index) {
        var stats = kursStats(kurs);
        var state = stats.pct >= 100 ? "is-done" : stats.current && stats.started ? "is-current" : "";
        return (
          '<li class="minipath__node ' + state + '">' +
          '<a href="kurs.html?kurs=' + kurs.slug + '">' +
          '<span class="minipath__dot">' + (stats.pct >= 100 ? "✓" : index + 1) + "</span>" +
          '<span class="minipath__label">' + kurs.titel + "</span>" +
          '<span class="minipath__pct">' + stats.pct + "%</span>" +
          "</a></li>"
        );
      })
      .join("");
    return '<div class="minipath" data-reveal><ol class="minipath__list">' + nodes + "</ol></div>";
  }

  function renderMerkliste() {
    var host = document.getElementById("merkliste-inhalt");
    if (!host) return;
    var entries = getMerk();
    var rows = entries
      .map(function (entry) {
        var parts = entry.split("/");
        var kurs = courseBySlug(parts[0]);
        if (!kurs) return "";
        var found = lessonByName(kurs, parts[1]);
        if (!found) return "";
        var done = lessonDone(kurs, found.lektion);
        return (
          '<li class="merk-item"><div><a href="' + lessonPath(kurs.slug, found.lektion.slug) + '">' +
          found.lektion.titel + '</a><p class="small muted">' + kurs.titel + " · " + found.modul.titel + " · " +
          done + "/" + found.lektion.kapitel.length + " Kapitel</p></div>" +
          '<button type="button" class="btn btn--ghost btn--sm" data-remove="' + entry + '">entfernen</button></li>'
        );
      })
      .join("");
    var stats = globalStats();
    host.innerHTML =
      miniPath() +
      '<div class="panel panel--flat stack stack--10" style="margin-bottom:20px">' +
      '<p class="small muted">' + stats.done + " von " + stats.total + " Kapiteln abgeschlossen</p>" +
      meter(stats.pct, stats.pct + "%") + "</div>" +
      (rows
        ? '<ul class="stack stack--10">' + rows + "</ul>"
        : '<p class="empty">Noch keine Lektion gemerkt. In einer Lektion auf «Lektion merken» tippen.</p>');

    host.addEventListener("click", function (event) {
      var button = event.target.closest("[data-remove]");
      if (!button) return;
      write(MERK_KEY, getMerk().filter(function (entry) {
        return entry !== button.getAttribute("data-remove");
      }));
      renderMerkliste();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
