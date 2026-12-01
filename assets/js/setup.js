// Setup checklist. Progress is saved only in this browser. If storage is
// blocked (private mode, blocked site data), it still works for this visit.
(function () {
  "use strict";
  var KEY = "lr-setup-v1";
  var list = document.getElementById("checklist");
  if (!list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll("li[data-step]"));
  var text = document.getElementById("progress-text");
  var bar = document.getElementById("progress-bar");
  var note = document.getElementById("progress-note");

  var store = null;
  try {
    var probe = "__lr_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    store = window.localStorage;
  } catch (e) { store = null; }

  var done = {};
  if (store) {
    try { done = JSON.parse(store.getItem(KEY) || "{}") || {}; } catch (e) { done = {}; }
  } else if (note) {
    note.textContent = "Your browser isn't saving site data, so progress lasts only while this page is open.";
  }

  function render() {
    var n = 0;
    items.forEach(function (li) {
      var box = li.querySelector('input[type="checkbox"]');
      var on = !!done[li.getAttribute("data-step")];
      box.checked = on;
      li.classList.toggle("done", on);
      if (on) n++;
    });
    text.textContent = n + " of " + items.length + " done";
    bar.style.width = Math.round((n / items.length) * 100) + "%";
  }

  items.forEach(function (li) {
    var box = li.querySelector('input[type="checkbox"]');
    box.addEventListener("change", function () {
      done[li.getAttribute("data-step")] = box.checked;
      if (store) {
        try { store.setItem(KEY, JSON.stringify(done)); } catch (e) { /* full or blocked: keep in memory */ }
      }
      render();
    });
  });

  // Clicking a download link ticks the download step.
  Array.prototype.forEach.call(document.querySelectorAll("[data-download]"), function (a) {
    a.addEventListener("click", function () {
      var box = document.getElementById("s-download");
      if (box && !box.checked) { box.checked = true; box.dispatchEvent(new Event("change")); }
    });
  });

  render();
})();
