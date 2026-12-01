// Sign-up form. Posts straight to Kit, so the site has no backend.
// Without JavaScript the form still works as a plain POST to Kit.
// The email address is only ever sent in the POST body, never in a URL.
(function () {
  "use strict";
  var form = document.getElementById("signup");
  if (!form) return;

  var status = form.querySelector(".status");
  var email = form.querySelector('input[name="email_address"]');
  var button = form.querySelector('button[type="submit"]');

  function say(text, kind) {
    status.textContent = text;
    status.className = "status" + (kind ? " " + kind : "");
  }

  if (form.getAttribute("data-live") !== "true") {
    button.disabled = true;
    say("Sign-ups open soon.");
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    return;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      say("Please enter a valid email address.", "err");
      email.focus();
      return;
    }
    button.disabled = true;
    say("Signing you up…");
    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (body) {
          if (!r.ok || (body && body.status && body.status !== "success")) throw new Error("rejected");
        });
      })
      .then(function () {
        form.classList.add("done");
        say("Almost done: check your inbox and click the link to confirm your email.", "ok-msg");
      })
      .catch(function () {
        button.disabled = false;
        say("That didn't go through. Please try again in a moment.", "err");
      });
  });
})();
