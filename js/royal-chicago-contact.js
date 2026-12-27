/* ==========================================================================
   Royal Roofing Chicago: Contact Us page only
   The Email field ([data-rc-optional-email]) is optional, so the shared form
   check in royal-chicago.js (required fields only) skips it. This checks it
   when something was typed: a bad address stops the submit and shows the
   same error line as the other fields. An empty field is fine.
   Runs in the capture phase, before the shared submit handler.
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function show(field, msg) {
    var wrap = field.closest('.rc-field');
    var err = wrap ? wrap.querySelector('.rc-field__error') : null;
    if (!err) return;
    if (!err.id) err.id = field.id + '-error';
    if (msg) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', err.id);
      err.textContent = msg;
      err.hidden = false;
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      err.textContent = '';
      err.hidden = true;
    }
  }
  function problem(field) {
    var v = field.value.trim();
    return v && !EMAIL.test(v) ? 'Please enter a valid email address, or leave it empty.' : '';
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-rc-optional-email]'), function (field) {
    field.addEventListener('blur', function () { show(field, problem(field)); });
    field.addEventListener('input', function () {
      if (field.getAttribute('aria-invalid') === 'true') show(field, problem(field));
    });
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    var field = form && form.querySelector ? form.querySelector('[data-rc-optional-email]') : null;
    if (!field) return;
    var msg = problem(field);
    show(field, msg);
    if (!msg) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    field.focus();
  }, true);
}());
