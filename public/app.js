import { deviceUrl } from './address.js';

const $ = selector => document.querySelector(selector);
const tabs = $('#tabs'), dialog = $('dialog'), form = $('form');
const name = $('#name'), ip = $('#ip');
const touched = new Set();
let editing, selected, sequence = 0;

function validate() {
  const values = [name.value.trim(), deviceUrl(ip.value)];
  [name, ip].forEach((field, i) => {
    const invalid = touched.has(field) && !values[i];
    field.setAttribute('aria-invalid', String(invalid));
    $(`#${field.id}-error`).hidden = !invalid;
    if (field === ip) $('#ip-hint').hidden = invalid;
  });
  $('#save').disabled = !values.every(Boolean);
}

function openForm(tab) {
  editing = tab;
  name.value = tab?.textContent ?? '';
  ip.value = tab?.dataset.address ?? '';
  $('#heading').textContent = tab ? 'Edit instance' : 'Add instance';
  $('#save').textContent = tab ? 'Save changes' : 'Add instance';
  touched.clear(); validate(); dialog.showModal();
}
for (const button of document.querySelectorAll('.open')) button.onclick = () => openForm(null);
$('#edit').onclick = () => openForm(selected);
$('#remove').onclick = () => {
  $('#remove-title').textContent = `Remove ${selected.textContent}?`;
  $('#confirm').showModal();
};
$('#keep').onclick = () => $('#confirm').close();
$('#discard').onclick = () => {
  const neighbor = selected.nextElementSibling ?? selected.previousElementSibling;
  $('#confirm').close(); selected.remove(); selected = null;
  if (neighbor) return select(neighbor);
  $('#video').replaceChildren(); $('#panel').hidden = true;
  $('#empty').hidden = false; $('#empty .open').focus();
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
  selected = tab;
  for (const other of tabs.children) other.setAttribute('aria-selected', String(other === tab));
  $('#empty').hidden = true;
  $('#panel').hidden = false;
  $('#panel').setAttribute('aria-labelledby', tab.id);
  $('#direct').href = tab.dataset.url;
  const title = `${tab.textContent} remote console`;
  const status = () => `${tab.textContent} · ${tab.dataset.address}`;
  const current = $('#video iframe');
  if (current?.src === tab.dataset.url && current.dataset.tab === tab.id) {
    current.title = title; $('#status').textContent = status(); return;
  }
  $('#status').textContent = `Opening ${status()}…`;
  const frame = document.createElement('iframe');
  frame.title = title; frame.dataset.tab = tab.id;
  frame.allowFullscreen = true;
  frame.onload = () => { if (frame.isConnected) $('#status').textContent = status(); };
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
  const tab = editing ?? document.createElement('button');
  if (!editing) {
    tab.id = `device-${++sequence}`;
    tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', 'panel');
    tab.onclick = () => select(tab); tabs.append(tab);
  }
  tab.dataset.address = ip.value.trim();
  tab.textContent = label; tab.title = label; tab.dataset.url = url;
  dialog.close(); select(tab);
};
