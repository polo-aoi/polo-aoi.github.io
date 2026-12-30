"use strict";

const works = [
  {id:'01', width:1644, height:2176, title:'晨雾与礼拜堂', alt:'晨雾里的山谷、礼拜堂', caption:'底图　米白粗纹水彩纸'},
  {id:'02', width:3042, height:1589, title:'戒指与捧花', alt:'戒指与信笺、手捧花、穿鞋之前', caption:'底图　白花与褶皱棉纸'},
  {id:'03', width:2844, height:1760, title:'柏树长廊', alt:'柏树长廊、柏树间的光', caption:'底图　象牙白长纤维宣纸 + 鼠尾草绿绒纸'},
  {id:'04', width:2218, height:1680, title:'并肩漫步', alt:'迎面而来、裙摆掠过草地', caption:'底图　乳白墙面枝叶投影'},
  {id:'05', width:1612, height:2140, title:'回眸与牵手', alt:'回眸相笑、暮色中的牵手', caption:'底图　暖白细砂手工纸'},
  {id:'06', width:2470, height:2046, title:'午后微光', alt:'柠檬与冰块、席间微光', caption:'底图　乳白墙面枝叶投影'},
  {id:'07', width:2688, height:2016, title:'风穿过晨窗', alt:'冷白棉纸上的庄园竖照与雾蓝亚麻纹纸上的晨窗横照左右相对', caption:'底图　冷白棉纸与雾蓝亚麻纹纸'},
  {id:'08', width:2132, height:1620, title:'一场花雨', alt:'推门而出的花雨、散落的花瓣', caption:'底图　自然褶皱棉纸'},
  {id:'09', width:1720, height:2256, title:'头纱与剪影', alt:'隔着一层纱、墙上的吻', caption:'底图　象牙白长纤维宣纸'},
  {id:'10', width:2970, height:1529, title:'窗前的准备', alt:'袖口、窗前的头纱、窗边侧影', caption:'底图　雪白细密压纹布纸'},
  {id:'11', width:2192, height:1656, title:'烛光长席', alt:'俯看长席、杯影和烛光', caption:'底图　香槟金箔细纹纸'},
  {id:'12', width:2280, height:1098, title:'夜归庄园', alt:'夜归庄园、蓝调时刻的吊灯', caption:'底图　米白粗纹水彩纸'},
  {id:'13', width:1440, height:3070, title:'第一支舞', alt:'烛光晚宴、庭院里的第一支舞和飞扬的裙摆，底部留白处有 Your Logo 水印', caption:'纵向拼接　间距 20 px · 底部留白示例 150 px · Logo 水印'},
  {id:'14', width:2254, height:1712, title:'肩头的笑', alt:'旋转相拥、肩头的笑', caption:'底图　暖白细砂手工纸'},
  {id:'15', width:1760, height:2484, title:'烛光下的誓言', alt:'烛光下的誓言、他看见她时', caption:'底图　雪白细密压纹布纸 + 云白薄皱半透明纸'},
  {id:'16', width:2362, height:1148, title:'石拱之下', alt:'石拱之下、她的誓言', caption:'底图　云白薄皱半透明纸'}
];

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const select = (buttons, active) => buttons.forEach(b => b.setAttribute('aria-pressed', b === active));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function menu(open) {
  $('#nav').classList.toggle('open', open);
  $('#toggle').setAttribute('aria-expanded', open);
  $('#toggle').setAttribute('aria-label', open ? '收起导航' : '展开导航');
  $('#toggle use').setAttribute('href', open ? '#close' : '#menu');
}
$('#toggle').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('#toggle')) menu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
function revealFAQ() {
  const selected = document.getElementById(location.hash.slice(1));
  if (selected?.matches('#faq details')) selected.open = true;
}
window.addEventListener('hashchange', revealFAQ);
for (const link of $$('a[href^="#"]')) {
  const target = document.getElementById(link.hash.slice(1));
  if (target?.matches('#faq details')) link.addEventListener('click', () => { target.open = true; });
}
revealFAQ();

