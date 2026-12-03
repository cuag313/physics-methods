/* 全站通用 */
(function () {
  /* 旧版「查看解析」折叠（练习页可能仍有） */
  function toggle(btn) {
    var id = btn.getAttribute('data-target');
    var box = document.getElementById(id);
    if (!box) return;
    var open = box.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.textContent = (open ? '收起解析' : '查看解析');
    if (window.renderMathInElement) {
      try { window.renderMathInElement(box, window.__katexAutoRenderOpts); } catch (e) {}
    }
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.toggle-solution') : null;
    if (btn) toggle(btn);
  });

  /* 静态例题卡：无 GeoGebra 时的三标签切换（解析 / 解题演示 / 看讲解） */
  function setStaticMode(card, mode) {
    var sol = card.querySelector('.ggb-solution');
    if (sol) sol.classList.toggle('visible', mode === 'explore');
    var empties = card.querySelectorAll('.ggb-empty');
    Array.prototype.forEach.call(empties, function (el) {
      el.classList.toggle('visible', el.getAttribute('data-for') === mode);
    });
  }

  function bindStaticCard(card) {
    if (card.getAttribute('data-static-bound') === '1') return;
    card.setAttribute('data-static-bound', '1');
    var tabs = card.querySelectorAll('.ggb-tabs button');
    Array.prototype.forEach.call(tabs, function (btn, i) {
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(tabs, function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        setStaticMode(card, i === 0 ? 'explore' : (i === 1 ? 'steps' : 'narrate'));
      });
    });
    setStaticMode(card, 'explore');
  }

  function initStaticCards() {
    var cards = document.querySelectorAll('.ggb-card.static-card');
    Array.prototype.forEach.call(cards, bindStaticCard);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStaticCards);
  } else {
    initStaticCards();
  }
})();
