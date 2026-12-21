(function () {
  "use strict";

  var ICONS = {
    arrowRight:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 18l6-6"/><path d="M13 6l6 6"/></svg>',
    chevronDown:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    menu:
      '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16"/><path d="M4 16h16"/></svg>',
    play:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    heart:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6L12 20l-7.5-7.4A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 7.5 6.2z"/></svg>',
    heartFilled:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.98 3.07a6 6 0 0 1 4.99 1.43l.03.03.03-.03a6 6 0 0 1 4.73-1.44l.25.04a6 6 0 0 1 3.36 10.01l-.18.18-.05.05-7.45 7.38a1 1 0 0 1-1.31.08l-.1-.08-7.49-7.42a6 6 0 0 1 3.18-10.22z"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    layers:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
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
    } catch (e) {
      return [];
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Speicher nicht verfügbar */
    }
  }

  function chapterId(kurs, lektion, index) {
    return kurs + "/" + lektion + "/" + index;
  }

  function getProgress() {
    return read(PROGRESS_KEY);
  }

  function isDone(kurs, lektion, index) {
    return getProgress().indexOf(chapterId(kurs, lektion, index)) >= 0;
  }

  function setDone(kurs, lektion, index, done) {
    var list = getProgress();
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

  function lektionPath(kurs, lektion) {
    return "lektion.html?kurs=" + encodeURIComponent(kurs) + "&lektion=" + encodeURIComponent(lektion);
  }

  function findKurs(slug) {
    return (window.KURSE || []).filter(function (k) {
      return k.slug === slug;
    })[0];
  }

  function findLektion(kurs, slug) {
    for (var i = 0; i < kurs.module.length; i++) {
      var mod = kurs.module[i];
      for (var j = 0; j < mod.lektionen.length; j++) {
        if (mod.lektionen[j].slug === slug) {
          return { modul: mod, modulIndex: i, lektion: mod.lektionen[j] };
        }
      }
    }
    return null;
  }

  function countKapitel(kurs) {
    var n = 0;
    kurs.module.forEach(function (m) {
      m.lektionen.forEach(function (l) {
        n += l.kapitel.length;
      });
    });
    return n;
  }

  function doneKapitel(kurs) {
    var list = getProgress();
    var n = 0;
    kurs.module.forEach(function (m) {
      m.lektionen.forEach(function (l) {
        l.kapitel.forEach(function (_, i) {
          if (list.indexOf(chapterId(kurs.slug, l.slug, i)) >= 0) n++;
        });
      });
    });
    return n;
  }

  function progressBar(done, total) {
    var pct = total ? Math.round((done / total) * 100) : 0;
    return (
      '<div class="progress"><div class="progress__bar"><div class="progress__fill" style="width:' +
      pct +
      '%"></div></div><span>' +
      done +
      " / " +
      total +
      " Kapitel</span></div>"
    );
  }

  function logo() {
    return (
      '<a class="logo" href="index.html" aria-label="Greenlight Akademie">' +
      '<span class="logo__mark"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4 4h4l12 8-12 8H4V4z"/></svg></span>' +
      '<span class="logo__text"><strong>Greenlight</strong><span>Akademie</span></span>' +
      "</a>"
    );
  }

  function header(active) {
    var kurse = window.KURSE || [];
    var merkCount = getMerk().length;
    var kursLinks = kurse
      .map(function (k) {
        return '<a href="kurs.html?kurs=' + k.slug + '">' + k.stufe + " · " + k.titel + "</a>";
      })
      .join("");
    return (
      '<header class="site-header">' +
      '<div class="container-wide site-header__inner">' +
      logo() +
      '<div class="nav">' +
      '<nav aria-label="Hauptnavigation"><ul class="nav__list">' +
      '<li class="dropdown"><button type="button" class="btn btn--ghost" aria-expanded="false">Kurse' +
      ICONS.chevronDown +
      '</button><div class="dropdown__panel"><div class="dropdown__menu">' +
      '<a href="kurse.html">Alle Kurse im Überblick</a>' +
      kursLinks +
      "</div></div></li>" +
      '<li><a class="nav__link" href="kursaufbau.html"' +
      (active === "kursaufbau" ? ' aria-current="page"' : "") +
      ">Kursaufbau</a></li>" +
      '<li><a class="nav__link" href="methodik.html"' +
      (active === "methodik" ? ' aria-current="page"' : "") +
      ">Methodik</a></li>" +
      '<li><a class="nav__link" href="kontakt.html"' +
      (active === "kontakt" ? ' aria-current="page"' : "") +
      ">Kontakt</a></li>" +
      "</ul></nav>" +
      '<div class="nav__actions">' +
      '<a class="nav__action" href="kontakt.html">' +
      ICONS.phone +
      "<span>Beratung</span></a>" +
      '<a class="nav__action" href="merkliste.html">' +
      ICONS.heartFilled +
      "<span>Merkliste</span>" +
      (merkCount ? '<span class="nav__count">' + merkCount + "</span>" : "") +
      "</a>" +
      "</div>" +
      "</div>" +
      '<button type="button" class="btn btn--primary btn--sm burger" id="burger" aria-expanded="false" aria-controls="mobile-menu">Menü ' +
      ICONS.menu +
      "</button>" +
      "</div>" +
      '<div class="container-wide"><div class="mobile-menu" id="mobile-menu" data-open="false">' +
      '<ul><li><a href="kurse.html">Alle Kurse</a><div class="mobile-menu__group">' +
      kursLinks +
      "</div></li>" +
      '<li><a href="kursaufbau.html">Kursaufbau</a></li>' +
      '<li><a href="methodik.html">Methodik</a></li>' +
      '<li><a href="merkliste.html">Merkliste</a></li>' +
      '<li><a href="kontakt.html">Kontakt</a></li></ul>' +
      "</div></div>" +
      "</header>"
    );
  }

  function footer() {
    var kurse = window.KURSE || [];
    var kursLinks = kurse
      .map(function (k) {
        return '<li><a href="kurs.html?kurs=' + k.slug + '">' + k.titel + "</a></li>";
      })
      .join("");
    return (
      '<footer class="site-footer"><div class="container-wide"><div class="footer-card">' +
      '<div class="footer-grid">' +
      '<div class="footer-col">' +
      logo() +
      "<p>Lernplattform für Videoproduktion: von der Filmidee bis zur Distribution. Aufgebaut in vier Stufen, mit Übungen, die ohne Ausrüstung funktionieren.</p>" +
      '<a class="btn btn--outline" href="kurse.html">Kurse entdecken ' +
      ICONS.arrowRight.replace('width="20" height="20"', 'width="24" height="24"') +
      "</a>" +
      "</div>" +
      '<div class="footer-col"><p class="footer-heading">' +
      ICONS.layers +
      "Lernpfade</p><ul>" +
      kursLinks +
      "</ul></div>" +
      '<div class="footer-col"><p class="footer-heading">Plattform</p><ul>' +
      '<li><a href="kursaufbau.html">Kursaufbau</a></li>' +
      '<li><a href="methodik.html">Kirkpatrick-Modell</a></li>' +
      '<li><a href="merkliste.html">Merkliste</a></li>' +
      '<li><a href="kontakt.html">Kontakt</a></li>' +
      "</ul></div>" +
      '<div class="footer-col"><p class="footer-heading">' +
      ICONS.mail +
      "Kontakt</p><ul>" +
      '<li><a href="mailto:hallo@greenlightvision.ch">hallo@greenlightvision.ch</a></li>' +
      '<li><a href="kontakt.html">Kurs anfragen</a></li>' +
      '<li><a href="kontakt.html">Feedback zur Plattform</a></li>' +
      "</ul></div>" +
      "</div>" +
      '<div class="footer-bottom"><span>© ' +
      new Date().getFullYear() +
      " Greenlight Videoproduktionen</span><span>Lerninhalte Videoproduktion</span><span>Basel, Schweiz</span></div>" +
      "</div></div></footer>"
    );
  }

  function mount() {
    var page = document.body.getAttribute("data-page");
    var headerHost = document.getElementById("site-header");
    var footerHost = document.getElementById("site-footer");
    if (headerHost) headerHost.outerHTML = header(page);
    if (footerHost) footerHost.outerHTML = footer();

    var burger = document.getElementById("burger");
    var menu = document.getElementById("mobile-menu");
    if (burger && menu) {
      burger.addEventListener("click", function () {
        var open = menu.getAttribute("data-open") === "true";
        menu.setAttribute("data-open", String(!open));
        burger.setAttribute("aria-expanded", String(!open));
      });
    }

    var render = {
      home: renderHome,
      kurse: renderKurse,
      kurs: renderKurs,
      lektion: renderLektion,
      merkliste: renderMerkliste,
      kursaufbau: renderKursaufbau,
      methodik: renderMethodik,
      kontakt: function () {},
    }[page];

    if (render) render();
  }

  function params() {
    return new URLSearchParams(window.location.search);
  }

  function kursCard(kurs) {
    var total = countKapitel(kurs);
    var done = doneKapitel(kurs);
    return (
      '<a class="kurs-card" href="kurs.html?kurs=' + kurs.slug + '" data-reveal>' +
      '<div class="kurs-card__stufe"><span class="tag">' +
      kurs.stufe +
      "</span><span>" +
      kurs.badge +
      "</span></div>" +
      '<h3 class="h2">' +
      kurs.titel +
      "</h3>" +
      '<p class="small">' +
      kurs.beschreibung +
      "</p>" +
      '<div class="kurs-card__meta"><span>' +
      ICONS.clock +
      kurs.dauer +
      "</span><span>" +
      ICONS.layers +
      kurs.module.length +
      " Module</span></div>" +
      progressBar(done, total) +
      "</a>"
    );
  }

  function renderHome() {
    var host = document.getElementById("home-stufen");
    if (host) host.innerHTML = (window.KURSE || []).map(kursCard).join("");

    var aktuell = document.getElementById("home-aktuelles");
    if (aktuell) {
      aktuell.innerHTML = (window.AKTUELLES || [])
        .map(function (a) {
          return (
            '<article class="card card--' +
            a.farbe +
            '" data-reveal><div class="card__top"><div class="card__body"><h3 class="h3">' +
            a.titel +
            "</h3><p>" +
            a.text +
            '</p></div><time class="small" datetime="' +
            a.datum +
            '">' +
            a.datum +
            '</time></div><a class="card__link" href="' +
            a.link +
            '">' +
            a.linkText +
            " " +
            ICONS.arrowRight.replace('width="20" height="20"', 'width="14" height="14"') +
            "</a></article>"
          );
        })
        .join("");
    }

    var fortsetzen = document.getElementById("home-fortsetzen");
    if (fortsetzen) {
      var progress = getProgress();
      if (!progress.length) {
        fortsetzen.innerHTML =
          '<div class="note note--info">' + ICONS.info +
          '<div>Noch kein Fortschritt gespeichert. Starte mit «Einfaches Video» – die erste Lektion dauert 45 Minuten.</div></div>';
      } else {
        var last = progress[progress.length - 1].split("/");
        fortsetzen.innerHTML =
          '<div class="note note--info">' + ICONS.info +
          '<div>Zuletzt bearbeitet: <a href="' + lektionPath(last[0], last[1]) +
          '"><strong>weiterlernen</strong></a> · ' + progress.length + " Kapitel abgeschlossen.</div></div>";
      }
    }
  }

  function renderKurse() {
    var host = document.getElementById("kurse-grid");
    var kurse = window.KURSE || [];
    var state = { q: "", stufe: "alle" };

    function draw() {
      var items = kurse.filter(function (k) {
        var matchStufe = state.stufe === "alle" || k.titel === state.stufe;
        var q = state.q.toLowerCase();
        var matchText =
          !q ||
          (k.titel + " " + k.beschreibung + " " + k.lernziel).toLowerCase().indexOf(q) >= 0 ||
          k.module.some(function (m) {
            return (m.titel + " " + m.lektionen.map(function (l) { return l.titel; }).join(" ")).toLowerCase().indexOf(q) >= 0;
          });
        return matchStufe && matchText;
      });
      host.innerHTML = items.length
        ? items.map(kursCard).join("")
        : '<p class="empty">Kein Kurs gefunden. Setz den Filter zurück oder such nach einem anderen Begriff.</p>';
    }

    var search = document.getElementById("kurse-search");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value;
        draw();
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-stufe]"), function (chip) {
      chip.addEventListener("click", function () {
        state.stufe = chip.getAttribute("data-stufe");
        Array.prototype.forEach.call(document.querySelectorAll("[data-stufe]"), function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        draw();
      });
    });

    draw();
  }

  function renderKurs() {
    var host = document.getElementById("kurs-inhalt");
    var slug = params().get("kurs");
    var kurs = findKurs(slug);
    if (!kurs) {
      host.innerHTML = '<p class="empty">Kurs nicht gefunden. <a class="card__link" href="kurse.html">Zur Kursübersicht</a></p>';
      return;
    }
    document.title = kurs.titel + " – Greenlight Akademie";
    var total = countKapitel(kurs);

    host.innerHTML =
      '<nav class="breadcrumb" aria-label="Brotkrumen"><a href="index.html">Start</a><span>›</span><a href="kurse.html">Kurse</a><span>›</span><span>' +
      kurs.titel +
      "</span></nav>" +
      '<div class="stack" style="gap:20px;margin-top:20px">' +
      '<span class="tag">' + kurs.stufe + " · " + kurs.badge + "</span>" +
      '<h1 class="h1" style="color:var(--blue-900);max-width:820px">' + kurs.titel + "</h1>" +
      '<p class="lead" style="max-width:70ch">' + kurs.beschreibung + "</p>" +
      '<div class="fact-list" style="max-width:560px">' +
      '<p class="fact">' + ICONS.check + "<span><strong>Lernziel:</strong> " + kurs.lernziel + "</span></p>" +
      '<p class="fact">' + ICONS.clock + "<span><strong>Umfang:</strong> " + kurs.dauer + " · " + kurs.module.length + " Module</span></p>" +
      '<p class="fact">' + ICONS.layers + "<span><strong>Format:</strong> " + kurs.format + "</span></p>" +
      "</div>" +
      progressBar(doneKapitel(kurs), total) +
      "</div>" +
      '<div class="stack" style="gap:20px;margin-top:60px">' +
      '<h2 class="h2">Module und Lektionen</h2>' +
      kurs.module
        .map(function (m, mi) {
          var lektionen = m.lektionen
            .map(function (l) {
              var done = l.kapitel.filter(function (_, i) {
                return isDone(kurs.slug, l.slug, i);
              }).length;
              return (
                '<a class="lektion" href="' + lektionPath(kurs.slug, l.slug) + '">' +
                '<span class="lektion__title">' + l.titel + "</span>" +
                '<span class="lektion__meta">' + done + "/" + l.kapitel.length + " Kapitel · " + l.dauer + "</span></a>"
              );
            })
            .join("");
          return (
            '<article class="modul" data-reveal><div class="modul__head"><div><p class="modul__index">MODUL ' +
            (mi + 1) +
            '</p><h3 class="h3">' +
            m.titel +
            '</h3></div></div><p class="small muted">' +
            m.beschreibung +
            '</p><div class="lektion-list">' +
            lektionen +
            "</div></article>"
          );
        })
        .join("") +
      "</div>";
  }

  function renderLektion() {
    var host = document.getElementById("lektion-inhalt");
    var p = params();
    var kurs = findKurs(p.get("kurs"));
    if (!kurs) {
      host.innerHTML = '<p class="empty">Lektion nicht gefunden. <a class="card__link" href="kurse.html">Zur Kursübersicht</a></p>';
      return;
    }
    var found = findLektion(kurs, p.get("lektion"));
    if (!found) {
      host.innerHTML = '<p class="empty">Lektion nicht gefunden. <a class="card__link" href="kurs.html?kurs=' + kurs.slug + '">Zurück zum Kurs</a></p>';
      return;
    }

    var lektion = found.lektion;
    var modul = found.modul;
    document.title = lektion.titel + " – " + kurs.titel + " – Greenlight Akademie";

    var toc = lektion.kapitel
      .map(function (k, i) {
        return (
          '<li><a href="#kapitel-' +
          (i + 1) +
          '"><span class="toc__num">' + (i + 1) + "</span><span>" + k.titel + "</span></a></li>"
        );
      })
      .join("");

    var chapters = lektion.kapitel
      .map(function (k, i) {
        var typ = k.typ || "theorie";
        var done = isDone(kurs.slug, lektion.slug, i);
        return (
          '<section class="chapter" data-reveal id="kapitel-' + (i + 1) + '">' +
          '<div class="chapter__head"><p class="chapter__kicker">Kapitel ' + (i + 1) + ' von ' + lektion.kapitel.length + "</p>" +
          '<h2 class="h2">' + k.titel + "</h2>" +
          '<span class="tag tag--' + typ + '">' + (TYP_LABEL[typ] || typ) + "</span></div>" +
          '<div class="prose">' + k.html + "</div>" +
          '<div class="chapter-foot">' +
          '<button type="button" class="check" data-chapter="' + i + '" aria-pressed="' + done + '">' +
          '<span class="check__box">' + ICONS.check + "</span><span>Kapitel erledigt</span></button>" +
          '<a class="card__link" href="#top">nach oben</a>' +
          "</div></section>"
        );
      })
      .join("");

    var flat = [];
    kurs.module.forEach(function (m) {
      m.lektionen.forEach(function (l) {
        flat.push({ modul: m, lektion: l });
      });
    });
    var idx = flat.findIndex(function (item) {
      return item.lektion.slug === lektion.slug;
    });
    var prev = idx > 0 ? flat[idx - 1] : null;
    var next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;

    var marked = getMerk().indexOf(kurs.slug + "/" + lektion.slug) >= 0;

    host.innerHTML =
      '<nav class="breadcrumb" aria-label="Brotkrumen"><a href="index.html">Start</a><span>›</span><a href="kurs.html?kurs=' +
      kurs.slug + '">' + kurs.titel + "</a><span>›</span><a href=\"kurs.html?kurs=" + kurs.slug + '">' + modul.titel +
      "</a><span>›</span><span>" + lektion.titel + "</span></nav>" +
      '<div class="lektion-layout" style="margin-top:30px">' +
      '<aside class="toc"><p class="toc__title">Kapitel</p><ol>' + toc + "</ol>" +
      progressBar(
        lektion.kapitel.filter(function (_, i) { return isDone(kurs.slug, lektion.slug, i); }).length,
        lektion.kapitel.length
      ) +
      "</aside>" +
      '<div id="top"><header class="chapter__head" style="margin-bottom:24px"><p class="chapter__kicker">' +
      modul.titel + " · " + kurs.stufe + '</p><h1 class="h1" style="color:var(--blue-900)">' + lektion.titel +
      '</h1><p class="small muted">' + lektion.kapitel.length + " Kapitel · " + lektion.dauer + "</p></header>" +
      '<button type="button" class="check" id="merk-toggle" aria-pressed="' + marked + '" style="margin-bottom:30px">' +
      '<span class="check__box">' + ICONS.check + "</span><span>" +
      (marked ? "In der Merkliste" : "Lektion merken") + "</span></button>" +
      chapters +
      '<div class="chapter-nav">' +
      (prev
        ? '<a class="btn btn--secondary btn--md" href="' + lektionPath(kurs.slug, prev.lektion.slug) + '">← ' + prev.lektion.titel + "</a>"
        : '<span></span>') +
      (next
        ? '<a class="btn btn--primary btn--md" href="' + lektionPath(kurs.slug, next.lektion.slug) + '">' + next.lektion.titel + " →</a>"
        : '<a class="btn btn--primary btn--md" href="kurs.html?kurs=' + kurs.slug + '">Zurück zum Kurs →</a>') +
      "</div></div></div>";

    host.addEventListener("click", function (event) {
      var check = event.target.closest("[data-chapter]");
      if (check) {
        var i = parseInt(check.getAttribute("data-chapter"), 10);
        var now = check.getAttribute("aria-pressed") !== "true";
        setDone(kurs.slug, lektion.slug, i, now);
        check.setAttribute("aria-pressed", String(now));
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

  function renderMerkliste() {
    var host = document.getElementById("merkliste-inhalt");
    var entries = getMerk();
    var rows = [];

    entries.forEach(function (entry) {
      var parts = entry.split("/");
      var kurs = findKurs(parts[0]);
      if (!kurs) return;
      var found = findLektion(kurs, parts[1]);
      if (!found) return;
      rows.push(
        '<li class="merk-item"><div><a href="' + lektionPath(kurs.slug, found.lektion.slug) + '">' +
        found.lektion.titel + '</a><p class="small muted">' + kurs.titel + " · " + found.modul.titel +
        '</p></div><button type="button" class="btn btn--ghost" data-remove="' + entry + '">entfernen</button></li>'
      );
    });

    var progress = getProgress();
    host.innerHTML =
      '<p class="lead">' + (rows.length ? rows.length + " gemerkte Lektionen." : "Noch keine Lektion gemerkt.") +
      " Insgesamt " + progress.length + " Kapitel abgeschlossen.</p>" +
      (rows.length
        ? '<ul class="merk-list" style="margin-top:20px">' + rows.join("") + "</ul>"
        : '<div class="note note--info" style="margin-top:20px">' + ICONS.info +
          '<div>Öffne eine Lektion und tippe auf «Lektion merken», um sie hier zu sammeln.</div></div>');

    host.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-remove]");
      if (!btn) return;
      var id = btn.getAttribute("data-remove");
      write(MERK_KEY, getMerk().filter(function (x) { return x !== id; }));
      renderMerkliste();
    });
  }

  function renderKursaufbau() {
    var ziele = document.getElementById("lernziele-tabelle");
    if (ziele) {
      ziele.innerHTML =
        '<table><caption>Lernziele pro Stufe</caption><thead><tr><th>Stufe</th><th>Kurs</th><th>Lernziel</th><th>Nachweis</th></tr></thead><tbody>' +
        (window.LERNZIELE || [])
          .map(function (z) {
            return (
              "<tr><td>" + z.stufe + '</td><td><a class="card__link" href="kurs.html?kurs=' + z.slug + '">' +
              z.kurs + "</a></td><td>" + z.ziel + "</td><td>" + z.nachweis + "</td></tr>"
            );
          })
          .join("") +
        "</tbody></table>";
    }

    var termine = document.getElementById("termine-tabelle");
    if (termine) {
      termine.innerHTML =
        '<table><caption>Erfolgskontrolle: Termine</caption><thead><tr><th>Termin</th><th>Zeitpunkt</th><th>Form</th><th>Kriterium</th></tr></thead><tbody>' +
        (window.TERMINE || [])
          .map(function (t) {
            return "<tr><td><strong>" + t.titel + "</strong></td><td>" + t.zeitpunkt + "</td><td>" + t.form + "</td><td>" + t.kriterium + "</td></tr>";
          })
          .join("") +
        "</tbody></table>";
    }

    var akt = document.getElementById("aktivitaeten-grid");
    if (akt) {
      akt.innerHTML = (window.AKTIVITAETEN || [])
        .map(function (a) {
          return (
            '<article class="card card--white" data-reveal><div class="card__top"><div class="card__body">' +
            '<span class="tag">' + a.dauer + "</span><h3 class=\"h3\">" + a.titel + "</h3><p class=\"small\">" + a.text +
            "</p></div></div></article>"
          );
        })
        .join("");
    }
  }

  function renderMethodik() {
    var host = document.getElementById("kirkpatrick-grid");
    if (!host) return;
    host.innerHTML = (window.KIRKPATRICK || [])
      .map(function (k) {
        var rows = Object.keys(k.fragen)
          .map(function (key) {
            return "<dt>" + key + "</dt><dd>" + k.fragen[key] + "</dd>";
          })
          .join("");
        return (
          '<article class="kirk__card" data-reveal><p class="kirk__level">' + k.ebene + '</p><h3 class="h3">' + k.titel +
          '</h3><p>' + k.kurz + "</p><dl>" + rows + "</dl></article>"
        );
      })
      .join("");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
