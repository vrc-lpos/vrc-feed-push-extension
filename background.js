chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== 'FEED_FETCH') return false
  const { url, method = 'GET', headers = {}, body } = msg
  if (typeof url !== 'string' || !/^https?:\/\//.test(url)) {
    sendResponse({ ok: false, status: 0, text: '', error: 'Invalid URL' })
    return false
  }
  fetch(url, { method, headers, body })
    .then(async (resp) => {
      const text = await resp.text()
      sendResponse({ ok: resp.ok, status: resp.status, text })
    })
    .catch((err) => {
      sendResponse({ ok: false, status: 0, text: '', error: err?.message || 'Network error' })
    })
  return true
})
