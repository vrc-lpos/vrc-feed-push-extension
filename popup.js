const $ = (id) => document.getElementById(id)

let scannedItems = []
let selectedKeys = new Set()
let activeAuthor = ''
let lastResultCode = ''

const PLATFORM_LABEL = {
  douyin: '抖音',
  bilibili: 'B站',
  acfun: 'A站',
}

function setBanner(text, kind = '') {
  const el = $('banner')
  if (!text) {
    el.className = 'banner'
    el.textContent = ''
    return
  }
  el.textContent = text
  el.className = `banner show ${kind}`.trim()
}

function getApiBase() {
  return ($('apiBase').value.trim().replace(/\/+$/, '')) || 'https://api.kipfel.link'
}

function itemKey(it) {
  return `${it.platform}:${it.itemId}`
}

async function copyText(text, btn) {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  if (btn) {
    const old = btn.textContent
    btn.textContent = '已复制'
    setTimeout(() => { btn.textContent = old }, 1200)
  }
}

function buildListUrl(code) {
  return `${getApiBase()}/feed/list?code=${encodeURIComponent(code)}`
}

function buildHlsUrl(code) {
  return `${getApiBase()}/hls/${encodeURIComponent(code)}.m3u8`
}

function showCopyBox(code) {
  if (!code) {
    $('copyBox').classList.remove('show')
    return
  }
  lastResultCode = code
  $('copyPreview').textContent = `世界列表: ${buildListUrl(code)}\n通用播放: ${buildHlsUrl(code)}`
  $('copyBox').classList.add('show')
}

$('btnCopyCode').addEventListener('click', (e) => copyText(lastResultCode, e.currentTarget))
$('btnCopyList').addEventListener('click', (e) => copyText(buildListUrl(lastResultCode), e.currentTarget))
$('btnCopyHls').addEventListener('click', (e) => copyText(buildHlsUrl(lastResultCode), e.currentTarget))

async function getDeviceFP() {
  const saved = await chrome.storage.local.get(['deviceFP'])
  if (saved.deviceFP) return saved.deviceFP
  const gl = (() => {
    try {
      const c = document.createElement('canvas')
      const ctx = c.getContext('webgl')
      const dbg = ctx && ctx.getExtension('WEBGL_debug_renderer_info')
      return dbg ? `${ctx.getParameter(dbg.UNMASKED_VENDOR_WEBGL)}|${ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)}` : 'no-gl'
    } catch {
      return 'no-gl'
    }
  })()
  const raw = [navigator.userAgent, navigator.language, screen.width, screen.height, gl, crypto.randomUUID()].join('|')
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
  const fp = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
  await chrome.storage.local.set({ deviceFP: fp })
  return fp
}

function updateActionUI() {
  const isCreate = $('actionType').value === 'create'
  $('codeRow').style.display = isCreate ? 'none' : 'block'
  $('btnSubmit').textContent = isCreate ? '新建私人池并投稿' : '投稿已勾选视频到当前私人池'
}

$('actionType').addEventListener('change', updateActionUI)

// Sync local saved codes with backend; remove deleted or non-owned ghost codes.
async function syncMyCodes(showNotice = false) {
  const { myCodes = [], activeCode = '', apiBase } = await chrome.storage.local.get(['myCodes', 'activeCode', 'apiBase'])
  if (apiBase && !$('apiBase').dataset.touched) $('apiBase').value = apiBase
  if (!myCodes.length) {
    $('poolBadge').textContent = '私人池 0 / 3'
    restoreDefaultCode([], '')
    return []
  }

  const deviceFp = await getDeviceFP()
  const base = getApiBase()
  const kept = []
  const removed = []

  await Promise.all(myCodes.map(async (c) => {
    try {
      const resp = await fetch(`${base}/feed/code/${encodeURIComponent(c.code)}?deviceFp=${encodeURIComponent(deviceFp)}`)
      if (resp.status === 404) {
        removed.push(c.code)
        return
      }
      if (!resp.ok) {
        kept.push(c)
        return
      }
      const data = await resp.json()
      if (data.isOwner === false) {
        removed.push(c.code)
        return
      }
      kept.push({
        code: data.code,
        label: data.label || c.label || '',
        count: data.count ?? c.count ?? 0,
        version: data.version ?? c.version ?? 1,
        enabled: data.enabled !== false,
      })
    } catch {
      // Network hiccup: keep locally until next sync.
      kept.push(c)
    }
  }))

  const nextActive = kept.some((x) => x.code === activeCode) ? activeCode : (kept[0]?.code || '')
  await chrome.storage.local.set({ myCodes: kept, activeCode: nextActive })
  $('poolBadge').textContent = `私人池 ${kept.length} / 3`
  restoreDefaultCode(kept, nextActive)

  if (removed.length > 0) {
    setBanner(`检测到 ${removed.length} 个已在服务端删除/失效的短码，已自动清理：${removed.join('、')}`, 'warn')
  } else if (showNotice) {
    setBanner('已与服务端完成同步。', 'ok')
  }
  return kept
}

