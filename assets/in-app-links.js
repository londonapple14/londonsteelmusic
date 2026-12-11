/* Instagram's iOS in-app browser is a WKWebView. Assigning
   window.location to a custom scheme such as spotify: makes that
   webview show "open.spotify.com — There was a problem loading this
   website" and tears the page down before any https fallback can run.
   Keep every outbound link on https. nd=1 tells Spotify's own page not
   to bounce into the app either, which is the same failure. */
(function () {
  var ua = navigator.userAgent || "";
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|FB4A|TikTok|BytedanceWebview|musical_ly/i.test(ua);

  function stayOnWeb(href) {
    try {
      var url = new URL(href, window.location.href);
      if (url.protocol !== "https:" && url.protocol !== "http:") return null;
      if (/(^|\.)open\.spotify\.com$/i.test(url.hostname) && !url.searchParams.has("nd")) {
        url.searchParams.set("nd", "1");
      }
      return url.toString();
    } catch (e) {
      return null;
    }
  }

  document.querySelectorAll("a[href]").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    var scheme = a.getAttribute("data-app-link") || "";
    if (/^(spotify|intent|itms|itms-apps|music):/i.test(href) || /^(spotify|intent|itms|itms-apps|music):/i.test(scheme)) {
      var web = stayOnWeb(href) || stayOnWeb(scheme);
      if (web) a.setAttribute("href", web);
      a.removeAttribute("data-app-link");
    } else if (inApp && /open\.spotify\.com/i.test(href)) {
      var safe = stayOnWeb(href);
      if (safe) a.setAttribute("href", safe);
    }
    if (inApp && /open\.spotify\.com/i.test(a.getAttribute("href") || "")) {
      if (!a.getAttribute("target")) a.setAttribute("target", "_blank");
      var rel = (a.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
      if (rel.indexOf("noopener") === -1) rel.push("noopener");
      a.setAttribute("rel", rel.join(" "));
    }
  });
})();
