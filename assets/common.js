(function () {
  'use strict';

  /* === Sticky Nav === */
  var sentinel = document.getElementById('mkNavSentinel');
  var navWrap = document.getElementById('mkNavWrap');
  var spacer = null;
  if (sentinel && navWrap) {
    var navObs = new IntersectionObserver(function (e) {
      var stuck = !e[0].isIntersecting;
      navWrap.classList.toggle('fixed', stuck);
      if (stuck && !spacer) {
        spacer = document.createElement('div');
        spacer.style.height = navWrap.offsetHeight + 'px';
        navWrap.parentNode.insertBefore(spacer, navWrap.nextSibling);
      } else if (!stuck && spacer) {
        spacer.remove();
        spacer = null;
      }
    }, { threshold: [0] });
    navObs.observe(sentinel);
  }

  /* === Scroll Animations === */
  var animObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        animObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-up').forEach(function (el) { animObserver.observe(el); });

  /* === Auto-observe dynamically added .fade-up elements === */
  var fadeUpMo = new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(function (node) {
        if (node.nodeType !== 1) return;
        if (node.classList && node.classList.contains('fade-up')) animObserver.observe(node);
        if (node.querySelectorAll) {
          node.querySelectorAll('.fade-up').forEach(function (el) { animObserver.observe(el); });
        }
      });
    });
  });
  fadeUpMo.observe(document.body, { childList: true, subtree: true });

  /* === Theme Switching === */
  var html = document.documentElement;
  var themeBtn = document.getElementById('mkThemeToggle');
  var themeDock = document.getElementById('mkThemeDock');

  if (html && themeBtn && themeDock) {
    var themeIcons = { black: '■', white: '□', elysia: '◇', rei: '▽' };
    var isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    var qToggle = 'white';

    function setTheme(t) {
      html.setAttribute('data-theme', t);
      localStorage.setItem('mk-theme', t);
      themeBtn.textContent = themeIcons[t] || '■';
      document.querySelectorAll('.mk-themedock-item').forEach(function (el) {
        el.classList.toggle('active', el.dataset.theme === t);
      });
      qToggle = (t === 'black') ? 'white' : 'black';
    }

    var saved = localStorage.getItem('mk-theme') || 'black';
    setTheme(saved);

    document.querySelectorAll('.mk-themedock-item').forEach(function (el) {
      el.addEventListener('click', function () {
        setTheme(el.dataset.theme);
        themeDock.classList.remove('visible');
      });
    });

    themeBtn.addEventListener('click', function () {
      if (isTouch) {
        themeDock.classList.toggle('visible');
      } else {
        setTheme(qToggle);
        themeDock.classList.remove('visible');
      }
    });

    if (!isTouch) {
      var dockTimer;
      function showDock() { clearTimeout(dockTimer); themeDock.classList.add('visible'); }
      function hideDock() { dockTimer = setTimeout(function () { themeDock.classList.remove('visible'); }, 100); }
      themeBtn.addEventListener('mouseenter', showDock);
      themeBtn.addEventListener('mouseleave', hideDock);
      themeDock.addEventListener('mouseenter', showDock);
      themeDock.addEventListener('mouseleave', hideDock);
    }

    document.addEventListener('click', function (e) {
      if (!themeDock.contains(e.target) && e.target !== themeBtn) themeDock.classList.remove('visible');
    });
  }

  /* === Back to Top === */
  var topBtn = document.getElementById('mkBackToTop');
  if (topBtn) {
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    var topObs = new IntersectionObserver(function (e) {
      topBtn.classList.toggle('show', !e[0].isIntersecting);
    }, { threshold: [0] });
    var sentinelEl = document.getElementById('mkNavSentinel');
    if (sentinelEl) topObs.observe(sentinelEl);
  }

  /* === WebP Detection + Auto-switch === */
  (function () {
    var img = new Image();
    img.onload = function () {
      document.querySelectorAll('img[src$=".png"]').forEach(function (el) {
        var png = el.getAttribute('src');
        el.setAttribute('src', png.replace(/\.png$/, '.webp'));
        el.addEventListener('error', function () { this.setAttribute('src', png); });
      });
    };
    img.src = 'data:image/webp;base64,UklGRi4AAABXRUJQVlA4TCEAAAAvAUAAEB8wAiMwAgSSNtse/cXjxyCCmrYNWPwmHRsB8wAZ';
  })();

  /* === Global Search: inject box + results, load search.js === */
  (function () {
    // 1) 若无搜索表单，则注入到第一个 .mk-nav 中
    var nav = document.querySelector('.mk-nav');
    if (nav && !nav.querySelector('.mk-search-form')) {
      var form = document.createElement('form');
      form.className = 'mk-search-form';
      form.setAttribute('role', 'search');
      form.setAttribute('action', '#');   // 前端内联搜索，不跳转
      form.setAttribute('method', 'GET');
      var btn = document.createElement('button');
      btn.className = 'mk-search-button';
      btn.type = 'submit';
      btn.textContent = '搜索';
      var input = document.createElement('input');
      input.className = 'mk-search-input';
      input.name = 'q';
      input.type = 'text';
      input.placeholder = '搜索…';
      input.setAttribute('aria-label', '搜索框');
      input.setAttribute('autocomplete', 'off');
      form.appendChild(btn);
      form.appendChild(input);
      nav.appendChild(form);
    }
    // 2) 确保搜索结果容器存在（search.js 也会兜底创建）
    if (!document.getElementById('searchResults')) {
      var main = document.querySelector('.mk-container') || document.body;
      var sec = document.createElement('section');
      sec.id = 'searchResults';
      sec.className = 'mk-section mk-search-results';
      sec.style.display = 'none';
      main.appendChild(sec);
    }
    // 3) 加载 search.js
    var s = document.createElement('script');
    s.src = (function () {
      var base = document.currentScript && document.currentScript.src
        ? document.currentScript.src.replace(/[^/]*$/, '')
        : '';
      return base + 'search.js';
    })();
    (document.head || document.body).appendChild(s);
  })();

  /* === Code Block: Wrap + Header + Copy + Fold === */
  (function () {
    function buildActions(wrap, header, getText) {
      if (header.querySelector('.mk-code-actions')) return;
      var actions = document.createElement('div');
      actions.className = 'mk-code-actions';
      var copy = document.createElement('button');
      copy.className = 'mk-code-btn mk-code-btn-copy';
      copy.textContent = 'copy';
      copy.onclick = function (e) {
        e.stopPropagation();
        navigator.clipboard.writeText(getText()).then(function () {
          copy.textContent = 'copied!';
          copy.classList.add('copied');
          setTimeout(function () { copy.textContent = 'copy'; copy.classList.remove('copied'); }, 1500);
        });
      };
      var fold = document.createElement('button');
      fold.className = 'mk-code-btn mk-code-btn-fold';
      fold.textContent = '\u2191';
      fold.onclick = function (e) {
        e.stopPropagation();
        wrap.classList.toggle('collapsed');
        fold.textContent = wrap.classList.contains('collapsed') ? '\u2193' : '\u2191';
      };
      wrap.onclick = function () {
        if (wrap.classList.contains('collapsed')) {
          wrap.classList.remove('collapsed');
          fold.textContent = '\u2191';
        }
      };
      actions.append(copy, fold);
      header.appendChild(actions);
      return fold;
    }

    // 支持两种输入：裸 <pre>（无 wrap）与旧文章手写的 .mk-code-wrap + .mk-code-header
    document.querySelectorAll('.mk-post-content pre').forEach(function (pre) {
      var wrap = pre.parentNode;
      var header = null;

      if (wrap && wrap.classList && wrap.classList.contains('mk-code-wrap')) {
        header = wrap.querySelector('.mk-code-header');
      } else {
        wrap = document.createElement('div');
        wrap.className = 'mk-code-wrap';
        pre.parentNode.insertBefore(wrap, pre);
        wrap.appendChild(pre);
        header = document.createElement('div');
        header.className = 'mk-code-header';
        var lines = pre.textContent.split('\n').length;
        var info = document.createElement('span');
        info.className = 'mk-code-info';
        info.textContent = 'CODE // ' + lines + ' line' + (lines === 1 ? '' : 's');
        header.appendChild(info);
        wrap.prepend(header);
      }
      if (!header) return;

      var fold = buildActions(wrap, header, function () { return pre.textContent; });
      if (!fold) return;
      var lineCount = pre.textContent.split('\n').length;
      if (lineCount > 10) { wrap.classList.add('collapsed'); fold.textContent = '\u2193'; }
    });
  })();

  /* === Left Column: TOC + Related Posts (post pages) === */
  (function () {
    var toc = document.querySelector('.mk-toc');
    if (!toc) return;

    var TAG_W = { category: 1, knowledge: 3, tools: 2 };   // 与 graph.js 的连边权重一致
    var REF_BONUS = 5;
    var MAX_ITEMS = 3;

    var me = (typeof currentPost === 'function') ? currentPost() : null;
    var groups = me ? relatedGroups(me) : [];

    var aside = document.createElement('aside');
    aside.className = 'mk-sideleft';
    aside.id = 'mkSideLeft';
    toc.parentNode.insertBefore(aside, toc);
    aside.appendChild(toc);
    if (groups.length) aside.appendChild(buildRelated(groups));
    document.body.appendChild(aside);

    // 按 tag 分组：当前文章的每个 tag 各成一组，组内取最相关的 MAX_ITEMS 篇。
    // 分组键严格等于 tag 字符串（同义写法在 posts-data.js 里统一），不做模糊合并。
    function relatedGroups(post) {
      if (typeof POSTS_DATA === 'undefined' || !Array.isArray(POSTS_DATA)) return [];
      var mine = tagGroupMap(post);
      var myRefs = post.references || [];
      var myBack = (typeof BACKLINKS !== 'undefined' && BACKLINKS[post.id]) || [];
      var myTags = Object.keys(mine);

      var groups = [];
      myTags.forEach(function (tag) {
        var rows = [];
        POSTS_DATA.forEach(function (p) {
          if (p.id === post.id) return;
          var theirs = tagGroupMap(p);
          if (!theirs[tag]) return;
          var score = 0;
          myTags.forEach(function (t) {
            if (theirs[t]) score += TAG_W[theirs[t]] || 1;
          });
          var linked = myRefs.indexOf(p.id) !== -1 || myBack.indexOf(p.id) !== -1;
          if (linked) score += REF_BONUS;
          rows.push({ post: p, score: score, linked: linked });
        });
        if (!rows.length) return;
        rows.sort(function (a, b) {
          if (b.score !== a.score) return b.score - a.score;
          return dateKey(b.post.date).localeCompare(dateKey(a.post.date));
        });
        groups.push({
          tag: tag,
          total: rows.length,
          best: rows[0].score,
          items: rows.slice(0, MAX_ITEMS)
        });
      });

      // 组间按“组内最高相关度”降序；同分时文章多的靠前，再按标签名
      groups.sort(function (a, b) {
        if (b.best !== a.best) return b.best - a.best;
        if (b.total !== a.total) return b.total - a.total;
        return a.tag.localeCompare(b.tag);
      });
      return groups;
    }

    // 标签名 → 所属分组，同时兼容 group 为字符串的老数据
    function tagGroupMap(p) {
      var map = {};
      var tags = (p && p.tags) || {};
      ['category', 'knowledge', 'tools'].forEach(function (g) {
        [].concat(tags[g] || []).forEach(function (t) { if (!map[t]) map[t] = g; });
      });
      return map;
    }

    function dateKey(d) {
      return (d || '').replace(/ \/\/ /g, '-').split(' / ').join('-');
    }

    function buildRelated(groups) {
      var sec = document.createElement('section');
      sec.className = 'mk-relposts';

      var title = document.createElement('span');
      title.className = 'mk-relposts-title';
      title.textContent = '// RELATED';
      sec.appendChild(title);

      var body = document.createElement('div');
      body.className = 'mk-relposts-body';

      groups.forEach(function (g) {
        var group = document.createElement('div');
        group.className = 'mk-relposts-group';

        var head = document.createElement('a');
        head.className = 'mk-relposts-tag';
        head.href = '../tags/list.html?tag=' + encodeURIComponent(g.tag);
        head.title = g.total + ' 篇相关文章';
        head.textContent = '#' + g.tag;
        if (typeof TAG_COLORS !== 'undefined' && TAG_COLORS[g.tag]) {
          head.style.setProperty('--tag-color', '#' + TAG_COLORS[g.tag]);
        }
        var count = document.createElement('span');
        count.className = 'mk-relposts-count';
        count.textContent = '\u00b7' + g.items.length;
        head.appendChild(count);
        group.appendChild(head);

        var ul = document.createElement('ul');
        ul.className = 'mk-relposts-list';
        g.items.forEach(function (it) {
          var p = it.post;
          var li = document.createElement('li');
          var link = document.createElement('a');
          link.className = 'mk-relposts-link';
          link.href = '../' + p.url;
          link.title = p.title + (it.linked ? '（与本文有引用关系）' : '');
          link.textContent = (it.linked ? '\u2194 ' : '') + p.title;
          li.appendChild(link);
          ul.appendChild(li);
        });
        group.appendChild(ul);
        body.appendChild(group);
      });

      sec.appendChild(body);
      return sec;
    }
  })();

  /* === TOC Active Highlight (post pages) === */
  (function () {
    var toc = document.querySelector('.mk-toc');
    if (!toc) return;
    var links = toc.querySelectorAll('a');
    var targets = [];
    links.forEach(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) targets.push({ el: el, link: a });
    });
    if (!targets.length) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('active'); });
        var match = targets.find(function (t) { return t.el === e.target; });
        if (match) match.link.classList.add('active');
      });
    }, { threshold: 0.3, rootMargin: '-80px 0px -40% 0px' });
    targets.forEach(function (t) { obs.observe(t.el); });
  })();

  /* === Knowledge Graph: load vis-network + graph.js === */
  (function () {
    // base 必须在同步执行时取：DOMContentLoaded 回调里 document.currentScript 已是 null
    var base = (document.currentScript && document.currentScript.src
      ? document.currentScript.src.replace(/[^/]*$/, '')
      : '');
    function loadScript(src, onload) {
      var s = document.createElement('script');
      s.src = src;
      if (onload) s.onload = onload;
      document.body.appendChild(s);
    }
    function boot() {
      // 侧栏可能排在脚本标签之后（index.html / tags/list.html），必须 DOM 就绪后再取元素
      if (!document.getElementById('mkGraphSidebar') || !document.getElementById('graphContainer')) return;
      // graph.js 直接读取全局 POSTS_DATA（含 id/references 以渲染引用边）
      loadScript(base + 'vis-network.min.js', function () { loadScript(base + 'graph.js'); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  })();

  /* === Image Lightbox (zoom + pan) === */
  (function () {
    var overlay = document.createElement('div');
    overlay.className = 'img-lightbox';
    overlay.innerHTML = '<img class="lightbox-img" alt="enlarged">';
    var lightboxImg = overlay.querySelector('.lightbox-img');
    document.body.appendChild(overlay);

    var scale = 1, tx = 0, ty = 0;
    var isPanning = false, startX = 0, startY = 0, startTx = 0, startTy = 0;

    function reset() { scale = 1; tx = 0; ty = 0; applyTransform(); }
    function applyTransform() {
      lightboxImg.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    }

    function open(src) {
      lightboxImg.src = src;
      reset();
      overlay.classList.add('visible');
      document.body.classList.add('lightbox-open');
    }
    function close() {
      overlay.classList.remove('visible');
      document.body.classList.remove('lightbox-open');
      reset();
    }

    function doZoom(newScale, cx, cy) {
      var oldScale = scale;
      scale = Math.max(1, Math.min(10, newScale));
      if (cx !== undefined && cy !== undefined) {
        var imgRect = lightboxImg.getBoundingClientRect();
        var originX = cx - imgRect.left - imgRect.width / 2;
        var originY = cy - imgRect.top - imgRect.height / 2;
        tx = originX - (originX - tx) * (scale / oldScale);
        ty = originY - (originY - ty) * (scale / oldScale);
      }
      applyTransform();
    }

    document.querySelectorAll('.mk-post-content img').forEach(function (el) {
      el.style.cursor = 'zoom-in';
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        open(this.getAttribute('src'));
      });
    });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('visible')) close();
    });

    overlay.addEventListener('wheel', function (e) {
      if (!overlay.classList.contains('visible')) return;
      e.preventDefault();
      var dir = e.deltaY > 0 ? -1 : 1;
      doZoom(scale * (dir > 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY);
    }, { passive: false });

    lightboxImg.addEventListener('mousedown', function (e) {
      if (scale <= 1) return;
      isPanning = true;
      startX = e.clientX; startY = e.clientY;
      startTx = tx; startTy = ty;
      lightboxImg.classList.add('grabbing');
      e.preventDefault();
    });
    document.addEventListener('mousemove', function (e) {
      if (!isPanning) return;
      tx = startTx + (e.clientX - startX);
      ty = startTy + (e.clientY - startY);
      applyTransform();
    });
    document.addEventListener('mouseup', function () {
      if (isPanning) { isPanning = false; lightboxImg.classList.remove('grabbing'); }
    });

    var touches = [], lastDist = 0, lastCX = 0, lastCY = 0;
    overlay.addEventListener('touchstart', function (e) {
      if (!overlay.classList.contains('visible')) return;
      touches = Array.prototype.slice.call(e.touches);
      if (touches.length === 2) {
        e.preventDefault();
        var t1 = touches[0], t2 = touches[1];
        lastDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        lastCX = (t1.clientX + t2.clientX) / 2;
        lastCY = (t1.clientY + t2.clientY) / 2;
      } else if (touches.length === 1 && scale > 1) {
        startX = touches[0].clientX;
        startY = touches[0].clientY;
        startTx = tx; startTy = ty;
        isPanning = true;
      }
    }, { passive: false });
    overlay.addEventListener('touchmove', function (e) {
      if (!overlay.classList.contains('visible')) return;
      touches = Array.prototype.slice.call(e.touches);
      if (touches.length === 2) {
        e.preventDefault();
        var t1 = touches[0], t2 = touches[1];
        var dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        var cx = (t1.clientX + t2.clientX) / 2;
        var cy = (t1.clientY + t2.clientY) / 2;
        var newScale = Math.max(1, Math.min(10, scale * (dist / lastDist)));
        var imgRect = lightboxImg.getBoundingClientRect();
        var ox = cx - imgRect.left - imgRect.width / 2;
        var oy = cy - imgRect.top - imgRect.height / 2;
        var ratio = newScale / scale;
        tx = ox - (ox - tx) * ratio + (cx - lastCX);
        ty = oy - (oy - ty) * ratio + (cy - lastCY);
        scale = newScale;
        applyTransform();
        lastDist = dist; lastCX = cx; lastCY = cy;
      } else if (touches.length === 1 && scale > 1) {
        tx = startTx + (touches[0].clientX - startX);
        ty = startTy + (touches[0].clientY - startY);
        applyTransform();
      }
    }, { passive: false });
    overlay.addEventListener('touchend', function () { isPanning = false; });
  })();

  /* === AI Assistant: inject DOM + load ai-assistant.js === */
  (function () {
    if (document.getElementById('mkAiAssistant')) return;

    var root = document.createElement('div');
    root.id = 'mkAiAssistant';
    root.className = 'mk-ai-assistant';
    root.style.cssText = 'position:fixed;bottom:24px;left:24px;z-index:10000;will-change:transform';
    root.innerHTML =
      '<button class="mk-ai-toggle" aria-label="AI 助手">AI</button>' +
      '<div class="mk-ai-panel">' +
        '<div class="mk-ai-header">' +
          '<div class="mk-ai-header-left">' +
            '<span class="mk-ai-status-dot"></span>' +
            '<span class="mk-ai-status-text">未配置</span>' +
          '</div>' +
          '<div class="mk-ai-header-actions">' +
            '<button class="mk-ai-header-btn mk-ai-settings-btn" title="设置" aria-label="设置">&#9881;</button>' +
            '<button class="mk-ai-header-btn mk-ai-clear" title="清空对话" aria-label="清空对话">&#10005;</button>' +
            '<button class="mk-ai-header-btn mk-ai-close" title="关闭" aria-label="关闭">&#8722;</button>' +
          '</div>' +
        '</div>' +
        '<div class="mk-ai-messages"></div>' +
        '<div class="mk-ai-loading"><span class="mk-ai-loading-dot"></span><span class="mk-ai-loading-dot"></span><span class="mk-ai-loading-dot"></span></div>' +
        '<div class="mk-ai-input-area">' +
          '<textarea class="mk-ai-input-field" rows="1" placeholder="输入消息…" aria-label="输入消息"></textarea>' +
          '<button class="mk-ai-send" title="发送" aria-label="发送">&#10148;</button>' +
        '</div>' +
        '<div class="mk-ai-settings">' +
          '<div class="mk-ai-settings-header">' +
            '<span class="mk-ai-settings-title">// 设置</span>' +
            '<button class="mk-ai-header-btn mk-ai-settings-cancel" title="取消" aria-label="取消">&#10005;</button>' +
          '</div>' +
          '<div class="mk-ai-settings-body">' +
            '<div class="mk-ai-field"><label>API 地址</label><input class="mk-ai-api-url" type="url" placeholder="http://localhost:11434"></div>' +
            '<div class="mk-ai-field"><label>模型名称</label><input class="mk-ai-api-model" type="text" placeholder="qwen2.5"></div>' +
            '<div class="mk-ai-field"><label>API Key（选填）</label><input class="mk-ai-api-key" type="password" placeholder="sk-..."></div>' +
          '</div>' +
          '<div class="mk-ai-settings-footer">' +
            '<button class="mk-ai-settings-cancel">取消</button>' +
            '<button class="mk-ai-settings-save">保存</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    var s = document.createElement('script');
    s.src = (function () {
      var base = document.currentScript && document.currentScript.src
        ? document.currentScript.src.replace(/[^/]*$/, '')
        : '';
      return base + 'ai-assistant.js';
    })();
    (document.head || document.body).appendChild(s);
  })();
})();