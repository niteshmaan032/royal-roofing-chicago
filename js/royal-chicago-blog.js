/* ==========================================================================
   Royal Roofing Chicago: blog.html topic filter + numbered pager
   Loads after js/royal-chicago.js.
   - "All Guides": the newest post sits in the featured block on page 1 and
     the list holds the others. A topic hides the featured block and lists
     every matching post, the newest one included.
   - Twelve posts a page (data-per-page on the grid). The square-box pager
     shows only when a view has more than one page; never "Show N more".
   - The topic and page live in the URL (?topic=flat&page=2, replaceState), so
     Back from a live post returns to the same view.
   - The question card closes the last page.
   - Without JS every post shows and the pager stays hidden.
   ========================================================================== */
(function () {
  'use strict';
  var grid = document.querySelector('[data-bl-grid]');
  if (!grid) return;

  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var PER_PAGE = parseInt(grid.getAttribute('data-per-page'), 10) || 12;
  var chips = $$('.rc-bl-chip[data-filter]');
  var cards = $$('.rc-post[data-topic]', grid);
  var ask = grid.querySelector('[data-bl-ask]');
  var featured = document.querySelector('[data-bl-featured]');
  var count = document.querySelector('[data-bl-count]');
  var pager = document.querySelector('[data-bl-pager]');
  var list = document.getElementById('articles');
  var heading = document.getElementById('rc-bl-list-title');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ARROW = '<svg aria-hidden="true"><use href="#rc-i-arrow"/></svg>';
  var topics = chips.map(function (c) { return c.getAttribute('data-filter'); });

  var params = new URLSearchParams(window.location.search);
  var topic = topics.indexOf(params.get('topic')) > -1 ? params.get('topic') : 'all';
  var page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  /* Counts on the chips and topic tiles come from the cards, so they stay right as posts are added. */
  function countFor(t) { return cards.filter(function (c) { return t === 'all' || c.getAttribute('data-topic') === t; }).length; }
  chips.forEach(function (chip) {
    var n = chip.querySelector('.rc-bl-chip__n');
    if (n) n.textContent = countFor(chip.getAttribute('data-filter'));
  });
  $$('[data-topic-count]').forEach(function (el) {
    var n = countFor(el.getAttribute('data-topic-count'));
    el.textContent = n + (n === 1 ? ' guide' : ' guides');
  });

  function isPost(card) {
    if (card.hasAttribute('data-featured')) return topic !== 'all' && card.getAttribute('data-topic') === topic;
    return topic === 'all' || card.getAttribute('data-topic') === topic;
  }

  /* Page numbers to show: all of them up to 5 pages, otherwise
     1 … (current - 1) current (current + 1) … last. */
  function pageItems(pages) {
    var items = [];
    var i;
    if (pages <= 5) { for (i = 1; i <= pages; i++) items.push(i); return items; }
    var keep = [1, page - 1, page, page + 1, pages]
      .filter(function (n, idx, arr) { return n >= 1 && n <= pages && arr.indexOf(n) === idx; })
      .sort(function (a, b) { return a - b; });
    keep.forEach(function (n, idx) {
      if (idx && n - keep[idx - 1] > 1) items.push('gap');
      items.push(n);
    });
    return items;
  }

  function renderPager(pages) {
    if (!pager) return;
    if (pages < 2) { pager.hidden = true; pager.innerHTML = ''; return; }
    pager.hidden = false;
    var html = '<button class="rc-bl-pager__btn rc-bl-pager__step rc-bl-pager__step--prev" type="button" data-page="prev" aria-label="Previous page"' + (page === 1 ? ' disabled' : '') + '>' + ARROW + '<span class="rc-bl-pager__word">Prev</span></button>';
    html += '<ol class="rc-bl-pager__list">';
    pageItems(pages).forEach(function (n) {
      if (n === 'gap') { html += '<li class="rc-bl-pager__gap" aria-hidden="true">&hellip;</li>'; return; }
      html += '<li><button class="rc-bl-pager__btn" type="button" data-page="' + n + '" aria-label="Page ' + n + '"' + (n === page ? ' aria-current="page"' : '') + '>' + n + '</button></li>';
    });
    html += '</ol>';
    html += '<button class="rc-bl-pager__btn rc-bl-pager__step" type="button" data-page="next" aria-label="Next page"' + (page === pages ? ' disabled' : '') + '><span class="rc-bl-pager__word">Next</span>' + ARROW + '</button>';
    html += '<p class="rc-sr" aria-live="polite">Page ' + page + ' of ' + pages + '</p>';
    pager.innerHTML = html;
  }

  function saveState() {
    if (!window.history || !history.replaceState) return;
    var q = new URLSearchParams(window.location.search);
    if (topic === 'all') q.delete('topic'); else q.set('topic', topic);
    if (page === 1) q.delete('page'); else q.set('page', String(page));
    var s = q.toString();
    history.replaceState(history.state, '', window.location.pathname + (s ? '?' + s : '') + window.location.hash);
  }

  function render() {
    var all = topic === 'all';
    var posts = cards.filter(isPost);
    var pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
    if (page > pages) page = pages;
    var onPage = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    cards.forEach(function (card) { card.hidden = onPage.indexOf(card) === -1; });
    if (ask) ask.hidden = page !== pages;
    if (featured) featured.hidden = !(all && page === 1);
    chips.forEach(function (chip) { chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === topic)); });

    var total = posts.length + (all && featured ? 1 : 0);
    if (count) count.textContent = 'Showing ' + total + (total === 1 ? ' guide' : ' guides');
    renderPager(pages);
    saveState();
  }

  function toListTop() {
    if (!list) return;
    list.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  function setTopic(value) {
    topic = value;
    page = 1;
    render();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { setTopic(chip.getAttribute('data-filter')); });
  });

  // Topic tiles lower on the page: filter, then jump up to the list.
  $$('[data-topic-link]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      setTopic(link.getAttribute('data-topic-link'));
      toListTop();
    });
  });

  if (pager) {
    pager.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-page]');
      if (!btn || btn.disabled || btn.getAttribute('aria-current') === 'page') return;
      var v = btn.getAttribute('data-page');
      page = v === 'prev' ? page - 1 : v === 'next' ? page + 1 : parseInt(v, 10);
      render();
      toListTop();
    });
  }

  render();
}());
