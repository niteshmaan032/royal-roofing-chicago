/* ==========================================================================
   Royal Roofing Chicago: projects.html only (loads after js/royal-chicago.js)
     1. Filter chips   [data-pj-filter] buttons with aria-pressed. A card can sit
                       in more than one group (data-cat="flat repair commercial").
                       Each chip shows how many cards it holds.
     2. Pager          9 cards a page with 3 columns, 8 with 2, 6 with 1, and
                       numbered square boxes ([data-pj-pager]). A filter goes back
                       to page 1. The polite live region [data-pj-status] says
                       what shows.
   Without JS every card shows and the chips do nothing.
   ========================================================================== */
(function () {
  'use strict';

  var grid = document.querySelector('[data-pj-grid]');
  if (!grid) return;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var items = $$('.rc-pj-item', grid);
  var chips = $$('[data-pj-filter]');
  var filterRow = document.querySelector('.rc-pj-filter');
  var status = document.querySelector('[data-pj-status]');
  var pager = document.querySelector('[data-pj-pager]');
  var ARROW = '<svg aria-hidden="true"><use href="#rc-i-arrow"/></svg>';
  var THREE = window.matchMedia('(min-width: 64rem)');
  var TWO = window.matchMedia('(min-width: 37.5rem)');
  var onChange = function (mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else mq.addListener(fn); };
  var group = 'all', label = 'all', page = 1;

  function perPage() { return THREE.matches ? 9 : TWO.matches ? 8 : 6; }
  function inGroup(item, g) {
    return g === 'all' || (' ' + (item.getAttribute('data-cat') || '') + ' ').indexOf(' ' + g + ' ') > -1;
  }
  function shown() { return items.filter(function (item) { return inGroup(item, group); }); }


  /* 1. Filter chips ---------------------------------------------------------- */
  chips.forEach(function (chip) {
    var g = chip.getAttribute('data-pj-filter');
    var n = chip.querySelector('[data-pj-count]');
    if (n) {
      n.textContent = items.filter(function (item) { return inGroup(item, g); }).length;
      n.setAttribute('aria-hidden', 'true');
    }
    chip.addEventListener('click', function () {
      group = g;
      label = chip.textContent.replace(/\d+\s*$/, '').trim().toLowerCase();
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      page = 1;
      render(false);
    });
  });


  /* 2. Pager ------------------------------------------------------------------ */
  function render(scroll) {
    var list = shown();
    var size = perPage();
    var pages = Math.max(1, Math.ceil(list.length / size));
    page = Math.min(Math.max(1, page), pages);
    var from = (page - 1) * size;
    items.forEach(function (item) { item.hidden = true; });
    list.slice(from, from + size).forEach(function (item) { item.hidden = false; });
    renderPager(pages);
    if (status) {
      status.textContent = 'Showing ' + (group === 'all' ? 'all project types' : label) + ': ' +
        Math.min(list.length - from, size) + ' of ' + list.length + ', page ' + page + ' of ' + pages + '.';
    }
    if (scroll) {
      var anchor = filterRow || grid;
      var top = anchor.getBoundingClientRect().top;
      if (top < 0) window.scrollTo(0, window.pageYOffset + top - 130);
    }
  }

  function renderPager(pages) {
    if (!pager) return;
    pager.hidden = pages < 2;
    if (pages < 2) { pager.innerHTML = ''; return; }
    var html = '<button class="rc-pj-pager__btn rc-pj-pager__step rc-pj-pager__step--prev" type="button" data-page="prev" aria-label="Previous page"' + (page === 1 ? ' disabled' : '') + '>' + ARROW + '<span class="rc-pj-pager__word">Prev</span></button><ol class="rc-pj-pager__list">';
    for (var n = 1; n <= pages; n++) {
      html += '<li><button class="rc-pj-pager__btn" type="button" data-page="' + n + '" aria-label="Page ' + n + '"' + (n === page ? ' aria-current="page"' : '') + '>' + n + '</button></li>';
    }
    html += '</ol><button class="rc-pj-pager__btn rc-pj-pager__step" type="button" data-page="next" aria-label="Next page"' + (page === pages ? ' disabled' : '') + '><span class="rc-pj-pager__word">Next</span>' + ARROW + '</button>';
    pager.innerHTML = html;
  }

  if (pager) {
    pager.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-page]');
      if (!btn || btn.disabled) return;
      var to = btn.getAttribute('data-page');
      page = to === 'prev' ? page - 1 : to === 'next' ? page + 1 : +to;
      render(true);
      var current = pager.querySelector('[aria-current="page"]');
      if (current) current.focus({ preventScroll: true });
    });
  }

  // A different column count means a different page size: start again at page 1.
  function reflow() { page = 1; render(false); }
  onChange(THREE, reflow);
  onChange(TWO, reflow);
  render(false);
}());
