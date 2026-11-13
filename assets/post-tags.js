(function () {
  'use strict';

  var el = document.querySelector('.mk-post-tags');
  if (!el) return;

  var SECTION_META = {
    category: { label: '分类', fallback: '#888888' },
    knowledge: { label: '知识点', fallback: '#8b5cf6' },
    tools: { label: '工具', fallback: '#00d4ff' }
  };

  function colorOf(name, section) {
    var hex = (typeof TAG_COLORS !== 'undefined' && TAG_COLORS[name]) || null;
    if (!hex) hex = (SECTION_META[section] && SECTION_META[section].fallback) || '888888';
    return '#' + hex;
  }

  function chip(name, section) {
    var a = document.createElement('a');
    a.href = '../tags/list.html?tag=' + encodeURIComponent(name);
    a.className = 'mk-tag';
    if (section && SECTION_META[section]) a.className += ' mk-tag--' + section;
    var hex = colorOf(name, section);
    a.style.background = hex + '22';
    a.style.color = hex;
    a.style.border = '1px solid ' + hex + '44';
    a.textContent = name;
    return a;
  }

  function render() {
    var p = currentPost();
    if (!p) return;
    var t = (p.tags && typeof p.tags === 'object') ? p.tags : {};
    var order = ['category', 'knowledge', 'tools'];
    var keep = [];
    order.forEach(function (sec) {
      var arr = [].concat(t[sec] || []);
      arr.forEach(function (name) {
        var dup = keep.some(function (pair) { return pair[0] === name; });
        if (name && !dup) keep.push([name, sec]);
      });
    });
    if (!keep.length) return;
    var span = document.createElement('span');
    span.className = 'mk-post-tags-label';
    span.textContent = 'TAGS // ';
    el.appendChild(span);
    keep.forEach(function (pair) {
      el.appendChild(chip(pair[0], pair[1]));
    });
  }

  if (!Array.isArray(window.POSTS_DATA)) return;
  render();
})();
