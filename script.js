/* The content and repository links work without JavaScript. These interactions enhance it. */
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
function closeMenu() {
  navigation.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}
menuToggle.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
matchMedia('(min-width: 801px)').addEventListener('change', closeMenu);

const cards = [...document.querySelectorAll('.project-card')];
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
    const count = cards.filter(card => !card.hidden).length;
    document.querySelector('#filter-count').textContent = `${count} project${count === 1 ? '' : 's'}`;
  });
});

const directoryItems = [...document.querySelectorAll('[data-directory-item]')];
const directoryCount = document.querySelector('.directory-count');
directoryCount.textContent = `${directoryItems.length} more projects`;
function searchProjects() {
  const query = document.querySelector('#project-search').value.trim().toLocaleLowerCase();
  directoryItems.forEach(item => { item.hidden = !item.textContent.toLocaleLowerCase().includes(query); });
  const count = directoryItems.filter(item => !item.hidden).length;
  document.querySelector('#directory-status').textContent = count ? `${count} project${count === 1 ? '' : 's'}` : 'No matches. Try a different keyword.';
}
document.querySelector('#project-search').addEventListener('input', searchProjects);
searchProjects();

document.querySelectorAll('[data-case]').forEach(button => {
  const dialog = document.querySelector(`#case-${button.dataset.case}`);
  button.addEventListener('click', () => {
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    // Only a backdrop click closes the dialog; its internal padding stays clickable.
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
});

const svgNS = 'http://www.w3.org/2000/svg';
const chartX = value => 260 + value * 56.25;
const ticks = [-4,-2,-1,-.5,-.25,-.125,-.0625,0,.0625,.125,.25,.5,1,2,4];
ticks.forEach(value => {
  const tick = document.createElementNS(svgNS, 'line');
  tick.setAttribute('x1', chartX(value)); tick.setAttribute('x2', chartX(value));
  tick.setAttribute('y1', 80); tick.setAttribute('y2', 91);
  tick.setAttribute('stroke', '#888888'); tick.setAttribute('stroke-width', '1');
  document.querySelector('#quant-ticks').append(tick);
});
function updateQuantization() {
  const weight = Number(document.querySelector('#weight').value);
  const exponent = weight === 0 ? 0 : Math.max(-4, Math.min(2, Math.round(Math.log2(Math.abs(weight)))));
  const quantized = weight === 0 ? 0 : Math.sign(weight) * 2 ** exponent;
  const signed = value => (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value).toFixed(2);
  document.querySelector('#weight-value').textContent = signed(weight);
  document.querySelector('#weight').setAttribute('aria-valuetext', `${weight.toFixed(2)}, quantized to ${quantized}`);
  document.querySelector('#quantized-value').textContent = signed(quantized);
  const expression = document.querySelector('#quant-expression');
  expression.replaceChildren();
  if (weight === 0) expression.textContent = '0';
  else {
    expression.append(weight > 0 ? '+2' : '−2');
    const power = document.createElement('sup'); power.textContent = exponent; expression.append(power);
  }
  document.querySelector('#quant-error').textContent = Math.abs(weight - quantized).toFixed(2);
  document.querySelector('#weight-point').setAttribute('cx', chartX(weight));
  document.querySelector('#quant-point').setAttribute('cx', chartX(quantized));
  document.querySelector('#quant-connector').setAttribute('d', `M${chartX(weight)} 52L${chartX(quantized)} 85`);
  document.querySelector('#quant-chart-title').textContent = `Weight ${weight.toFixed(2)} rounds to ${quantized}, with absolute error ${Math.abs(weight - quantized).toFixed(2)}.`;
}
document.querySelector('#weight').addEventListener('input', updateQuantization);
updateQuantization();

document.querySelector('#copy-email').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try { await navigator.clipboard.writeText('ikteder.akhand@gmail.com'); status.textContent = 'Email copied.'; }
  catch { status.textContent = 'Select the email address above to copy it.'; }
});
document.querySelector('#year').textContent = new Date().getFullYear();

if ('IntersectionObserver' in window) {
  const sections = [...document.querySelectorAll('main > section[id]')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navigation.querySelectorAll('a').forEach(link => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, {rootMargin: '-15% 0px -60% 0px'});
  sections.forEach(section => observer.observe(section));
}

function revealAnchor() {
  if(location.hash === '#publications') {
    const papers = document.querySelector('#publications');
    papers.open = true;
  }
}
addEventListener('hashchange',revealAnchor);revealAnchor();

// Load the visible network as it approaches the viewport.
const interactiveStudy = document.querySelector('#network-study');
let sceneLoadStarted = false;
function loadNetworkStudy() {
  if (sceneLoadStarted) return;
  sceneLoadStarted = true;
  import('/assets/scene.bundle.js?v=20261130-network').catch(() => {
    document.querySelectorAll('[data-scene]').forEach(button => { button.disabled = true; });
    document.querySelector('#motion-toggle').hidden = true;
    document.querySelector('.scene-hint').textContent = 'Static illustration';
  });
}
if ('IntersectionObserver' in window) {
  const networkLoader = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    loadNetworkStudy();
    networkLoader.disconnect();
  }, {rootMargin: '120px'});
  networkLoader.observe(interactiveStudy);
} else {
  loadNetworkStudy();
}
