import { deviceUrl } from './address.js';

const $ = selector => document.querySelector(selector);
const tabs = $('#tabs'), dialog = $('dialog'), form = $('form');
const name = $('#name'), ip = $('#ip');
const touched = new Set();

function validate() {
  const values = [name.value.trim(), deviceUrl(ip.value)];
  [name, ip].forEach((field, i) => {
    const invalid = touched.has(field) && !values[i];
    field.setAttribute('aria-invalid', String(invalid));
    $(`#${field.id}-error`).hidden = !invalid;
  });
  $('#save').disabled = !values.every(Boolean);
}

for (const button of document.querySelectorAll('.open')) button.onclick = () => {
  form.reset(); touched.clear(); validate(); dialog.showModal();
};
for (const field of [name, ip]) {
  field.oninput = validate;
  field.onblur = () => { touched.add(field); validate(); };
}
$('#cancel').onclick = () => dialog.close();

function focusTab(tab) {
  for (const other of tabs.children) other.tabIndex = other === tab ? 0 : -1;
  tab.focus();
  tab.scrollIntoView({block:'nearest', inline:'nearest'});
}

function select(tab) {
  focusTab(tab);
  if (tab.getAttribute('aria-selected') === 'true') return;
  for (const other of tabs.children) other.setAttribute('aria-selected', String(other === tab));
  $('#empty').hidden = true;
  $('#panel').hidden = false;
  $('#panel').setAttribute('aria-labelledby', tab.id);
  $('#direct').href = tab.dataset.url;
  const label = tab.textContent;
  $('#status').textContent = `Opening ${label}…`;
  const frame = document.createElement('iframe');
  frame.title = `${label} remote console`;
  frame.allowFullscreen = true;
  frame.onload = () => { if (frame.isConnected) $('#status').textContent = label; };
  frame.src = tab.dataset.url;
  $('#video').replaceChildren(frame);
}

tabs.onkeydown = event => {
  const items = [...tabs.children], index = items.indexOf(event.target);
  const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:items.length-1}[event.key];
  if (next === undefined || index < 0) return;
  event.preventDefault(); focusTab(items[(next + items.length) % items.length]);
};

form.onsubmit = event => {
  event.preventDefault();
  const url = deviceUrl(ip.value), label = name.value.trim();
  if (!url || !label) return;
  const tab = document.createElement('button');
  tab.id = `device-${tabs.children.length + 1}`;
  tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', 'panel');
  tab.textContent = label; tab.title = label; tab.dataset.url = url;
  tab.onclick = () => select(tab);
  tabs.append(tab); dialog.close(); select(tab);
};