// The photo positions and paper orientation follow the approved fourth print.
const paper = $('#paper'), file = $('#file');
const photos = $$('.photo'), swatches = $$('.swatches button');
let active = photos[0], customURL, version = 0;
function usePaper(button, src) {
  if (customURL && customURL !== src) URL.revokeObjectURL(customURL);
  customURL = button === $('#custom') ? src : null;
  paper.classList.toggle('custom', Boolean(customURL));
  paper.style.backgroundImage = 'url("' + src + '")';
  select(swatches, button);
  $('#change').textContent = customURL ? '已使用本地底图' : '底图已换成' + button.getAttribute('aria-label');
}
for (const button of $$('[data-paper]')) {
  const src = 'assets/paper/' + button.dataset.paper + '.webp';
  button.style.backgroundImage = 'url("' + src + '")';
  button.onclick = () => { version++; usePaper(button, src); };
}
$('#custom').onclick = () => file.click();
file.onchange = async () => {
  const pic = file.files[0];
  if (!pic) return;
  file.value = '';
  const request = ++version;
  const url = URL.createObjectURL(pic);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (request === version) usePaper($('#custom'), url);
    else URL.revokeObjectURL(url);
  } catch {
    URL.revokeObjectURL(url);
    if (request === version) alert('没有读到这张图片，请换一张 JPEG、PNG 或 WebP 图片。');
  }
};

const states = new Map();
function position(photo, x, y, angle) {
  const bound = (v, limit) => Math.min(limit, Math.max(-limit, v));
  const state = {x:bound(x, 85), y:bound(y, 78), angle};
  states.set(photo, state);
  photo.style.transform = 'translate(' + state.x + '%, ' + state.y + '%) rotate(' + angle + 'deg)';
}
function choosePhoto(photo) {
  active = photo;
  for (const item of photos) item.classList.toggle('selected', item === active);
}
for (const photo of photos) {
  let grab;
  position(photo, 0, 0, 0);
  photo.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    choosePhoto(photo);
    photo.setPointerCapture(e.pointerId);
    const matrix = new DOMMatrix(getComputedStyle($('.print')).transform);
    grab = {x:e.clientX,y:e.clientY,initial:states.get(photo),angle:-Math.atan2(matrix.b,matrix.a)};
  };
  photo.onpointermove = e => {
    if (!grab || !photo.hasPointerCapture(e.pointerId)) return;
    const a = grab.angle;
    const dx = e.clientX-grab.x, dy = e.clientY-grab.y;
    position(photo, grab.initial.x + (dx*Math.cos(a)-dy*Math.sin(a))*100/photo.offsetWidth,
      grab.initial.y + (dx*Math.sin(a)+dy*Math.cos(a))*100/photo.offsetHeight, grab.initial.angle);
  };
  photo.onlostpointercapture = () => { grab = null; };
  photo.onclick = () => choosePhoto(photo);
  photo.onkeydown = e => {
    const delta = {ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
    if (!delta) return;
    e.preventDefault();
    choosePhoto(photo);
    const p = states.get(photo);
    position(photo,p.x+delta[0],p.y+delta[1],p.angle);
  };
}
$('#turn').onclick = () => {
  const p = states.get(active);
  const angle = p.angle >= 12 ? -12 : p.angle+4;
  choosePhoto(active);
  position(active,p.x,p.y,angle);
  $('#change').textContent = '当前角度 ' + angle + ' 度';
};
$('#reset-demo').onclick = () => {
  photos.forEach(item => { position(item,0,0,0); item.classList.remove('selected'); });
  active = photos[0];
  swatches[0].click();
  $('#change').textContent = '已恢复初始排版和底图';
};
$('.tools').hidden = false;