function restoreDefaultCode(myCodes, activeCode) {
  const fallback = activeCode || (myCodes[0] && myCodes[0].code) || ''
  if (fallback) {
    $('targetCode').value = fallback
    $('actionType').value = 'update'
    showCopyBox(fallback)
  } else {
    $('targetCode').value = ''
    $('actionType').value = 'create'
    showCopyBox('')
  }
  updateActionUI()
}

// Runs inside the active browser tab (currently loaded DOM only, NO auto-scroll).
function scrapeCurrentPageDOM() {
  const host = location.hostname
  const seen = new Set()
  const items = []

  const clean = (s, max) => (s || '').replace(/\s+/g, ' ').trim().slice(0, max)
  const add = (platform, itemId, title, author, cover) => {
    if (!platform || !itemId) return
    const key = `${platform}:${itemId}`
    if (seen.has(key)) return
    seen.add(key)
    items.push({
      platform,
      itemId,
      title: clean(title, 120),
      author: clean(author, 60),
      cover: /^https?:\/\//i.test(cover || '') ? String(cover).trim().slice(0, 512) : '',
      duration: 0,
      popularity: 0,
    })
  }

  const guessAuthorFromCard = (el) => {
    const card = el.closest('li, article, .bili-video-card, .feed-card, .video-card, .item, [data-e2e]')
    if (!card) return ''
    const authorEl = card.querySelector(
      '.bili-video-card__info--author, .up-name, .author, .username, [class*="author"], [class*="nickname"], [data-e2e*="author"], [data-e2e*="name"]'
    )
    return authorEl ? authorEl.textContent : ''
  }

  if (host.includes('douyin.com')) {
    const m = location.pathname.match(/\/video\/(\d{6,25})/)
    if (m) {
      const authorEl = document.querySelector('[data-e2e="video-author-name"], [class*="author-name"]')
      add('douyin', m[1], document.title.replace(/\s*-\s*抖音.*$/, ''), authorEl?.textContent || '', '')
    }
    document.querySelectorAll('a[href*="/video/"]').forEach((a) => {
      const match = a.getAttribute('href')?.match(/\/video\/(\d{6,25})/)
      if (!match) return
      const img = a.querySelector('img')
      const title = a.getAttribute('title') || img?.alt || a.textContent || ''
      const author = guessAuthorFromCard(a)
      add('douyin', match[1], title, author, img?.src || '')
    })
  } else if (host.includes('bilibili.com')) {
    const m = location.pathname.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
    if (m) {
      const authorEl = document.querySelector('.up-name, .up-detail-top .name, a.username')
      add('bilibili', m[1], document.title.replace(/_哔哩哔哩.*$/, ''), authorEl?.textContent || '', '')
    }
    document.querySelectorAll('a[href*="/video/"]').forEach((a) => {
      const match = a.getAttribute('href')?.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
      if (!match) return
      const img = a.querySelector('img')
      const title = a.getAttribute('title') || img?.alt || a.textContent || ''
      const author = guessAuthorFromCard(a)
      add('bilibili', match[1], title, author, img?.src || '')
    })
  } else if (host.includes('acfun.cn')) {
    const m = location.pathname.match(/\/v\/(ac\d{1,15})/)
    if (m) {
      const authorEl = document.querySelector('.up-name, .author-name')
      add('acfun', m[1], document.title.replace(/\s*-\s*AcFun.*$/, ''), authorEl?.textContent || '', '')
    }
    document.querySelectorAll('a[href*="/v/ac"]').forEach((a) => {
      const match = a.getAttribute('href')?.match(/\/v\/(ac\d{1,15})/)
      if (!match) return
      const img = a.querySelector('img')
      const title = a.getAttribute('title') || img?.alt || a.textContent || ''
      const author = guessAuthorFromCard(a)
      add('acfun', match[1], title, author, img?.src || '')
    })
  }
  return items.slice(0, 100)
}

