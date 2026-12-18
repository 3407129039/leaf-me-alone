/* Double-click to fill the screen, and double-click again to come back.
   Left alone on purpose:
     - the sculpting stage (#stage, which holds #ov) keeps its own double-click, "Double-click to fire"
     - buttons, links and fields, so a double-click on a control is still just two clicks
     - the leaf, root and fruit spaces, which sit in iframes, so their double-clicks never arrive here
   Nothing else about the page changes. Esc leaves full screen as usual. */
(function () {
  var KEEP = '#stage, button, a, input, select, textarea, label, [contenteditable]';
  var el = document.documentElement;

  function full() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }
  function toggle() {
    try {
      var p;
      if (full()) {
        p = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      }
      if (p && p.catch) p.catch(function () {});   // refused, e.g. without a gesture
    } catch (e) {}
  }

  addEventListener('dblclick', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest(KEEP)) return;
    toggle();
  });
})();
