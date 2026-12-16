const $ = (id) => document.getElementById(id);
const state = { mode: 'general', messages: [], busy: false, requestId: null, clearKeyProvider: null, siteLoaded: false, currentConversationId: null };
const modeLabels = { general: 'Assistant', youtube: 'YouTube studio', facebook: 'Facebook studio', website: 'Website studio' };
const modelDefaults = { openai: 'gpt-6.2-sol', anthropic: 'claude-sonnet-5-5' };
const providerNames = { openai: 'GPT', anthropic: 'Claude' };
const modePrompts = {
  general: 'You are CreatorDesk, my practical content and creator business assistant.',
  youtube: 'Act as my YouTube channel strategist. Help with video ideas, scripts, hooks, SEO titles, descriptions, tags, thumbnails, upload plans and channel growth. Do not invent analytics.',
  facebook: 'Act as my Facebook Page content manager. Create native Facebook posts, captions, reels concepts, community engagement prompts and reply drafts. Do not claim to publish.',
  website: 'Act as my website content, SEO and conversion strategist. Use my imported website context when relevant. Make changes as drafts only; do not claim to edit the live site.'
};
function showToast(message) { const t = $('toast'); t.textContent = message; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2800); }
function setMode(mode) {
  state.mode = mode; $('currentSection').textContent = modeLabels[mode] || 'Assistant';
  document.querySelectorAll('.side-item[data-mode]').forEach(el => el.classList.toggle('active', el.dataset.mode === mode));
  $('promptInput').placeholder = mode === 'youtube' ? 'Ask about your YouTube channel…' : mode === 'facebook' ? 'Write or plan something for Facebook…' : mode === 'website' ? 'Improve your website…' : 'Message CreatorDesk…';
  if (state.messages.length === 0) showWelcome();
}
function showWelcome() { $('welcome').classList.remove('hidden'); $('messages').classList.add('hidden'); }
function showMessages() { $('welcome').classList.add('hidden'); $('messages').classList.remove('hidden'); }
function addMessage(role, text) {
  const message = { role, content: text };
  state.messages.push(message); renderMessages(); return message;
}
function renderMessages() {
  $('exportChat').disabled = state.messages.length === 0;
  showMessages(); const root = $('messages'); root.innerHTML = '';
  state.messages.forEach((m) => {
    const item = document.createElement('div'); item.className = `message ${m.role === 'user' ? 'user' : 'assistant'}`;
    const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = m.role === 'user' ? 'Y' : '✳';
    const body = document.createElement('div'); body.className = 'message-body';
    const author = document.createElement('div'); author.className = 'message-author'; author.textContent = m.role === 'user' ? 'You' : 'CreatorDesk';
    const content = document.createElement('div'); content.className = 'message-text'; content.textContent = m.content;
    body.append(author, content);
    if (m.role === 'assistant' && m.content) {
      const actions = document.createElement('div'); actions.className = 'message-actions';
      const copy = document.createElement('button'); copy.textContent = 'Copy response'; copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(m.content); showToast('Copied to clipboard'); } catch { showToast('Clipboard unavailable'); } });
      actions.append(copy); body.append(actions);
    }
    item.append(avatar, body); root.append(item);
  });
  if (state.busy) {
    const typing = document.createElement('div'); typing.className = 'message assistant'; typing.innerHTML = '<div class="message-avatar">✳</div><div class="message-body"><div class="message-author">CreatorDesk</div><div class="message-text typing">Thinking…</div></div>'; root.append(typing);
  }
  $('chatArea').scrollTop = $('chatArea').scrollHeight;
}
function resizeInput() { const input = $('promptInput'); input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 170)}px`; }
function buildPrompt(text) { return `[Workspace: ${modeLabels[state.mode]}]\n${modePrompts[state.mode]}\n\n${text}`; }
function sendMessage(prefill) {
  if (state.busy) return;
  const input = $('promptInput'); const raw = (prefill ?? input.value).trim(); if (!raw) return;
  if (!state.currentConversationId) state.currentConversationId = crypto.randomUUID();
  input.value = ''; resizeInput(); addMessage('user', raw);
  const assistant = { role: 'assistant', content: '' }; state.messages.push(assistant);
  state.busy = true; saveCurrentConversation().then(refreshHistory).catch(() => {}); state.requestId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  $('sendButton').innerHTML = '<span>■</span>'; renderMessages();
  const messages = state.messages.slice(0, -1).map((m, i) => ({ role: m.role, content: m.role === 'user' && i === state.messages.length - 2 ? buildPrompt(m.content) : m.content }));
  window.creatorDesk.sendChat({ requestId: state.requestId, messages });
}
function finishChat() { state.busy = false; state.requestId = null; $('sendButton').innerHTML = '<span>↑</span>'; renderMessages(); saveCurrentConversation().then(refreshHistory).catch(() => {}); }
window.creatorDesk.onChatChunk(({ requestId, chunk }) => { if (requestId !== state.requestId) return; const last = state.messages[state.messages.length - 1]; if (last?.role === 'assistant') last.content += chunk; renderMessages(); });
window.creatorDesk.onChatDone(({ requestId }) => { if (requestId !== state.requestId) return; finishChat(); });
window.creatorDesk.onChatError(({ requestId, error }) => { if (requestId !== state.requestId) return; const last = state.messages[state.messages.length - 1]; if (last?.role === 'assistant' && !last.content) last.content = `⚠ ${error}`; else if (last?.role === 'assistant') last.content += `\n\n⚠ ${error}`; finishChat(); });
function newChat() { if (state.busy && state.requestId) window.creatorDesk.abortChat(state.requestId); state.messages = []; state.busy = false; state.requestId = null; state.currentConversationId = null; $('sendButton').innerHTML = '<span>↑</span>'; showWelcome(); refreshHistory(); }
async function refreshStatuses() {
  const s = await window.creatorDesk.getSettings();
  const provider = s.activeProvider || 'openai';
  $('providerStatus').textContent = s.apiKeySet ? `${providerNames[provider]} · ${s.models?.[provider] || modelDefaults[provider]} ready` : `Set up ${providerNames[provider]} API`;
  const context = await window.creatorDesk.contextStatus(); state.siteLoaded = context.loaded;
  $('contextIndicator').classList.toggle('loaded', context.loaded);
  $('siteStatus').textContent = context.loaded ? `Imported · ${context.characters.toLocaleString()} characters` : 'No website imported';
}
function updateProviderKeyStatus() {
  const provider = $('providerSelect').value;
  const hasKey = Boolean(window.creatorDeskSettings?.apiKeySetByProvider?.[provider]);
  $('keyStatus').textContent = hasKey ? `${providerNames[provider]} key is securely saved` : `No ${providerNames[provider]} key saved`;
  $('apiKey').placeholder = hasKey ? 'Saved key exists — enter a new key to replace it' : `Paste your ${providerNames[provider]} API key`;
  $('modelName').placeholder = modelDefaults[provider];
}
async function openSettings() {
  const s = await window.creatorDesk.getSettings(); window.creatorDeskSettings = s;
  $('providerSelect').value = s.activeProvider || 'openai';
  $('modelName').value = s.models?.[s.activeProvider] || modelDefaults[s.activeProvider || 'openai'];
  $('websiteUrl').value = s.websiteUrl || '';
  $('youtubeChannel').value = s.youtubeChannel || ''; $('facebookPage').value = s.facebookPage || '';
  $('apiKey').value = ''; state.clearKeyProvider = null; updateProviderKeyStatus();
  const context = await window.creatorDesk.contextStatus();
  $('siteStatus').textContent = context.loaded ? `Imported · ${context.characters.toLocaleString()} characters` : 'No website imported';
  $('saveFeedback').textContent = ''; $('settingsModal').classList.remove('hidden');
}
async function saveSettings() {
  try {
    const provider = $('providerSelect').value;
    const models = { ...(window.creatorDeskSettings?.models || modelDefaults), [provider]: $('modelName').value.trim() };
    const payload = { activeProvider: provider, models, websiteUrl: $('websiteUrl').value.trim(), youtubeChannel: $('youtubeChannel').value.trim(), facebookPage: $('facebookPage').value.trim(), clearApiKey: state.clearKeyProvider === provider };
    if ($('apiKey').value.trim()) payload.apiKey = $('apiKey').value.trim();
    const saved = await window.creatorDesk.saveSettings(payload); window.creatorDeskSettings = saved;
    $('settingsModal').classList.add('hidden'); await refreshStatuses(); showToast(saved.apiKeySet ? `${providerNames[provider]} settings saved securely` : 'Settings saved');
  } catch (err) { $('saveFeedback').textContent = err.message || 'Could not save settings'; }
}
$('newChat').addEventListener('click', newChat); $('exportChat').addEventListener('click', exportCurrentConversation); $('settingsBtn').addEventListener('click', openSettings); $('topSettings').addEventListener('click', openSettings); $('setupLink').addEventListener('click', openSettings); $('closeSettings').addEventListener('click', () => $('settingsModal').classList.add('hidden')); $('cancelSettings').addEventListener('click', () => $('settingsModal').classList.add('hidden')); $('saveSettings').addEventListener('click', saveSettings);
$('providerSelect').addEventListener('change', () => {
  const next = $('providerSelect').value;
  $('modelName').value = window.creatorDeskSettings?.models?.[next] || modelDefaults[next];
  updateProviderKeyStatus(); $('apiKey').value = ''; state.clearKeyProvider = null;
});
$('clearKey').addEventListener('click', () => { state.clearKeyProvider = $('providerSelect').value; $('apiKey').value = ''; $('keyStatus').textContent = `${providerNames[state.clearKeyProvider]} key will be removed when settings are saved`; });
$('importSite').addEventListener('click', async () => {
  const url = $('websiteUrl').value.trim(); if (!url) { $('siteStatus').textContent = 'Enter a website URL first'; return; }
  $('importSite').disabled = true; $('importSite').textContent = 'Importing…'; $('siteStatus').textContent = 'Reading website text…';
  try { const result = await window.creatorDesk.importWebsite(url); $('siteStatus').textContent = `Imported “${result.title}” · ${result.characters.toLocaleString()} characters`; showToast('Website context imported locally'); await refreshStatuses(); }
  catch (err) { $('siteStatus').textContent = err.message || 'Import failed'; }
  finally { $('importSite').disabled = false; $('importSite').textContent = 'Import website content'; }
});
$('sendButton').addEventListener('click', () => { if (state.busy) { if (state.requestId) window.creatorDesk.abortChat(state.requestId); return; } sendMessage(); });
$('promptInput').addEventListener('input', resizeInput); $('promptInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
document.querySelectorAll('.side-item[data-mode]').forEach(el => el.addEventListener('click', () => setMode(el.dataset.mode)));
document.querySelectorAll('.side-item[data-action]').forEach(el => el.addEventListener('click', () => { const prompt = el.dataset.action === 'calendar' ? 'Create a 30-day content calendar for YouTube, Facebook and my website. Ask for my niche and posting frequency if you need them.' : 'Generate 15 original content ideas tailored to my niche for YouTube, Facebook and my website. Ask me about my niche first if it is not known.'; setMode('general'); sendMessage(prompt); }));
document.querySelectorAll('.quick-card').forEach(el => el.addEventListener('click', () => sendMessage(el.dataset.prompt)));
document.querySelectorAll('[data-url]').forEach(el => el.addEventListener('click', () => window.creatorDesk.openExternal(el.dataset.url)));
$('contextChip').addEventListener('click', () => { openSettings(); });
refreshHistory(); refreshStatuses().catch((err) => showToast(`Could not read settings: ${err.message || err}`));


async function saveCurrentConversation() {
  if (!state.currentConversationId || !state.messages.some(m => m.role === 'user')) return;
  return window.creatorDesk.saveHistory({ id: state.currentConversationId, messages: state.messages });
}
async function refreshHistory() {
  const root = $('chatHistory'); if (!root) return;
  try {
    const items = await window.creatorDesk.listHistory(); root.innerHTML = '';
    if (!items.length) { root.innerHTML = '<div class="history-empty">Your saved chats appear here.</div>'; return; }
    items.forEach(item => {
      const row = document.createElement('div'); row.className = 'history-row';
      const open = document.createElement('button'); open.className = 'history-item';
      open.textContent = item.title || 'New conversation'; open.title = item.title || 'New conversation';
      open.classList.toggle('selected', item.id === state.currentConversationId);
      open.addEventListener('click', () => loadSavedConversation(item.id));
      const remove = document.createElement('button'); remove.className = 'history-delete'; remove.textContent = '×'; remove.title = 'Delete conversation';
      remove.addEventListener('click', async e => { e.stopPropagation(); if (!confirm('Delete this saved conversation?')) return; await window.creatorDesk.deleteHistory(item.id); if (state.currentConversationId === item.id) { state.currentConversationId = null; state.messages = []; showWelcome(); } refreshHistory(); });
      row.append(open, remove); root.append(row);
    });
  } catch { root.innerHTML = '<div class="history-empty">Chat history is unavailable.</div>'; }
}
async function loadSavedConversation(id) {
  try {
    if (state.busy && state.requestId) window.creatorDesk.abortChat(state.requestId);
    const data = await window.creatorDesk.getHistory(id);
    state.currentConversationId = data.id;
    state.messages = Array.isArray(data.messages) ? data.messages : [];
    state.busy = false; state.requestId = null; $('sendButton').innerHTML = '<span>↑</span>';
    setMode('general'); renderMessages(); refreshHistory();
  } catch (err) { showToast(err.message || 'Could not open conversation'); }
}
async function exportCurrentConversation() {
  if (!state.currentConversationId) { showToast('Send a message before exporting'); return; }
  try {
    await saveCurrentConversation();
    const result = await window.creatorDesk.exportHistory(state.currentConversationId);
    if (!result.canceled) showToast('Conversation exported');
  } catch (err) { showToast(err.message || 'Export failed'); }
}
