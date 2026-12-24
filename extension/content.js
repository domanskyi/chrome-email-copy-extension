// Adds a copy button after every email address in the Google account menu.
// Emails are found by their text, because Google's class names change often.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BUTTON = 'data-email-copy';

const ICON_COPY = 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11z';
const ICON_DONE = 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z';

function createButton(email) {
  const button = document.createElement('span');
  button.setAttribute(BUTTON, email);
  button.setAttribute('role', 'button');
  button.tabIndex = 0;
  button.title = 'Copy email';
  button.setAttribute('aria-label', `Copy ${email}`);
  button.style.cssText =
    'display:inline-flex;vertical-align:middle;margin-left:6px;padding:2px;' +
    'cursor:pointer;border-radius:4px;position:relative;z-index:1';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', ICON_COPY);
  svg.append(path);
  button.append(svg);
  return button;
}

function copy(button) {
  const email = button.getAttribute(BUTTON);
  // navigator.clipboard is blocked inside Google's iframe, so set the data
  // from a copy event instead. It needs no extension permission.
  const onCopy = (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    event.clipboardData.setData('text/plain', email);
    const path = button.querySelector('path');
    path.setAttribute('d', ICON_DONE);
    setTimeout(() => path.setAttribute('d', ICON_COPY), 1200);
  };
  window.addEventListener('copy', onCopy, { capture: true, once: true });
  document.execCommand('copy');
  window.removeEventListener('copy', onCopy, { capture: true });
}

// The button sits inside a clickable account row. Handle events on window in
// the capture phase so that the click doesn't also switch accounts.
for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'keydown']) {
  window.addEventListener(type, (event) => {
    const button = event.target.closest?.(`[${BUTTON}]`);
    if (!button) return;
    if (type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (type === 'click' || type === 'keydown') copy(button);
  }, true);
}

// The block that would cut the button off together with a long email.
function clippingBox(element) {
  while (getComputedStyle(element).display === 'inline') element = element.parentElement;
  return getComputedStyle(element).overflowX === 'visible' ? null : element;
}

function addButtons() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const found = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const email = node.textContent.trim();
    if (!EMAIL.test(email)) continue;
    if (node.parentElement.closest('script, style, noscript')) continue;
    if (node.nextSibling?.nodeType === 1 && node.nextSibling.hasAttribute(BUTTON)) continue;
    found.push([node, email]);
  }
  for (const [node, email] of found) {
    const box = clippingBox(node.parentElement);
    if (!box) {
      node.after(createButton(email));
    } else if (!box.querySelector(`:scope > [${BUTTON}]`)) {
      // Reserve room on the right, so the ellipsis shortens the email instead.
      box.style.position = 'relative';
      box.style.paddingRight = '24px';
      const button = createButton(email);
      Object.assign(button.style, { position: 'absolute', right: '0', top: '50%', transform: 'translateY(-50%)', margin: '0' });
      box.append(button);
    }
  }
}

addButtons();
new MutationObserver(addButtons).observe(document.body, { childList: true, subtree: true, characterData: true });