// Album thumbnails only fetch full images when the visitor opens a group.
const rail = $('.rail'), all = $('.all'), viewer = $('#viewer');
const previous = $('.controls .prev'), next = $('.controls .next');
let current = 0;
for (const work of works) {
  const el = document.createElement('button');
  el.className = 'work';
  el.dataset.work = work.id;
  el.style.setProperty('--ratio',work.width/work.height);
  el.innerHTML = '<span class="frame"><img width="' + work.width + '" height="' + work.height + '" loading="lazy" alt="" src="assets/thumb/' + work.id +
    '.webp"></span><span class="work-title"><i>' + work.id + '</i>' + work.title + '</span>';
  rail.append(el);
}
function syncRail() {
  previous.disabled = rail.scrollLeft <= 2;
  next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth-2;
}
function page(direction) {
  const end = rail.scrollWidth - rail.clientWidth;
  const x = rail.scrollLeft;
  const anchors = Array.from(rail.children, child => Math.min(child.offsetLeft - rail.children[0].offsetLeft,end));
  const target = x + direction * rail.clientWidth;
  let left;
  if (direction > 0) {
    left = anchors.filter(pos => pos > x + 3 && pos <= target).pop()
      ?? anchors.find(pos => pos > x + 3) ?? end;
  } else {
    left = anchors.find(pos => pos < x - 3 && pos >= target)
      ?? anchors.filter(pos => pos < x - 3).pop() ?? 0;
  }
  rail.scrollTo({left, behavior:reduced.matches ? 'instant' : 'smooth'});
}
previous.onclick = () => page(-1);
next.onclick = () => page(1);
rail.addEventListener('scroll',syncRail,{passive:true});
window.addEventListener('resize',syncRail);
all.onclick = () => {
  const open = rail.classList.toggle('expanded');
  previous.hidden = next.hidden = open;
  all.setAttribute('aria-expanded',open);
  all.querySelector('span').textContent = open ? '收起作品' : '查看全部';
  rail.scrollLeft = 0;
  if (!open) $('#works').scrollIntoView({block:'nearest'});
  syncRail();
};
$('.controls').hidden = false;
syncRail();

function displayImage(src, alt) {
  const img = new Image();
  img.alt = alt;
  img.src = src;
  const link = document.createElement('a');
  link.href = src;
  link.title = '打开大图';
  link.setAttribute('aria-label','打开大图，' + alt);
  link.target = '_blank';
  link.rel = 'noopener';
  link.append(img);
  $('.preview').replaceChildren(link);
}
function showWork(index) {
  current = (index+works.length)%works.length;
  const w = works[current];
  viewer.classList.remove('screenshot','settings-view');
  $('#viewer-title').textContent = w.id+'　'+w.title;
  displayImage('assets/album/'+w.id+'.webp',w.alt);
  $('#caption').textContent = w.caption;
  if (!viewer.open) viewer.showModal();
}
for (const el of $$('[data-work]')) {
  el.setAttribute('aria-haspopup','dialog');
  el.onclick = () => showWork(Number(el.dataset.work)-1);
}
$('.stage .prev').onclick = () => showWork(current-1);
$('.stage .next').onclick = () => showWork(current+1);
$('#dismiss').onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
viewer.onkeydown = e => {
  if (viewer.classList.contains('screenshot')) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();showWork(current+(e.key === 'ArrowRight' ? 1 : -1));
  }
};
for (const shot of $$('.shot')) {
  shot.insertAdjacentHTML('beforeend','<span class="zoom-badge" aria-hidden="true"><svg><use href="#zoom"/></svg></span>');
  shot.setAttribute('aria-haspopup','dialog');
  shot.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    viewer.classList.add('screenshot');
    $('#viewer-title').textContent = shot.dataset.title || shot.closest('article, li')?.querySelector('h3')?.textContent || '界面预览';
    viewer.classList.toggle('settings-view', Boolean(shot.closest('#settings')));
    displayImage(shot.href,shot.querySelector('img').alt);
    viewer.showModal();
  };
}
let touchStart;
$('.stage').addEventListener('touchstart', e => {
  touchStart = e.touches.length === 1 ? e.touches[0] : null;
},{passive:true});
$('.stage').addEventListener('touchend',e => {
  if (!touchStart || viewer.classList.contains('screenshot')) return;
  const dx = e.changedTouches[0].clientX - touchStart.clientX;
  const dy = e.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) showWork(current + (dx > 0 ? -1 : 1));
  touchStart = null;
},{passive:true});
// Show every panel until the switcher is ready, including when JavaScript is off.
function enableArrows(buttons) {
  buttons.forEach((button, index) => button.addEventListener('keydown', e => {
    if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const offset = e.key === 'ArrowRight' ? 1 : -1;
    const target = buttons[(index + offset + buttons.length) % buttons.length];
    target.focus();
    target.click();
  }));
}

for (const group of $$('.tabs, .setting-switch')) {
  const buttons = Array.from(group.querySelectorAll('button'));
  const panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const activate = active => {
    select(buttons, active);
    panels.forEach((panel, i) => { panel.hidden = buttons[i] !== active; });
  };
  buttons.forEach(b => b.addEventListener('click', () => activate(b)));
  activate(group.querySelector('[aria-pressed="true"]') || buttons[0]);
  enableArrows(buttons);
  group.hidden = false;
}
enableArrows(swatches.filter(button => button.hasAttribute('data-paper')));
