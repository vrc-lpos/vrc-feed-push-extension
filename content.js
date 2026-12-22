(() => {
  if (window.__parseopsVrcFloatLoaded) return
  window.__parseopsVrcFloatLoaded = true

  const host = document.createElement('div')
  host.id = 'parseops-vrc-float-root'
  document.documentElement.appendChild(host)
  const shadow = host.attachShadow({ mode: 'open' })

  shadow.innerHTML = `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
      .fab {
        position: fixed;
        right: 22px;
        bottom: 96px;
        z-index: 2147483647;
        width: 46px;
        height: 46px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(10,10,12,0.88);
        backdrop-filter: blur(12px);
        color: #fff;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.04em;
        cursor: grab;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 10px 28px rgba(0,0,0,0.5);
        user-select: none;
        transition: transform 0.15s ease, border-color 0.15s ease;
      }
      .fab:hover { transform: scale(1.06); border-color: rgba(255,255,255,0.5); }
      .fab:active { cursor: grabbing; }
      .fab .dot {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: #34d399;
      }

      .drawer {
        position: fixed;
        right: 22px;
        bottom: 154px;
        z-index: 2147483647;
        width: 410px;
        max-height: min(640px, calc(100vh - 180px));
        display: none;
        flex-direction: column;
        border-radius: 14px;
        border: 1px solid #27272a;
        background: rgba(8,8,10,0.94);
        backdrop-filter: blur(16px);
        color: #fafafa;
        box-shadow: 0 24px 60px rgba(0,0,0,0.65);
        overflow: hidden;
      }
      .drawer.open { display: flex; }
      .hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        border-bottom: 1px solid #27272a;
      }
      .hd-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
      .badge {
        padding: 2px 8px;
        font-size: 11px;
        color: #a1a1aa;
        background: #18181b;
        border: 1px solid #27272a;
        border-radius: 999px;
      }
      .close {
        background: transparent;
        border: 0;
        color: #71717a;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 6px;
      }
      .close:hover { color: #fff; }
      .body { padding: 12px 14px; overflow-y: auto; flex: 1; }
      .banner {
        display: none;
        margin-bottom: 10px;
        padding: 7px 10px;
        border-radius: 8px;
        font-size: 12px;
        border: 1px solid #27272a;
        background: #111113;
        color: #d4d4d8;
      }
      .banner.show { display: block; }
      .banner.ok { border-color: #064e3b; background: #041914; color: #34d399; }
      .banner.warn { border-color: #78350f; background: #1c1205; color: #fbbf24; }
      .banner.err { border-color: #7f1d1d; background: #1c0909; color: #f87171; }
      .row { display: flex; gap: 8px; margin-bottom: 10px; align-items: center; }
      .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
      input, select {
        width: 100%;
        padding: 7px 9px;
        border-radius: 7px;
        border: 1px solid #27272a;
        background: #141417;
        color: #fafafa;
        font-size: 12px;
        outline: none;
      }
      input:focus, select:focus { border-color: #52525b; }
      .btn {
        padding: 7px 11px;
        border-radius: 7px;
        border: 1px solid #3f3f46;
        background: #1c1c20;
        color: #fafafa;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
      }
      .btn:hover { background: #27272a; }
      .btn.primary { width: 100%; background: #fafafa; color: #09090b; border-color: #fafafa; font-weight: 600; padding: 9px; }
      .btn.primary:hover { background: #e4e4e7; }
      .btn.ghost { padding: 4px 8px; font-size: 11px; background: transparent; border-color: #27272a; color: #a1a1aa; }
      .btn.ghost:hover { color: #fff; border-color: #3f3f46; }
      .chips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 6px; }
      .chip {
        flex: 0 0 auto;
        padding: 3px 9px;
        font-size: 11px;
        border-radius: 999px;
        border: 1px solid #27272a;
        background: #111113;
        color: #a1a1aa;
        cursor: pointer;
      }
      .chip.active { background: #fafafa; color: #050505; border-color: #fafafa; font-weight: 600; }
      .list-meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-size: 11px; color: #71717a; }
      .list {
        max-height: 220px;
        overflow-y: auto;
        border: 1px solid #27272a;
        border-radius: 9px;
        background: #111113;
        margin-bottom: 10px;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 7px 9px;
        border-bottom: 1px solid #1d1d20;
        cursor: pointer;
      }
      .item:last-child { border-bottom: 0; }
      .item:hover { background: #18181b; }
      .item input { width: 14px; height: 14px; margin: 0; accent-color: #fafafa; flex-shrink: 0; }
      .thumb { width: 56px; height: 34px; border-radius: 4px; object-fit: cover; background: #1f1f23; flex-shrink: 0; }
      .meta { min-width: 0; flex: 1; }
      .vt { font-size: 12px; color: #fafafa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vs { font-size: 11px; color: #71717a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .copy-box {
        display: none;
        margin-top: 10px;
        padding: 9px;
        border-radius: 8px;
        border: 1px solid #27272a;
        background: #111113;
      }
      .copy-box.show { display: block; }
      .copy-url { font-size: 11px; color: #a1a1aa; word-break: break-all; margin-bottom: 7px; font-family: ui-monospace, Menlo, monospace; }
      .copy-row { display: flex; gap: 6px; }
      .copy-row .btn { flex: 1; }
      .empty { padding: 22px 12px; text-align: center; font-size: 12px; color: #71717a; }
    </style>

    <button id="fab" class="fab" title="VRC 视频采集投稿（可拖拽）">VRC<span class="dot"></span></button>

    <div id="drawer" class="drawer">
      <div class="hd">
        <div class="hd-title">VRC 采集投稿 <span id="badge" class="badge">私人池 0 / 3</span></div>
        <button id="close" class="close" title="收起">×</button>
      </div>
      <div class="body">
        <div id="banner" class="banner"></div>
        <div class="row">
          <button id="scan" class="btn">扫描当前页</button>
          <input id="search" type="search" placeholder="筛选标题或作者…" />
        </div>
        <div id="chips" class="chips"></div>
        <div class="list-meta">
          <span id="countText">未扫描</span>
          <div style="display:flex;gap:5px;">
            <button id="selAll" class="btn ghost">全选</button>
            <button id="selInv" class="btn ghost">反选</button>
            <button id="selNone" class="btn ghost">清空</button>
          </div>
        </div>
        <div id="list" class="list"><div class="empty">点击「扫描当前页」采集已加载视频</div></div>
        <div class="grid2">
          <select id="actionType">
            <option value="update">更新当前私人池</option>
            <option value="create">新建私人池</option>
          </select>
          <select id="submitMode">
            <option value="merge">增量合并 (去重)</option>
            <option value="replace">覆盖替换 (去重)</option>
          </select>
        </div>
        <div class="grid2">
          <input id="targetCode" placeholder="短码 (自动回填)" />
          <input id="label" placeholder="备注 (可选)" />
        </div>
        <button id="submit" class="btn primary">投稿已勾选视频到私人池</button>
        <div id="copyBox" class="copy-box">
          <div id="copyPreview" class="copy-url"></div>
          <div class="copy-row">
            <button id="copyCode" class="btn">复制短码</button>
            <button id="copyList" class="btn">复制列表链接</button>
          </div>
        </div>
      </div>
    </div>
  `

  const $ = (id) => shadow.getElementById(id)
  const PLAT_LABEL = { douyin: '抖音', bilibili: 'B站', acfun: 'A站' }
  let scanned = []
  let selected = new Set()
  let activeAuthor = ''
  let lastCode = ''
  let apiBase = 'https://api.kipfel.link'

  const setBanner = (msg, kind = '') => {
    const el = $('banner')
    if (!msg) { el.className = 'banner'; el.textContent = ''; return }
    el.textContent = msg
    el.className = `banner show ${kind}`.trim()
  }

  const keyOf = (it) => `${it.platform}:${it.itemId}`
  const listUrl = (code) => `${apiBase}/feed/list?code=${encodeURIComponent(code)}`

  const copyText = async (txt, btn) => {
    if (!txt) return
    try { await navigator.clipboard.writeText(txt) } catch { /* noop */ }
    if (btn) {
      const old = btn.textContent
      btn.textContent = '已复制'
      setTimeout(() => { btn.textContent = old }, 1200)
    }
  }

  const showCopy = (code) => {
    if (!code) { $('copyBox').classList.remove('show'); return }
    lastCode = code
    $('copyPreview').textContent = listUrl(code)
    $('copyBox').classList.add('show')
  }

  async function getDeviceFP() {
    const saved = await chrome.storage.local.get(['deviceFP'])
    if (saved.deviceFP) return saved.deviceFP
    const raw = [navigator.userAgent, navigator.language, screen.width, screen.height, crypto.randomUUID()].join('|')
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
    const fp = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
    await chrome.storage.local.set({ deviceFP: fp })
    return fp
  }

  async function syncCodes() {
    const { myCodes = [], activeCode = '', apiBase: savedBase } = await chrome.storage.local.get(['myCodes', 'activeCode', 'apiBase'])
    if (savedBase) apiBase = savedBase.replace(/\/+$/, '')
    const deviceFp = await getDeviceFP()
    const kept = []
    for (const c of myCodes) {
      try {
        const resp = await fetch(`${apiBase}/feed/code/${encodeURIComponent(c.code)}?deviceFp=${encodeURIComponent(deviceFp)}`)
        if (resp.status === 404) continue
        if (resp.ok) {
          const data = await resp.json()
          if (data.isOwner === false) continue
          kept.push({ code: data.code, label: data.label || c.label || '', count: data.count ?? 0, version: data.version ?? 1 })
        } else {
          kept.push(c)
        }
      } catch {
        kept.push(c)
      }
    }
    const nextActive = kept.some((x) => x.code === activeCode) ? activeCode : (kept[0]?.code || '')
    await chrome.storage.local.set({ myCodes: kept, activeCode: nextActive })
    $('badge').textContent = `私人池 ${kept.length} / 3`
    if (nextActive) {
      $('targetCode').value = nextActive
      $('actionType').value = 'update'
      showCopy(nextActive)
    } else {
      $('targetCode').value = ''
      $('actionType').value = 'create'
      showCopy('')
    }
  }

  function scrapeDOM() {
    const h = location.hostname
    const seen = new Set()
    const items = []
    const clean = (s, m) => (s || '').replace(/\s+/g, ' ').trim().slice(0, m)
    const add = (platform, itemId, title, author, cover) => {
      const k = `${platform}:${itemId}`
      if (!platform || !itemId || seen.has(k)) return
      seen.add(k)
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
    const guessAuthor = (el) => {
      const card = el.closest('li, article, .bili-video-card, .feed-card, .video-card, .item, [data-e2e]')
      const a = card?.querySelector('.bili-video-card__info--author, .up-name, .author, .username, [class*="author"], [class*="nickname"], [data-e2e*="author"]')
      return a?.textContent || ''
    }
    if (h.includes('douyin.com')) {
      const m = location.pathname.match(/\/video\/(\d{6,25})/)
      if (m) add('douyin', m[1], document.title.replace(/\s*-\s*抖音.*$/, ''), document.querySelector('[data-e2e="video-author-name"]')?.textContent || '', '')
      document.querySelectorAll('a[href*="/video/"]').forEach((a) => {
        const mm = a.getAttribute('href')?.match(/\/video\/(\d{6,25})/)
        if (!mm) return
        const img = a.querySelector('img')
        add('douyin', mm[1], a.getAttribute('title') || img?.alt || a.textContent || '', guessAuthor(a), img?.src || '')
      })
    } else if (h.includes('bilibili.com')) {
      const m = location.pathname.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
      if (m) add('bilibili', m[1], document.title.replace(/_哔哩哔哩.*$/, ''), document.querySelector('.up-name')?.textContent || '', '')
      document.querySelectorAll('a[href*="/video/"]').forEach((a) => {
        const mm = a.getAttribute('href')?.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
        if (!mm) return
        const img = a.querySelector('img')
        add('bilibili', mm[1], a.getAttribute('title') || img?.alt || a.textContent || '', guessAuthor(a), img?.src || '')
      })
    } else if (h.includes('acfun.cn')) {
      const m = location.pathname.match(/\/v\/(ac\d{1,15})/)
      if (m) add('acfun', m[1], document.title.replace(/\s*-\s*AcFun.*$/, ''), document.querySelector('.up-name')?.textContent || '', '')
      document.querySelectorAll('a[href*="/v/ac"]').forEach((a) => {
        const mm = a.getAttribute('href')?.match(/\/v\/(ac\d{1,15})/)
        if (!mm) return
        const img = a.querySelector('img')
        add('acfun', mm[1], a.getAttribute('title') || img?.alt || a.textContent || '', guessAuthor(a), img?.src || '')
      })
    }
    return items.slice(0, 100)
  }

  const getFiltered = () => {
    const q = $('search').value.trim().toLowerCase()
    return scanned.filter((it) => {
      if (activeAuthor && (it.author || '未知作者') !== activeAuthor) return false
      if (q && !`${it.title} ${it.author} ${it.itemId}`.toLowerCase().includes(q)) return false
      return true
    })
  }

  const renderChips = () => {
    const wrap = $('chips')
    wrap.innerHTML = ''
    if (!scanned.length) return
    const map = new Map()
    scanned.forEach((it) => {
      const name = it.author || '未知作者'
      map.set(name, (map.get(name) || 0) + 1)
    })
    const mk = (text, val) => {
      const b = document.createElement('button')
      b.className = `chip ${activeAuthor === val ? 'active' : ''}`
      b.textContent = text
      b.addEventListener('click', () => { activeAuthor = val; renderChips(); renderList() })
      return b
    }
    wrap.appendChild(mk(`全部 (${scanned.length})`, ''))
    ;[...map.entries()].sort((a, b) => b[1] - a[1]).forEach(([name, cnt]) => {
      wrap.appendChild(mk(`${name} (${cnt})`, name))
    })
  }

  const renderList = () => {
    const wrap = $('list')
    const filtered = getFiltered()
    wrap.innerHTML = ''
    if (!scanned.length) {
      wrap.innerHTML = '<div class="empty">点击「扫描当前页」采集已加载视频</div>'
      $('countText').textContent = '未扫描'
      return
    }
    $('countText').textContent = `显示 ${filtered.length} 条 · 已勾选 ${selected.size}`
    if (!filtered.length) {
      wrap.innerHTML = '<div class="empty">无匹配视频</div>'
      return
    }
    filtered.forEach((it) => {
      const k = keyOf(it)
      const row = document.createElement('label')
      row.className = 'item'
      const cb = document.createElement('input')
      cb.type = 'checkbox'
      cb.checked = selected.has(k)
      cb.addEventListener('change', () => {
        if (cb.checked) selected.add(k)
        else selected.delete(k)
        $('countText').textContent = `显示 ${filtered.length} 条 · 已勾选 ${selected.size}`
      })
      const img = document.createElement('img')
      img.className = 'thumb'
      if (it.cover) img.src = it.cover
      img.referrerPolicy = 'no-referrer'
      const meta = document.createElement('div')
      meta.className = 'meta'
      const vt = document.createElement('div')
      vt.className = 'vt'
      vt.textContent = it.title || it.itemId
      const vs = document.createElement('div')
      vs.className = 'vs'
      vs.textContent = `[${PLAT_LABEL[it.platform] || it.platform}] ${it.author || '未知作者'}`
      meta.appendChild(vt)
      meta.appendChild(vs)
      row.appendChild(cb)
      row.appendChild(img)
      row.appendChild(meta)
      wrap.appendChild(row)
    })
  }

  // Draggable floating ball (distinguish click vs drag)
  const fab = $('fab')
  let dragging = false, moved = false, startX = 0, startY = 0, origRight = 22, origBottom = 96
  fab.addEventListener('pointerdown', (e) => {
    dragging = true
    moved = false
    startX = e.clientX
    startY = e.clientY
    const rect = fab.getBoundingClientRect()
    origRight = window.innerWidth - rect.right
    origBottom = window.innerHeight - rect.bottom
    fab.setPointerCapture(e.pointerId)
  })
  fab.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true
    if (!moved) return
    const r = Math.max(8, Math.min(window.innerWidth - 54, origRight - dx))
    const b = Math.max(8, Math.min(window.innerHeight - 54, origBottom - dy))
    fab.style.right = `${r}px`
    fab.style.bottom = `${b}px`
    $('drawer').style.right = `${Math.max(8, Math.min(window.innerWidth - 418, r))}px`
    $('drawer').style.bottom = `${Math.min(window.innerHeight - 120, b + 56)}px`
  })
  fab.addEventListener('pointerup', () => {
    if (!dragging) return
    dragging = false
    if (!moved) {
      const opening = !$('drawer').classList.contains('open')
      $('drawer').classList.toggle('open', opening)
      if (opening) void syncCodes()
    }
  })

  $('close').addEventListener('click', () => $('drawer').classList.remove('open'))
  $('search').addEventListener('input', renderList)
  $('selAll').addEventListener('click', () => { getFiltered().forEach((it) => selected.add(keyOf(it))); renderList() })
  $('selInv').addEventListener('click', () => { getFiltered().forEach((it) => { const k = keyOf(it); selected.has(k) ? selected.delete(k) : selected.add(k) }); renderList() })
  $('selNone').addEventListener('click', () => { getFiltered().forEach((it) => selected.delete(keyOf(it))); renderList() })
  $('copyCode').addEventListener('click', (e) => copyText(lastCode, e.currentTarget))
  $('copyList').addEventListener('click', (e) => copyText(listUrl(lastCode), e.currentTarget))

  $('scan').addEventListener('click', () => {
    scanned = scrapeDOM()
    activeAuthor = ''
    selected = new Set(scanned.map(keyOf))
    renderChips()
    renderList()
    setBanner(scanned.length ? `已扫描到 ${scanned.length} 条当前页面视频` : '当前页未检测到视频卡片', scanned.length ? 'ok' : 'warn')
  })

  $('submit').addEventListener('click', async () => {
    const chosen = scanned.filter((it) => selected.has(keyOf(it)))
    if (!chosen.length) { setBanner('请先扫描并勾选视频', 'warn'); return }
    const isCreate = $('actionType').value === 'create'
    const code = isCreate ? '' : $('targetCode').value.trim().toUpperCase()
    if (!isCreate && !code) { setBanner('无短码时请选择「新建私人池」', 'warn'); return }
    const mode = $('submitMode').value
    const label = $('label').value.trim()
    const deviceFp = await getDeviceFP()
    setBanner('正在投稿…')
    try {
      const resp = await fetch(`${apiBase}/feed/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code || undefined, deviceFp, label, mode, items: chosen }),
      })
      const data = await resp.json().catch(() => ({}))
      if (!resp.ok) { setBanner(`投稿失败 (${resp.status})：${data.message || data.error || '未知错误'}`, 'err'); return }
      const { myCodes = [] } = await chrome.storage.local.get(['myCodes'])
      const next = [{ code: data.code, label, count: data.count, version: data.version }, ...myCodes.filter((x) => x.code !== data.code)].slice(0, 10)
      await chrome.storage.local.set({ myCodes: next, activeCode: data.code })
      $('badge').textContent = `私人池 ${next.length} / 3`
      $('targetCode').value = data.code
      $('actionType').value = 'update'
      showCopy(data.code)
      setBanner(`投稿成功：${data.code} · 共 ${data.count} / 500 条`, 'ok')
    } catch (e) {
      setBanner(`请求异常：${e.message}`, 'err')
    }
  })
})()
