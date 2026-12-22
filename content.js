(() => {
  if (window.__parseopsVrcFloatLoaded) return
  window.__parseopsVrcFloatLoaded = true

  const host = document.createElement('div')
  host.id = 'parseops-vrc-float-root'
  document.documentElement.appendChild(host)
  const shadow = host.attachShadow({ mode: 'open' })

  shadow.innerHTML = `
    <style>
      :host { all: initial; color-scheme: dark; }
      * {
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        color-scheme: dark;
        scrollbar-width: thin;
        scrollbar-color: #27272a #09090b;
      }
      *::-webkit-scrollbar { width: 6px; height: 5px; }
      *::-webkit-scrollbar-track { background: #09090b; }
      *::-webkit-scrollbar-thumb { background: #27272a; border-radius: 999px; }
      *::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
      *::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
      *::-webkit-scrollbar-corner { background: #09090b; }

      .fab {
        position: fixed;
        right: 22px;
        bottom: 96px;
        z-index: 2147483647;
        width: 46px;
        height: 46px;
        border-radius: 999px;
        border: 1px solid #3f3f46;
        background: rgba(5,5,7,0.95);
        backdrop-filter: blur(12px);
        color: #fafafa;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.04em;
        cursor: grab;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 12px 32px rgba(0,0,0,0.75);
        user-select: none;
        transition: transform 0.15s ease, border-color 0.15s ease;
      }
      .fab:hover { transform: scale(1.06); border-color: #fafafa; }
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
        width: 430px;
        max-height: min(680px, calc(100vh - 180px));
        display: none;
        flex-direction: column;
        border-radius: 14px;
        border: 1px solid #27272a;
        background: #050507;
        color: #fafafa;
        box-shadow: 0 28px 70px rgba(0,0,0,0.85);
        overflow: hidden;
      }
      .drawer.open { display: flex; }
      .hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        border-bottom: 1px solid #1f1f23;
        background: #050507;
      }
      .hd-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
      .badge {
        padding: 2px 8px;
        font-size: 11px;
        color: #a1a1aa;
        background: #141417;
        border: 1px solid #27272a;
        border-radius: 999px;
        font-variant-numeric: tabular-nums;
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
      .close:hover { color: #fafafa; }

      .tabs {
        display: flex;
        gap: 18px;
        padding: 0 14px;
        border-bottom: 1px solid #1f1f23;
        background: #050507;
      }
      .tab {
        position: relative;
        padding: 9px 2px;
        background: transparent;
        border: 0;
        color: #71717a;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
      }
      .tab:hover { color: #a1a1aa; }
      .tab.active { color: #fafafa; }
      .tab.active::after {
        content: "";
        position: absolute;
        left: 0; right: 0; bottom: -1px;
        height: 2px;
        background: #fafafa;
      }

      .body { padding: 12px 14px; overflow-y: auto; flex: 1; background: #050507; }
      .panel { display: none; }
      .panel.active { display: block; }

      .now-card {
        margin-bottom: 10px;
        padding: 9px 11px;
        border-radius: 9px;
        border: 1px solid #27272a;
        background: #0c0c0e;
      }
      .now-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
      .now-label { font-size: 11px; color: #34d399; font-weight: 600; display: flex; align-items: center; gap: 5px; }
      .now-time { font-size: 11px; color: #a1a1aa; font-family: ui-monospace, Menlo, monospace; }
      .now-title { font-size: 12px; color: #fafafa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 6px; }
      .prog { height: 3px; border-radius: 999px; background: #1f1f23; overflow: hidden; margin-bottom: 8px; }
      .prog > i { display: block; height: 100%; background: #fafafa; width: 0%; transition: width 0.3s linear; }
      .now-actions { display: flex; gap: 6px; }

      .banner {
        display: none;
        margin-bottom: 10px;
        padding: 7px 10px;
        border-radius: 8px;
        font-size: 12px;
        border: 1px solid #27272a;
        background: #0c0c0e;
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
        background: #0c0c0e;
        color: #fafafa;
        font-size: 12px;
        outline: none;
      }
      input:focus, select:focus { border-color: #52525b; }
      select option { background: #09090b; color: #fafafa; }

      .btn {
        padding: 7px 11px;
        border-radius: 7px;
        border: 1px solid #27272a;
        background: #141417;
        color: #fafafa;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
      }
      .btn:hover { background: #1f1f23; border-color: #3f3f46; }
      .btn.primary { width: 100%; background: #fafafa; color: #050507; border-color: #fafafa; font-weight: 600; padding: 9px; }
      .btn.primary:hover { background: #e4e4e7; }
      .btn.ghost { padding: 4px 8px; font-size: 11px; background: transparent; border-color: #27272a; color: #a1a1aa; }
      .btn.ghost:hover { color: #fafafa; border-color: #3f3f46; }
      .btn.danger { padding: 4px 8px; font-size: 11px; background: transparent; border-color: #7f1d1d; color: #f87171; }
      .btn.danger:hover { background: #1c0909; }

      .chips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 6px; }
      .chip {
        flex: 0 0 auto;
        padding: 3px 9px;
        font-size: 11px;
        border-radius: 999px;
        border: 1px solid #27272a;
        background: #0c0c0e;
        color: #a1a1aa;
        cursor: pointer;
      }
      .chip.active { background: #fafafa; color: #050507; border-color: #fafafa; font-weight: 600; }

      .list-meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-size: 11px; color: #71717a; }
      .list {
        max-height: 220px;
        overflow-y: auto;
        border: 1px solid #1f1f23;
        border-radius: 9px;
        background: #09090b;
        margin-bottom: 10px;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 7px 9px;
        border-bottom: 1px solid #18181b;
        cursor: pointer;
      }
      .item:last-child { border-bottom: 0; }
      .item:hover { background: #141417; }
      .item.playing { background: #141a18; }
      .item input { width: 14px; height: 14px; margin: 0; accent-color: #fafafa; flex-shrink: 0; }
      .thumb { width: 56px; height: 34px; border-radius: 4px; object-fit: cover; background: #18181b; flex-shrink: 0; }
      .meta { min-width: 0; flex: 1; }
      .vt { font-size: 12px; color: #fafafa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vs { font-size: 11px; color: #71717a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }

      .copy-box {
        display: none;
        margin-top: 10px;
        padding: 9px;
        border-radius: 8px;
        border: 1px solid #27272a;
        background: #0c0c0e;
      }
      .copy-box.show { display: block; }
      .copy-url { font-size: 11px; color: #a1a1aa; word-break: break-all; white-space: pre-wrap; margin-bottom: 7px; font-family: ui-monospace, Menlo, monospace; line-height: 1.5; }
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
      <div class="tabs">
        <button class="tab active" data-tab="collect">采集投稿</button>
        <button class="tab" data-tab="saved">已存私人池</button>
      </div>
      <div class="body">
        <div id="nowCard" class="now-card">
          <div class="now-top">
            <span id="nowLabel" class="now-label">● 播放状态</span>
            <span id="nowTime" class="now-time">00:00 / 00:00</span>
          </div>
          <div id="nowTitle" class="now-title">当前页面暂无正在播放的视频</div>
          <div class="prog"><i id="nowBar"></i></div>
          <div class="now-actions">
            <button id="btnJumpLast" class="btn ghost">跳转上次观看</button>
            <button id="btnRemoveCurrent" class="btn danger" style="display:none;">从私人池移除当前</button>
          </div>
        </div>

        <div id="banner" class="banner"></div>

        <div id="panel-collect" class="panel active">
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
              <button id="copyList" class="btn">复制世界列表链接</button>
              <button id="copyHls" class="btn">复制通用播放链接</button>
            </div>
          </div>
        </div>

        <div id="panel-saved" class="panel">
          <div class="list-meta" style="margin-bottom:8px;">
            <span id="savedMeta">未加载私人池列表</span>
            <button id="btnRefreshSaved" class="btn ghost">刷新</button>
          </div>
          <div id="savedList" class="list" style="max-height:360px;"><div class="empty">暂无已保存视频</div></div>
        </div>
      </div>
    </div>
  `

  const $ = (id) => shadow.getElementById(id)
  const PLAT_LABEL = { douyin: '抖音', bilibili: 'B站', acfun: 'A站' }
  let scanned = []
  let savedItems = []
  let selected = new Set()
  let activeAuthor = ''
  let activeCode = ''
  let lastCode = ''
  let lastPlaying = null
  let apiBase = 'https://api.kipfel.link'

  const fmtTime = (sec) => {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00'
    const s = Math.floor(sec)
    const m = Math.floor(s / 60)
    const r = s % 60
    const h = Math.floor(m / 60)
    if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(r).padStart(2, '0')}`
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
  }

  const canonicalUrl = (platform, itemId) => {
    if (platform === 'douyin') return `https://www.douyin.com/video/${itemId}`
    if (platform === 'bilibili') return `https://www.bilibili.com/video/${itemId}`
    if (platform === 'acfun') return `https://www.acfun.cn/v/${itemId}`
    return ''
  }

  const detectCurrentVideo = () => {
    const h = location.hostname
    const p = location.pathname
    if (h.includes('douyin.com')) {
      const m = p.match(/\/video\/(\d{6,25})/)
      if (m) return { platform: 'douyin', itemId: m[1], title: document.title.replace(/\s*-\s*抖音.*$/, '').trim() }
    } else if (h.includes('bilibili.com')) {
      const m = p.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
      if (m) return { platform: 'bilibili', itemId: m[1], title: document.title.replace(/_哔哩哔哩.*$/, '').trim() }
    } else if (h.includes('acfun.cn')) {
      const m = p.match(/\/v\/(ac\d{1,15})/)
      if (m) return { platform: 'acfun', itemId: m[1], title: document.title.replace(/\s*-\s*AcFun.*$/, '').trim() }
    }
    return null
  }

  const setBanner = (msg, kind = '') => {
    const el = $('banner')
    if (!msg) { el.className = 'banner'; el.textContent = ''; return }
    el.textContent = msg
    el.className = `banner show ${kind}`.trim()
  }

  const keyOf = (it) => `${it.platform}:${it.itemId}`
  const listUrl = (code) => `${apiBase}/feed/list?code=${encodeURIComponent(code)}`
  const hlsUrl = (code) => `${apiBase}/hls/${encodeURIComponent(code)}.m3u8`

  const copyText = async (txt, btn) => {
    if (!txt) return
    try { await navigator.clipboard.writeText(txt) } catch { /* noop */ }
    if (btn) {
      const old = btn.textContent
      btn.textContent = '已复制'
      setTimeout(() => { btn.textContent = old }, 1200)
    }
  }

  // Proxy requests through MV3 background service worker to avoid webpage CORS blocking.
  const bgFetch = (url, options = {}) =>
    new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          type: 'FEED_FETCH',
          url,
          method: options.method || 'GET',
          headers: options.headers || {},
          body: options.body,
        },
        (res) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message))
            return
          }
          if (!res) {
            reject(new Error('插件后台无响应，请在扩展页刷新插件后重试'))
            return
          }
          if (res.error && !res.status) {
            reject(new Error(res.error))
            return
          }
          resolve({
            ok: Boolean(res.ok),
            status: res.status || 0,
            text: async () => res.text || '',
            json: async () => JSON.parse(res.text || '{}'),
          })
        },
      )
    })

  const showCopy = (code) => {
    if (!code) { $('copyBox').classList.remove('show'); return }
    lastCode = code
    $('copyPreview').textContent = `世界列表: ${listUrl(code)}\n通用播放: ${hlsUrl(code)}`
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

  async function removeItemFromPool(platform, itemId) {
    if (!activeCode) { setBanner('当前没有活跃私人池', 'warn'); return }
    const deviceFp = await getDeviceFP()
    try {
      const resp = await bgFetch(`${apiBase}/feed/code/${encodeURIComponent(activeCode)}/items/${encodeURIComponent(platform)}/${encodeURIComponent(itemId)}?deviceFp=${encodeURIComponent(deviceFp)}`, {
        method: 'DELETE',
      })
      const data = await resp.json().catch(() => ({}))
      if (!resp.ok) {
        setBanner(`移除失败 (${resp.status})：${data.message || data.error || '无权限或不存在'}`, 'err')
        return
      }
      setBanner(`已从私人池 ${activeCode} 移除该视频`, 'ok')
      await loadSavedItems()
    } catch (e) {
      setBanner(`移除异常：${e.message}`, 'err')
    }
  }

  async function loadSavedItems() {
    if (!activeCode) {
      savedItems = []
      renderSavedList()
      return
    }
    try {
      const resp = await bgFetch(`${apiBase}/feed/list?code=${encodeURIComponent(activeCode)}`)
      if (!resp.ok) { savedItems = []; renderSavedList(); return }
      const text = await resp.text()
      const parts = text.split('\x1e')
      if (parts.length < 2 || !parts[1]) { savedItems = []; renderSavedList(); return }
      const hdr = parts[0].split('\x1f')
      const count = parseInt(hdr[2] || '0', 10)
      const stride = parseInt(hdr[3] || '8', 10)
      const fields = parts[1].split('\x1f')
      const out = []
      for (let i = 0; i < count; i++) {
        const b = i * stride
        if (b + 6 >= fields.length) break
        out.push({
          slotIndex: fields[b],
          platform: fields[b + 1],
          itemId: fields[b + 2],
          duration: Number(fields[b + 3] || 0),
          playCount: Number(fields[b + 4] || 0),
          author: fields[b + 5] || '',
          title: fields[b + 6] || '',
          cover: fields[b + 7] || '',
        })
      }
      savedItems = out
      renderSavedList()
    } catch {
      savedItems = []
      renderSavedList()
    }
  }

  function renderSavedList() {
    const wrap = $('savedList')
    wrap.innerHTML = ''
    $('savedMeta').textContent = activeCode ? `短码 ${activeCode} · 共 ${savedItems.length} / 500 条` : '无活跃私人池'
    if (!savedItems.length) {
      wrap.innerHTML = '<div class="empty">当前私人池暂无已存视频</div>'
      return
    }
    const cur = detectCurrentVideo()
    savedItems.forEach((it, idx) => {
      const isCur = cur && cur.platform === it.platform && cur.itemId === it.itemId
      const row = document.createElement('div')
      row.className = `item ${isCur ? 'playing' : ''}`
      const img = document.createElement('img')
      img.className = 'thumb'
      if (it.cover) img.src = it.cover
      img.referrerPolicy = 'no-referrer'
      const meta = document.createElement('div')
      meta.className = 'meta'
      const vt = document.createElement('div')
      vt.className = 'vt'
      vt.textContent = `${idx + 1}. ${it.title || it.itemId}`
      const vs = document.createElement('div')
      vs.className = 'vs'
      vs.textContent = `[${PLAT_LABEL[it.platform] || it.platform}] ${it.author || '未知'} · 播放 ${it.playCount}`
      meta.appendChild(vt)
      meta.appendChild(vs)

      const goBtn = document.createElement('button')
      goBtn.className = 'btn ghost'
      goBtn.textContent = '跳转'
      goBtn.addEventListener('click', () => {
        const u = canonicalUrl(it.platform, it.itemId)
        if (u) location.href = u
      })

      const delBtn = document.createElement('button')
      delBtn.className = 'btn danger'
      delBtn.textContent = '删'
      delBtn.addEventListener('click', () => void removeItemFromPool(it.platform, it.itemId))

      row.appendChild(img)
      row.appendChild(meta)
      row.appendChild(goBtn)
      row.appendChild(delBtn)
      wrap.appendChild(row)
    })
  }

  async function syncCodes() {
    const { myCodes = [], activeCode: savedActive = '', apiBase: savedBase, lastPlaying: savedLast } =
      await chrome.storage.local.get(['myCodes', 'activeCode', 'apiBase', 'lastPlaying'])
    if (savedBase) apiBase = savedBase.replace(/\/+$/, '')
    if (savedLast) lastPlaying = savedLast
    const deviceFp = await getDeviceFP()
    const kept = []
    for (const c of myCodes) {
      try {
        const resp = await bgFetch(`${apiBase}/feed/code/${encodeURIComponent(c.code)}?deviceFp=${encodeURIComponent(deviceFp)}`)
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
    activeCode = kept.some((x) => x.code === savedActive) ? savedActive : (kept[0]?.code || '')
    await chrome.storage.local.set({ myCodes: kept, activeCode })
    $('badge').textContent = `私人池 ${kept.length} / 3`
    if (activeCode) {
      $('targetCode').value = activeCode
      $('actionType').value = 'update'
      showCopy(activeCode)
      await loadSavedItems()
    } else {
      $('targetCode').value = ''
      $('actionType').value = 'create'
      showCopy('')
      savedItems = []
      renderSavedList()
    }
  }

  // Clean title extractor (avoids Bilibili overlay text like 添加至稍后再看 / 正在缓冲 / 播放量)
  function cleanTitleText(raw) {
    return (raw || '')
      .replace(/添加至稍后再看/g, '')
      .replace(/正在缓冲\.\.\./g, '')
      .replace(/\d{1,2}:\d{2}\s*\/\s*\d{1,2}:\d{2}/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120)
  }

  function scrapeDOM() {
    const h = location.hostname
    const seen = new Set()
    const items = []
    const add = (platform, itemId, title, author, cover) => {
      const k = `${platform}:${itemId}`
      if (!platform || !itemId || seen.has(k)) return
      seen.add(k)
      items.push({
        platform,
        itemId,
        title: cleanTitleText(title) || itemId,
        author: (author || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        cover: /^https?:\/\//i.test(cover || '') ? String(cover).trim().slice(0, 512) : '',
        duration: 0,
        popularity: 0,
      })
    }
    const guessTitle = (a, img) => {
      const card = a.closest('li, article, .bili-video-card, .feed-card, .video-card, .item, [data-e2e]')
      const tEl = card?.querySelector('.bili-video-card__info--tit a, .bili-video-card__info--tit, h3, [title]')
      const candidate = a.getAttribute('title') || tEl?.getAttribute?.('title') || tEl?.textContent || img?.alt || ''
      return cleanTitleText(candidate)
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
        add('douyin', mm[1], guessTitle(a, img), guessAuthor(a), img?.src || '')
      })
    } else if (h.includes('bilibili.com')) {
      const m = location.pathname.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
      if (m) add('bilibili', m[1], document.title.replace(/_哔哩哔哩.*$/, ''), document.querySelector('.up-name')?.textContent || '', '')
      document.querySelectorAll('a[href*="/video/"]').forEach((a) => {
        const mm = a.getAttribute('href')?.match(/\/video\/(BV[0-9A-Za-z]{10}|av\d{1,15})/)
        if (!mm) return
        const img = a.querySelector('img')
        add('bilibili', mm[1], guessTitle(a, img), guessAuthor(a), img?.src || '')
      })
    } else if (h.includes('acfun.cn')) {
      const m = location.pathname.match(/\/v\/(ac\d{1,15})/)
      if (m) add('acfun', m[1], document.title.replace(/\s*-\s*AcFun.*$/, ''), document.querySelector('.up-name')?.textContent || '', '')
      document.querySelectorAll('a[href*="/v/ac"]').forEach((a) => {
        const mm = a.getAttribute('href')?.match(/\/v\/(ac\d{1,15})/)
        if (!mm) return
        const img = a.querySelector('img')
        add('acfun', mm[1], guessTitle(a, img), guessAuthor(a), img?.src || '')
      })
    }
    return items.slice(0, 100)
  }

  // Live playback tracker (updates every 1s & persists lastPlaying)
  let currentPlayingRef = null
  const updateNowPlaying = () => {
    const cur = detectCurrentVideo()
    const vid = document.querySelector('video')
    const curTime = vid ? vid.currentTime || 0 : 0
    const dur = vid ? vid.duration || 0 : 0
    if (cur) {
      currentPlayingRef = cur
      const idx = savedItems.findIndex((x) => x.platform === cur.platform && x.itemId === cur.itemId)
      const posText = idx >= 0 ? `正在播放 · 第 ${idx + 1} / ${savedItems.length} 条` : '正在播放（未在当前私人池）'
      $('nowLabel').textContent = `● ${posText}`
      $('nowTitle').textContent = cur.title || cur.itemId
      $('nowTime').textContent = `${fmtTime(curTime)} / ${fmtTime(dur)}`
      $('nowBar').style.width = dur > 0 ? `${Math.min(100, (curTime / dur) * 100)}%` : '0%'
      $('btnRemoveCurrent').style.display = idx >= 0 ? 'inline-block' : 'none'
      const record = { platform: cur.platform, itemId: cur.itemId, title: cur.title, url: location.href, currentTime: curTime, duration: dur, updatedAt: Date.now() }
      lastPlaying = record
      void chrome.storage.local.set({ lastPlaying: record })
    } else if (lastPlaying) {
      currentPlayingRef = null
      $('nowLabel').textContent = '○ 上次观看'
      $('nowTitle').textContent = lastPlaying.title || lastPlaying.itemId
      $('nowTime').textContent = `${fmtTime(lastPlaying.currentTime)} / ${fmtTime(lastPlaying.duration)}`
      $('nowBar').style.width = lastPlaying.duration > 0 ? `${Math.min(100, (lastPlaying.currentTime / lastPlaying.duration) * 100)}%` : '0%'
      $('btnRemoveCurrent').style.display = 'none'
    } else {
      currentPlayingRef = null
      $('nowLabel').textContent = '○ 播放状态'
      $('nowTitle').textContent = '当前页面暂无正在播放的视频'
      $('nowTime').textContent = '00:00 / 00:00'
      $('nowBar').style.width = '0%'
      $('btnRemoveCurrent').style.display = 'none'
    }
  }
  setInterval(updateNowPlaying, 1000)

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

  // Tabs
  shadow.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      shadow.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'))
      shadow.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'))
      btn.classList.add('active')
      $(`panel-${btn.dataset.tab}`).classList.add('active')
      if (btn.dataset.tab === 'saved') void loadSavedItems()
    })
  })

  // Draggable floating ball
  const fab = $('fab')
  let dragging = false, moved = false, startX = 0, startY = 0, origRight = 22, origBottom = 96
  fab.addEventListener('pointerdown', (e) => {
    dragging = true; moved = false; startX = e.clientX; startY = e.clientY
    const rect = fab.getBoundingClientRect()
    origRight = window.innerWidth - rect.right
    origBottom = window.innerHeight - rect.bottom
    fab.setPointerCapture(e.pointerId)
  })
  fab.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dx = e.clientX - startX, dy = e.clientY - startY
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true
    if (!moved) return
    const r = Math.max(8, Math.min(window.innerWidth - 54, origRight - dx))
    const b = Math.max(8, Math.min(window.innerHeight - 54, origBottom - dy))
    fab.style.right = `${r}px`
    fab.style.bottom = `${b}px`
    $('drawer').style.right = `${Math.max(8, Math.min(window.innerWidth - 438, r))}px`
    $('drawer').style.bottom = `${Math.min(window.innerHeight - 120, b + 56)}px`
  })
  fab.addEventListener('pointerup', () => {
    if (!dragging) return
    dragging = false
    if (!moved) {
      const opening = !$('drawer').classList.contains('open')
      $('drawer').classList.toggle('open', opening)
      if (opening) { void syncCodes(); updateNowPlaying() }
    }
  })

  $('close').addEventListener('click', () => $('drawer').classList.remove('open'))
  $('search').addEventListener('input', renderList)
  $('selAll').addEventListener('click', () => { getFiltered().forEach((it) => selected.add(keyOf(it))); renderList() })
  $('selInv').addEventListener('click', () => { getFiltered().forEach((it) => { const k = keyOf(it); selected.has(k) ? selected.delete(k) : selected.add(k) }); renderList() })
  $('selNone').addEventListener('click', () => { getFiltered().forEach((it) => selected.delete(keyOf(it))); renderList() })
  $('copyCode').addEventListener('click', (e) => copyText(lastCode, e.currentTarget))
  $('copyList').addEventListener('click', (e) => copyText(listUrl(lastCode), e.currentTarget))
  $('copyHls').addEventListener('click', (e) => copyText(hlsUrl(lastCode), e.currentTarget))
  $('btnRefreshSaved').addEventListener('click', () => void loadSavedItems())

  $('btnJumpLast').addEventListener('click', () => {
    if (lastPlaying?.url) location.href = lastPlaying.url
    else setBanner('暂无上次观看记录', 'warn')
  })
  $('btnRemoveCurrent').addEventListener('click', () => {
    if (currentPlayingRef) void removeItemFromPool(currentPlayingRef.platform, currentPlayingRef.itemId)
  })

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
      const resp = await bgFetch(`${apiBase}/feed/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code || undefined, deviceFp, label, mode, items: chosen }),
      })
      const data = await resp.json().catch(() => ({}))
      if (!resp.ok) { setBanner(`投稿失败 (${resp.status})：${data.message || data.error || '未知错误'}`, 'err'); return }
      const { myCodes = [] } = await chrome.storage.local.get(['myCodes'])
      const next = [{ code: data.code, label, count: data.count, version: data.version }, ...myCodes.filter((x) => x.code !== data.code)].slice(0, 10)
      activeCode = data.code
      await chrome.storage.local.set({ myCodes: next, activeCode })
      $('badge').textContent = `私人池 ${next.length} / 3`
      $('targetCode').value = data.code
      $('actionType').value = 'update'
      showCopy(data.code)
      await loadSavedItems()
      setBanner(`投稿成功：${data.code} · 共 ${data.count} / 500 条`, 'ok')
    } catch (e) {
      setBanner(`请求异常：${e.message}`, 'err')
    }
  })
})()
