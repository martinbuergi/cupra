/* CUPRA canon chrome — navigation drawer (cmp-global-navigation) state machine, mirrored from the live header:
   hamburger click/Enter opens the drawer (scroll lock, focus stays on the trigger), Escape / the trigger close it
   and return focus; a level-1 name drills into its second level, the back control returns. */
(() => {
  const chrome = document.querySelector('.site-chrome');
  if (!chrome) return;
  const trigger = chrome.querySelector('.burger');
  const nav = chrome.querySelector('.gnav');
  if (!trigger || !nav) return;
  const levels = nav.querySelectorAll('.gnav__items');
  const secondary = nav.querySelector('.gnav__secondary-menu');
  const show = (i) => levels.forEach((l, k) => l.classList.toggle('mod__active', k === i || (i > 0 && k === 0 && window.innerWidth >= 1024)));
  const open = () => { chrome.classList.add('is-open'); document.body.classList.add('is-scroll-locked'); show(0); };
  const close = () => {
    chrome.classList.remove('is-open'); document.body.classList.remove('is-scroll-locked');
    nav.querySelectorAll('.gnav__item.mod__active').forEach((n) => n.classList.remove('mod__active'));
    trigger.focus();
  };
  trigger.addEventListener('click', () => (chrome.classList.contains('is-open') ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && chrome.classList.contains('is-open')) close(); });
  nav.querySelectorAll('.gnav__item').forEach((item) => {
    const name = item.querySelector('.gnav__name');
    const content = item.querySelector('.gnav__content');
    if (!name || !content || !secondary) return;
    const drill = () => {
      nav.querySelectorAll('.gnav__item.mod__active').forEach((n) => n.classList.remove('mod__active'));
      item.classList.add('mod__active');
      secondary.innerHTML = content.innerHTML;
      show(1);
    };
    name.addEventListener('click', drill);
  });
  nav.querySelectorAll('.gnav__back-cta').forEach((b) => b.addEventListener('click', () => show(0)));
  nav.addEventListener('click', (e) => {
    const sub = e.target.closest('.gnav__sub-name');
    if (sub && sub.parentElement) sub.parentElement.classList.toggle('is-open');
  });
})();
