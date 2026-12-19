(function () {
  "use strict";

  var root = document.documentElement;

  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  var themeButton = document.querySelector(".theme-toggle");
  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("oni-theme", next); } catch (e) {}
      loadComments();
    });
  }


  var languageToggle = document.querySelector(".language-toggle");
  function showEnglish() {
    return document.body.classList.contains("show-english");
  }
  function applyLanguagePreference(show) {
    document.body.classList.toggle("show-english", show);
    if (languageToggle) languageToggle.setAttribute("aria-checked", String(show));
    document.querySelectorAll("[data-article-count], [data-topic-count]").forEach(function (node) {
      var count = show ? node.dataset.allCount : node.dataset.viCount;
      node.textContent = node.hasAttribute("data-topic-count") ? count + " posts" : count;
    });
    document.querySelectorAll(".taxonomy-section").forEach(function (section) {
      var visible = Array.prototype.some.call(section.querySelectorAll("[data-lang]"), function (card) {
        return show || card.dataset.lang !== "en";
      });
      section.hidden = !visible;
    });
    document.dispatchEvent(new CustomEvent("article-language-change", { detail: { showEnglish: show } }));
  }
  var savedShowEnglish = false;
  try { savedShowEnglish = localStorage.getItem("oni-show-english") === "true"; } catch (e) {}
  applyLanguagePreference(savedShowEnglish);
  if (languageToggle) {
    languageToggle.addEventListener("click", function () {
      var next = !showEnglish();
      try { localStorage.setItem("oni-show-english", String(next)); } catch (e) {}
      applyLanguagePreference(next);
    });
  }

  var navButton = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (navButton && nav) {
    navButton.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navButton.setAttribute("aria-expanded", String(open));
      navButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
  }

  var filter = document.querySelector("#post-filter");
  if (filter) {
    var cards = Array.prototype.slice.call(document.querySelectorAll("#post-grid .post-card"));
    var count = document.querySelector("#filter-count");
    var empty = document.querySelector("#filter-empty");
    function applyFilter() {
      var query = filter.value.trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var languageMatch = showEnglish() || card.dataset.lang !== "en";
        var match = languageMatch && (!query || card.dataset.search.indexOf(query) !== -1);
        card.hidden = !match;
        if (match) visible += 1;
      });
      count.textContent = visible + (visible === 1 ? " article" : " articles");
      empty.hidden = visible !== 0;
    }
    filter.addEventListener("input", applyFilter);
    document.addEventListener("article-language-change", applyFilter);
    applyFilter();
  }

  var searchInput = document.querySelector("#site-search");
  if (searchInput) {
    var results = document.querySelector("#search-results");
    var searchCount = document.querySelector("#search-count");
    var searchEmpty = document.querySelector("#search-empty");
    var index = [];

    function escapeHtml(value) {
      return String(value || "").replace(/[&<>"']/g, function (char) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
      });
    }

    function renderSearch() {
      var query = searchInput.value.trim().toLowerCase();
      var matches = index.filter(function (post) {
        if (!showEnglish() && post.lang === "en") return false;
        var haystack = [post.title, post.description, post.category, (post.tags || []).join(" ")]
          .join(" ").toLowerCase();
        return !query || haystack.indexOf(query) !== -1;
      });
      results.innerHTML = matches.map(function (post) {
        var tags = (post.tags || []).slice(0, 4).map(function (tag) {
          return '<span class="tag">' + escapeHtml(tag) + "</span>";
        }).join("");
        return '<article class="post-card">' +
          '<div class="post-card-meta"><time>' + escapeHtml(post.date) + "</time></div>" +
          '<h3><a href="' + escapeHtml(post.url) + '">' + escapeHtml(post.title) + "</a></h3>" +
          "<p>" + escapeHtml(post.description) + "</p>" +
          '<div class="tag-row"><span class="tag tag-category">' + escapeHtml(post.category) + '</span><span class="badge language-badge">' + escapeHtml((post.lang || 'vi').toUpperCase()) + '</span>' + tags + '</div>' +
          "</article>";
      }).join("");
      searchCount.textContent = matches.length + (matches.length === 1 ? " result" : " results");
      searchEmpty.hidden = matches.length !== 0;
    }

    fetch("/search.json")
      .then(function (response) { return response.json(); })
      .then(function (data) {
        index = data;
        var initial = new URLSearchParams(window.location.search).get("q");
        if (initial) searchInput.value = initial;
        renderSearch();
      })
      .catch(function () {
        searchCount.textContent = "Search index unavailable";
      });
    searchInput.addEventListener("input", renderSearch);
    document.addEventListener("article-language-change", renderSearch);
  }

  var headings = Array.prototype.slice.call(document.querySelectorAll(".post-content h2[id], .post-content h3[id]"));
  headings.forEach(function (heading) {
    var anchor = document.createElement("a");
    anchor.className = "heading-anchor";
    anchor.href = "#" + heading.id;
    anchor.textContent = "#";
    anchor.setAttribute("aria-label", "Link to " + heading.textContent);
    heading.appendChild(anchor);
  });

  var toc = document.querySelector("#toc");
  if (toc && headings.length) {
    toc.innerHTML = headings.map(function (heading) {
      var label = heading.textContent.replace(/#$/, "").trim();
      return '<a class="level-' + heading.tagName.slice(1) + '" href="#' + heading.id + '">' +
        label.replace(/</g, "&lt;") + "</a>";
    }).join("");

    var tocLinks = {};
    Array.prototype.forEach.call(toc.querySelectorAll("a"), function (link) {
      tocLinks[link.getAttribute("href").slice(1)] = link;
    });
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Object.keys(tocLinks).forEach(function (id) { tocLinks[id].classList.remove("active"); });
          if (tocLinks[entry.target.id]) tocLinks[entry.target.id].classList.add("active");
        });
      }, { rootMargin: "-15% 0px -70% 0px" });
      headings.forEach(function (heading) { observer.observe(heading); });
    }
  } else if (toc) {
    toc.closest(".toc-card").hidden = true;
  }

  document.querySelectorAll(".prose pre").forEach(function (pre) {
    var button = document.createElement("button");
    button.className = "copy-code";
    button.type = "button";
    button.textContent = "Copy";
    button.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = code ? code.innerText : pre.innerText;
      function done() {
        button.textContent = "Copied";
        setTimeout(function () { button.textContent = "Copy"; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        var area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        done();
      }
    });
    pre.appendChild(button);
  });

  document.querySelectorAll(".prose img").forEach(function (image) {
    if (!image.hasAttribute("loading")) image.loading = "lazy";
    if (!image.hasAttribute("decoding")) image.decoding = "async";
  });

  function loadComments() {
    var mount = document.querySelector("#utterances-comments");
    if (!mount) return;
    mount.innerHTML = "";
    var script = document.createElement("script");
    script.src = "https://utteranc.es/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.setAttribute("repo", "phi-nguyendp/phi-nguyendp.github.io");
    script.setAttribute("issue-term", "pathname");
    script.setAttribute("label", "comment");
    script.setAttribute("theme", currentTheme() === "dark" ? "github-dark" : "github-light");
    mount.appendChild(script);
  }
  loadComments();
})();
