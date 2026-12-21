const screens={
 dashboard:{description:'Start here to see what is due next and reopen an earlier conversation.',alt:'Pencil Studio dashboard with tasks, recent conversations and upcoming commitments in a sample workspace.'},
 calendar:{description:'Find a meeting, then look for a free half hour on the same day.',alt:'Pencil Studio calendar showing sample meetings, focus sessions and an agenda.'},
 journal:{description:'Read the day’s notes and choose one thing to finish tomorrow.',alt:'Pencil Studio daily journal with sample entries and a daily recap.'},
 context:{description:'Look for the note that explains why a decision was made.',alt:'Pencil Studio connected context with source-linked notes and decisions in a sample workspace.'}
};
const tabs=[...document.querySelectorAll('[data-screen]')];
function select(tab){
 const key=tab.dataset.screen,screen=screens[key];if(!screen)return;
 for(const item of tabs){item.setAttribute('aria-selected',String(item===tab));item.tabIndex=item===tab?0:-1;}
 document.querySelector('#screen-panel').setAttribute('aria-labelledby',tab.id);
 document.querySelector('#screen-description').textContent=screen.description;
 const path=`assets/screenshots/${key}.jpg`,image=document.querySelector('#screen-image');image.src=path;image.alt=screen.alt;
 document.querySelector('#screen-image-link').href=path;
}
for(const [index,tab] of tabs.entries()){
 tab.addEventListener('click',()=>select(tab));
 tab.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  select(tabs[next]);tabs[next].focus();
 });
}

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
}
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});
for (const link of document.querySelectorAll('[data-jump]')) {
  link.addEventListener('click', () => {
    const tab = tabs.find(item => item.dataset.screen === link.dataset.jump);
    select(tab);
    tab.focus({preventScroll:true});
  });
}

const gallery = document.querySelector('#screen-viewer');
const zoom = gallery.querySelector('[data-zoom]');
const viewport = gallery.querySelector('.viewer-image');
function setZoom(on) {
  zoom.setAttribute('aria-pressed', String(on));
  zoom.setAttribute('aria-label', on ? 'Fit to window' : 'Zoom in');
  zoom.textContent = on ? '−' : '＋';
  viewport.classList.toggle('zoomed', on);
  viewport.scrollLeft = viewport.scrollTop = 0;
}
function showScreen(delta = 0) {
  const index = (tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true') + delta + tabs.length) % tabs.length;
  select(tabs[index]);
  const image = document.querySelector('#screen-image');
  gallery.querySelector('img').src = image.src;
  gallery.querySelector('img').alt = image.alt;
  gallery.querySelector('#viewer-label').textContent = tabs[index].textContent;
  setZoom(false);
}
document.querySelector('#screen-image-link').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || !gallery.showModal) return;
  event.preventDefault();
  showScreen();
  gallery.showModal();
});
gallery.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key) || viewport.classList.contains('zoomed')) return;
  event.preventDefault();
  showScreen(event.key === 'ArrowLeft' ? -1 : 1);
});
gallery.addEventListener('click', event => {
  const move = event.target.closest('[data-move]');
  if (event.target === gallery || event.target.closest('[data-close]')) gallery.close();
  else if (move) showScreen(Number(move.dataset.move));
  else if (event.target === zoom || event.target.closest('img')) setZoom(!viewport.classList.contains('zoomed'));
});
let startTouch;
viewport.addEventListener('touchstart', event => {startTouch = event.touches.length === 1 ? event.touches[0] : null}, {passive:true});
viewport.addEventListener('touchend', event => {
  if (!startTouch || viewport.classList.contains('zoomed')) return;
  const end = event.changedTouches[0], dx = end.clientX - startTouch.clientX;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - startTouch.clientY)) showScreen(dx < 0 ? 1 : -1);
  startTouch = null;
}, {passive:true});
// Leave all icons in place on older browsers and when reduced motion is enabled.
;(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.35});
  document.querySelectorAll('.spot').forEach(node => observer.observe(node));
})();
// Replay only on request. Motion preference changes take effect without a reload.
;(() => {
  const scene = document.querySelector('.story-art');
  if (!scene || !window.matchMedia || !scene.getAnimations) return;
  const replay = scene.querySelector('[data-replay]');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function sync() { replay.hidden = preference.matches; }
  sync();
  preference.addEventListener?.('change', sync);
  replay.addEventListener('click', () => {
    if (preference.matches) return;
    for (const animation of scene.getAnimations({subtree:true})) {
      animation.currentTime = 0;
      animation.play();
    }
  });
})();

;document.querySelectorAll('[data-help]').forEach(link=>link.addEventListener('click',()=>{
 window.lazoAnalytics?.trackEvent?.('help_open',{product:'pencil',method:link.dataset.help});
}));

// Individual feature rows also work before the script loads.
const featureButton = document.querySelector('.feature-controls button');
const features = [...document.querySelectorAll('#pencil-features details')];
if (featureButton && features.length) {
  const allOpen = () => features.every(row => row.open);
  const update = () => { featureButton.textContent = allOpen() ? 'Collapse all' : 'Expand all'; };
  featureButton.hidden = false;
  featureButton.addEventListener('click', () => {
    const open = !allOpen();
    for (const row of features) row.open = open;
    update();
  });
  for (const row of features) row.addEventListener('toggle', update);
  update();
}