function getFilteredItems() {
  const q = $('searchInput').value.trim().toLowerCase()
  return scannedItems.filter((it) => {
    if (activeAuthor && (it.author || '未知作者') !== activeAuthor) return false
    if (q) {
      const hay = `${it.title} ${it.author} ${it.itemId}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

function renderAuthorChips() {
  const container = $('authorChips')
  container.innerHTML = ''
  if (!scannedItems.length) return
  const counts = new Map()
  scannedItems.forEach((it) => {
    const name = it.author || '未知作者'
    counts.set(name, (counts.get(name) || 0) + 1)
  })
  const allBtn = document.createElement('button')
  allBtn.type = 'button'
  allBtn.className = `chip ${activeAuthor === '' ? 'active' : ''}`
  allBtn.textContent = `全部 (${scannedItems.length})`
  allBtn.addEventListener('click', () => {
    activeAuthor = ''
    renderAuthorChips()
    renderVideoList()
  })
  container.appendChild(allBtn)

  ;[...counts.entries()].sort((a, b) => b[1] - a[1]).forEach(([name, cnt]) => {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.className = `chip ${activeAuthor === name ? 'active' : ''}`
    chip.textContent = `${name} (${cnt})`
    chip.addEventListener('click', () => {
      activeAuthor = name
      renderAuthorChips()
      renderVideoList()
    })
    container.appendChild(chip)
  })
}

function renderVideoList() {
  const container = $('videoList')
  const filtered = getFilteredItems()
  container.innerHTML = ''

  if (!scannedItems.length) {
    container.innerHTML = '<div class="video-empty">打开抖音 / B 站 / A 站页面后，点击「扫描当前页面」</div>'
    $('countText').textContent = '未扫描视频'
    return
  }
  $('countText').textContent = `显示 ${filtered.length} 条 · 已勾选 ${selectedKeys.size} / ${scannedItems.length}`

  if (!filtered.length) {
    container.innerHTML = '<div class="video-empty">当前筛选条件下没有视频</div>'
    return
  }

  filtered.forEach((it) => {
    const key = itemKey(it)
    const row = document.createElement('label')
    row.className = 'video-card'

    const cb = document.createElement('input')
    cb.type = 'checkbox'
    cb.checked = selectedKeys.has(key)
    cb.addEventListener('change', () => {
      if (cb.checked) selectedKeys.add(key)
      else selectedKeys.delete(key)
      $('countText').textContent = `显示 ${filtered.length} 条 · 已勾选 ${selectedKeys.size} / ${scannedItems.length}`
    })

    const img = document.createElement('img')
    img.className = 'thumb'
    if (it.cover) img.src = it.cover
    img.referrerPolicy = 'no-referrer'

    const meta = document.createElement('div')
    meta.className = 'vmeta'
    const title = document.createElement('div')
    title.className = 'vtitle'
    title.textContent = it.title || it.itemId
    const sub = document.createElement('div')
    sub.className = 'vsub'
    const tag = document.createElement('span')
    tag.className = 'plat-tag'
    tag.textContent = PLATFORM_LABEL[it.platform] || it.platform
    sub.appendChild(tag)
    sub.appendChild(document.createTextNode(`${it.author || '未知作者'} · ${it.itemId}`))

    meta.appendChild(title)
    meta.appendChild(sub)
    row.appendChild(cb)
    row.appendChild(img)
    row.appendChild(meta)
    container.appendChild(row)
  })
}

$('searchInput').addEventListener('input', renderVideoList)
$('apiBase').addEventListener('input', () => { $('apiBase').dataset.touched = '1' })

$('btnSelectAll').addEventListener('click', () => {
  getFilteredItems().forEach((it) => selectedKeys.add(itemKey(it)))
  renderVideoList()
})
$('btnInvert').addEventListener('click', () => {
  getFilteredItems().forEach((it) => {
    const k = itemKey(it)
    if (selectedKeys.has(k)) selectedKeys.delete(k)
    else selectedKeys.add(k)
  })
  renderVideoList()
})
$('btnClearSel').addEventListener('click', () => {
  getFilteredItems().forEach((it) => selectedKeys.delete(itemKey(it)))
  renderVideoList()
})

async function renderMine() {
  const { myCodes = [], activeCode = '' } = await chrome.storage.local.get(['myCodes', 'activeCode'])
  const container = $('mineList')
  container.innerHTML = ''
  if (!myCodes.length) {
    container.innerHTML = '<div class="video-empty">暂无私人池，请在「采集投稿」页新建</div>'
    return
  }
  myCodes.forEach((c) => {
    const card = document.createElement('div')
    card.className = 'pool-card'

    const top = document.createElement('div')
    top.className = 'pool-top'
    const codeEl = document.createElement('span')
    codeEl.className = 'pool-code'
    codeEl.textContent = c.code
    const statusEl = document.createElement('span')
    statusEl.className = 'badge'
    statusEl.textContent = c.code === activeCode ? '当前使用' : (c.enabled === false ? '已禁用' : '启用')
    top.appendChild(codeEl)
    top.appendChild(statusEl)

    const sub = document.createElement('div')
    sub.className = 'pool-sub'
    sub.textContent = `${c.label ? c.label + ' · ' : ''}${c.count} / 500 条 · v${c.version}`

    const actions = document.createElement('div')
    actions.className = 'pool-actions'

    const useBtn = document.createElement('button')
    useBtn.className = 'btn ghost'
    useBtn.textContent = '设为当前'
    useBtn.addEventListener('click', async () => {
      await chrome.storage.local.set({ activeCode: c.code })
      restoreDefaultCode(myCodes, c.code)
      await renderMine()
      setBanner(`已切换当前私人池为 ${c.code}`, 'ok')
    })

    const copyBtn = document.createElement('button')
    copyBtn.className = 'btn ghost'
    copyBtn.textContent = '复制世界列表'
    copyBtn.addEventListener('click', () => copyText(buildListUrl(c.code), copyBtn))

    const copyHlsBtn = document.createElement('button')
    copyHlsBtn.className = 'btn ghost'
    copyHlsBtn.textContent = '复制通用播放'
    copyHlsBtn.addEventListener('click', () => copyText(buildHlsUrl(c.code), copyHlsBtn))

    const delBtn = document.createElement('button')
    delBtn.className = 'btn danger'
    delBtn.textContent = '删除'
    delBtn.addEventListener('click', async () => {
      if (!confirm(`确认删除私人池 ${c.code}？\n服务端会同步删除该短码，并清理无引用且未播放的视频。`)) return
      const deviceFp = await getDeviceFP()
      try {
        const resp = await fetch(`${getApiBase()}/feed/code/${encodeURIComponent(c.code)}?deviceFp=${encodeURIComponent(deviceFp)}`, {
          method: 'DELETE',
        })
        if (!resp.ok && resp.status !== 404) {
          const d = await resp.json().catch(() => ({}))
          setBanner(`删除失败 (${resp.status}): ${d.message || d.error || '未知错误'}`, 'err')
          return
        }
        const nextCodes = myCodes.filter((x) => x.code !== c.code)
        const nextActive = activeCode === c.code ? (nextCodes[0]?.code || '') : activeCode
        await chrome.storage.local.set({ myCodes: nextCodes, activeCode: nextActive })
        $('poolBadge').textContent = `私人池 ${nextCodes.length} / 3`
        restoreDefaultCode(nextCodes, nextActive)
        await renderMine()
        setBanner(`已删除私人池 ${c.code}`, 'ok')
      } catch (e) {
        setBanner(`删除异常: ${e.message}`, 'err')
      }
    })

    actions.appendChild(useBtn)
    actions.appendChild(copyBtn)
    actions.appendChild(copyHlsBtn)
    actions.appendChild(delBtn)
    card.appendChild(top)
    card.appendChild(sub)
    card.appendChild(actions)
    container.appendChild(card)
  })
}

document.querySelectorAll('nav button').forEach((btn) => {
  btn.addEventListener('click', async () => {
    document.querySelectorAll('nav button').forEach((b) => b.classList.remove('active'))
    document.querySelectorAll('section').forEach((s) => s.classList.remove('active'))
    btn.classList.add('active')
    $(`tab-${btn.dataset.tab}`).classList.add('active')
    if (btn.dataset.tab === 'mine') {
      await syncMyCodes(false)
      await renderMine()
    }
  })
})

$('btnSyncMine').addEventListener('click', async () => {
  await syncMyCodes(true)
  await renderMine()
})

$('btnScan').addEventListener('click', async () => {
  setBanner('')
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) return
  try {
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: scrapeCurrentPageDOM })
    scannedItems = result || []
    activeAuthor = ''
    selectedKeys = new Set(scannedItems.map(itemKey))
    renderAuthorChips()
    renderVideoList()
    if (!scannedItems.length) {
      setBanner('未扫描到抖音 / B 站 / A 站视频，请确认当前页已加载出视频卡片。', 'warn')
    } else {
      setBanner(`已扫描到 ${scannedItems.length} 条视频，可按作者筛选并勾选要投稿的内容。`, 'ok')
    }
  } catch (e) {
    setBanner(`扫描失败：${e.message}`, 'err')
  }
})

$('btnSubmit').addEventListener('click', async () => {
  const chosen = scannedItems.filter((it) => selectedKeys.has(itemKey(it)))
  if (!chosen.length) {
    setBanner('请先扫描并至少勾选一条要投稿的视频。', 'warn')
    return
  }

  const base = getApiBase()
  const isCreate = $('actionType').value === 'create'
  const code = isCreate ? '' : $('targetCode').value.trim().toUpperCase()
  if (!isCreate && !code) {
    setBanner('当前没有私人池短码，请切换为「新建私人池」。', 'warn')
    return
  }
  const mode = $('submitMode').value
  const label = $('label').value.trim()
  const deviceFp = await getDeviceFP()
  await chrome.storage.local.set({ apiBase: base })

  // Verify target code still exists & belongs to this device before updating
  if (!isCreate) {
    try {
      const check = await fetch(`${base}/feed/code/${encodeURIComponent(code)}?deviceFp=${encodeURIComponent(deviceFp)}`)
      if (check.status === 404) {
        await syncMyCodes(false)
        setBanner(`短码 ${code} 已在服务端删除，已自动清理本地记录，请重新投稿或新建。`, 'warn')
        return
      }
      if (check.ok) {
        const info = await check.json()
        if (info.isOwner === false) {
          setBanner(`无权修改短码 ${code}（设备指纹不匹配）。`, 'err')
          return
        }
      }
    } catch { /* fall through to submit */ }
  }

  setBanner('正在投稿并同步…')
  try {
    const resp = await fetch(`${base}/feed/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code || undefined, deviceFp, label, mode, items: chosen }),
    })
    const data = await resp.json().catch(() => ({}))
    if (!resp.ok) {
      setBanner(`投稿失败 (${resp.status})：${data.message || data.error || '未知错误'}`, 'err')
      return
    }
    const { myCodes = [] } = await chrome.storage.local.get(['myCodes'])
    const filtered = myCodes.filter((c) => c.code !== data.code)
    filtered.unshift({ code: data.code, label, count: data.count, version: data.version, enabled: true })
    const saved = filtered.slice(0, 10)
    await chrome.storage.local.set({ myCodes: saved, activeCode: data.code })
    $('poolBadge').textContent = `私人池 ${saved.length} / 3`
    restoreDefaultCode(saved, data.code)
    setBanner(`投稿成功：${data.code} · 共 ${data.count} / 500 条 (v${data.version}，+${data.lastDiff?.added || 0}/-${data.lastDiff?.removed || 0})`, 'ok')
  } catch (e) {
    setBanner(`请求异常：${e.message}`, 'err')
  }
})

void syncMyCodes(false)
