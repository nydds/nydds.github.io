/* SMB Tools Hub — central affiliate link map.
 * Every tool CTA on the hub carries data-aff-program="<name>".
 * This map is the SINGLE place where destination URLs live: when an
 * Impact / PartnerStack / Awin affiliate link is issued for a program,
 * replace its `url` here and every CTA on every page updates at once.
 * Until then, URLs point at the official site / free-trial page so a
 * reviewer clicking a CTA never hits a 404.
 * Verified 2026-11-26, additions for Stripe / Square / Bonsai verified 2026-11-29.
 * No link is fabricated; all are official pages.
 *
 * rel="sponsored" is set only for programs with a LIVE affiliate agreement
 * (see APPROVED below). A pending or declined application is not an affiliate
 * link, so those CTAs get rel="noopener" and point at the vendor's own page.
 * Only programs with a verified affiliate program (or a verified
 * official site) are listed. Podium / Birdeye / AudioEye are NOT
 * listed: no commission was verifiable from a 1st-party source.
 */
(function () {
  var AFF_LINKS = {
    "freshbooks":  { "url": "https://www.freshbooks.com/",                    "label": "FreshBooks — official site" },
    "hubspot":     { "url": "https://www.hubspot.com/",                       "label": "HubSpot — official site" },
    "semrush":     { "url": "https://www.semrush.com/",                       "label": "Semrush — official site" },
    "calendly":    { "url": "https://calendly.com/",                         "label": "Calendly — official site" },
    "canva":       { "url": "https://www.canva.com/",                         "label": "Canva — official site" },
    "quickbooks":  { "url": "https://quickbooks.intuit.com/",                 "label": "QuickBooks — official site" },
    "wave":        { "url": "https://www.waveapps.com/",                      "label": "Wave — official site" },
    "gusto":       { "url": "https://gusto.com/",                             "label": "Gusto — official site" },
    "onpay":       { "url": "https://onpay.com/",                              "label": "OnPay — official site" },
    "honeybook":   { "url": "https://www.honeybook.com/",                     "label": "HoneyBook — official site" },
    "stripe":      { "url": "https://stripe.com/",                            "label": "Stripe — official site" },
    "square":      { "url": "https://squareup.com/",                          "label": "Square — official site" },
    /* Bonsai: affiliate application submitted, not approved yet (2026-11-29).
     * Keeps the plain official URL until FirstPromoter issues a tracking link. */
    "bonsai":      { "url": "https://www.hellobonsai.com/",                   "label": "Bonsai — official site (affiliate application pending)" },
    "nicejob":     { "url": "https://nicejob.com/",                           "label": "NiceJob — official site" },
    "accessibe":   { "url": "https://accessibe.com/",                         "label": "accessiBe — official site" },
    "userway":     { "url": "https://userway.org/",                           "label": "UserWay — official site" },
    "keepertax":   { "url": "https://keepertax.go2cloud.org/aff_c?offer_id=25&aff_id=2202",                     "label": "Keeper Tax — official site" },
    "flyfin":      { "url": "https://flyfin.tax/",                            "label": "FlyFin — official site" },
    /* Newsletter: no affiliate link yet as of 2026-11-30.
     * Kit runs through PartnerStack, whose network profile was not approved
     * (mail 2026-11-27: no new marketplace programs), so Kit has no link and
     * nothing is pending. beehiiv's application sits with Dub. */
    "kit":         { "url": "https://kit.com/",                               "label": "Kit — official site (no affiliate link: PartnerStack network profile not approved)" },
    "beehiiv":     { "url": "https://www.beehiiv.com/",                       "label": "beehiiv — official site (partner application pending at Dub)" },
    /* Workspace: Notion's affiliate program is closed to new applicants (2026-11-30).
     * ClickUp pays per free-workspace referral but runs through PartnerStack,
     * which is not open to us (mail 2026-11-27). */
    "notion":      { "url": "https://www.notion.com/",                        "label": "Notion — official site (affiliate program closed to new applicants)" },
    "clickup":     { "url": "https://clickup.com/",                           "label": "ClickUp — official site (no affiliate link: PartnerStack network profile not approved)" }
  };

  /* Programs with a live affiliate agreement — the only links that are
   * genuinely paid. Keeper Tax was activated 2026-11-26 (TUNE/HasOffers).
   * Add a program here once its tracking link is issued and working. */
  var APPROVED = {
    "keepertax": true
  };

  function relFor(program) {
    return APPROVED[program] ? "sponsored noopener" : "noopener";
  }

  function applyLinks() {
    var links = document.querySelectorAll("a[data-aff-program]");
    for (var i = 0; i < links.length; i++) {
      var program = links[i].getAttribute("data-aff-program");
      var entry = Object.prototype.hasOwnProperty.call(AFF_LINKS, program) ? AFF_LINKS[program] : null;
      if (entry && entry.url) {
        if (entry.label && (!links[i].textContent.trim() || (!links[i].hasAttribute("aria-label") && links[i].classList.contains("cta")))) {
          links[i].setAttribute("aria-label", entry.label);
        }
        /* Deep-link guard: only an APPROVED (paid) program replaces the
         * static href with its tracking URL. For pending/no-program CTAs,
         * keep a same-host static href whose path is strictly deeper
         * (segment count) than the map entry, e.g. /pricing vs /,
         * instead of downgrading it to the homepage. Same-depth,
         * shallower, cross-host and relative hrefs follow the map. */
        var curHref = links[i].getAttribute("href") || "";
        var hostOf = function (u) {
          var m = /^(?:https?:)?\/\/([^/?#]+)/i.exec(u);
          return m ? m[1].toLowerCase() : "";
        };
        var depthOf = function (u) {
          var p = u.replace(/[?#].*$/, "")
                   .replace(/^(?:https?:)?\/\/[^/]+/i, "");
          return p.split("/").filter(Boolean).length;
        };
        var safeDeep = !/[\\\s\u0000-\u001f\u007f]/.test(curHref) && !/^http:\/\//i.test(curHref) &&
          !/(^|\/)(\.|%2e){1,2}(\/|$)/i.test(curHref.replace(/[?#].*$/, ""));
        var keepDeep = !APPROVED[program] && safeDeep && hostOf(curHref) &&
          hostOf(curHref) === hostOf(entry.url) &&
          depthOf(curHref) > depthOf(entry.url);
        if (!keepDeep) {
          links[i].setAttribute("href", entry.url);
        }
        links[i].setAttribute("rel", relFor(program));
        links[i].setAttribute("target", "_blank");
      } else {
        links[i].setAttribute("data-aff-missing", "1");
        links[i].setAttribute("rel", "noopener");
        if (/^https?:\/\//i.test(links[i].getAttribute("href") || "")) {
          links[i].setAttribute("target", "_blank");
        } else {
          links[i].removeAttribute("target");
        }
      }
    }
  }

  function init() {
    applyLinks();
    var results = document.querySelectorAll(".result:not([aria-live])");
    for (var i = 0; i < results.length; i++) results[i].setAttribute("aria-live", "polite");
    var inputs = document.querySelectorAll('input[type="number"]:not([inputmode])');
    for (var j = 0; j < inputs.length; j++) inputs[j].setAttribute("inputmode", "decimal");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* Exposed for debugging, for the future affiliate-link swap, and so the
   * evidence drawer on tool-matrix.html applies the same rel rule. */
  window.SMB_AFF_LINKS = AFF_LINKS;
  window.SMB_AFF_APPROVED = APPROVED;
})();
