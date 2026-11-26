import { deviceUrl } from './address.js';

const $ = selector => document.querySelector(selector);
const tabs = $('#tabs'), dialog = $('dialog'), form = $('form');
const name = $('#name'), ip = $('#ip');
const touched = new Set();
let editing, selected, busy = false;

async function api(method, id, data) {
  const response = await fetch('/api/instances' + (id ? `/${id}` : ''), {
    method, headers: data && {'Content-Type':'application/json'}, body: data && JSON.stringify(data)
  });
  if (!response.ok) throw Object.assign(new Error(`Request failed (${response.status})`), {status:response.status});
  if (response.status !== 204) return response.json();
}

async function write(modal, action) {
  if (busy) return;
  busy = true; modal.inert = true;
  const error = modal.querySelector('[role=alert]'); error.hidden = true;
  error.dataset.defaultText ??= error.textContent;
  try { await action(); } catch (failure) {
    error.textContent = failure.status === 409 ? 'No unused console ports. Extend the configured port range and retry.' : error.dataset.defaultText;
    error.hidden = false;
  }
  finally { busy = false; modal.inert = false; }
}
for (const modal of document.querySelectorAll('dialog')) {
  modal.oncancel = event => { if (busy) event.preventDefault(); };
}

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
  dialog.querySelector('[role=alert]').hidden = true;
  name.value = tab?.textContent ?? '';
  ip.value = tab?.dataset.address ?? '';
  $('#heading').textContent = tab ? 'Edit instance' : 'Add instance';
  $('#save').textContent = tab ? 'Save changes' : 'Add instance';
  touched.clear(); validate(); dialog.showModal();
}
for (const button of document.querySelectorAll('.open')) button.onclick = () => openForm(null);
$('#edit').onclick = () => openForm(selected);
$('#remove').onclick = () => {
  $('#confirm [role=alert]').hidden = true;
  $('#remove-title').textContent = `Remove ${selected.textContent}?`;
  $('#confirm').showModal();
};
$('#keep').onclick = () => $('#confirm').close();
$('#discard').onclick = () => write($('#confirm'), async () => {
  await api('DELETE',selected.dataset.id);
  const neighbor = selected.nextElementSibling ?? selected.previousElementSibling;
  $('#confirm').close(); selected.remove(); selected = null;
  if (neighbor) return select(neighbor);
  $('#video').replaceChildren(); $('#panel').hidden = true;
  $('#empty').hidden = false; $('#empty .open').focus();
});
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
  if (current?.src === tab.dataset.console && current.dataset.target === tab.dataset.url && current.dataset.tab === tab.id) {
    current.title = title; $('#status').textContent = status(); return;
  }
  $('#status').textContent = `Opening ${status()}…`;
  const frame = document.createElement('iframe');
  frame.title = title; frame.dataset.tab = tab.id;
  frame.allowFullscreen = true;
  frame.onload = () => { if (frame.isConnected) $('#status').textContent = status(); };
  frame.dataset.target = tab.dataset.url; frame.src = tab.dataset.console;
  $('#video').replaceChildren(frame);
}

tabs.onkeydown = event => {
  const items = [...tabs.children], index = items.indexOf(event.target);
  const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:items.length-1}[event.key];
  if (next === undefined || index < 0) return;
  event.preventDefault(); focusTab(items[(next + items.length) % items.length]);
};

function render(record, existing) {
  const tab = existing ?? document.createElement('button');
  if (!existing) {
    tab.id = `device-${record.id}`; tab.dataset.id = record.id;
    tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', 'panel');
    tab.onclick = () => select(tab); tabs.append(tab);
  }
  tab.dataset.address = record.address;
  tab.textContent = record.name; tab.title = record.name; tab.dataset.url = deviceUrl(record.address);
  tab.dataset.console = record.consoleUrl ?? tab.dataset.url;
  return tab;
}

form.onsubmit = event => {
  event.preventDefault();
  if (!deviceUrl(ip.value) || !name.value.trim()) return;
  write(dialog, async () => {
    const record = await api(editing ? 'PUT' : 'POST', editing?.dataset.id, {name:name.value.trim(),address:ip.value.trim()});
    const tab = render(record, editing); dialog.close(); select(tab);
  });
};

try {
  const records = await api('GET');
  for (const record of records) render(record);
  if (tabs.firstElementChild) select(tabs.firstElementChild);
  else $('#empty').hidden = false;
  for (const button of document.querySelectorAll('.open')) button.disabled = false;
} catch { $('#load-error').hidden = false; }
