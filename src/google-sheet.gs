/**
 * 중랑 하이파이브 미술적성테스트 명단
 * @OnlyCurrentDoc
 */
var HEAD = ['날짜', '이름', '학교', '전화번호', '1순위', '2순위', '시각', '산업', '공간', '패션', '공예', '회화', '개인정보 동의', '번호', '답안'];

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName('명단');
  if (!s) {
    s = ss.insertSheet('명단', 0);
    s.getRange(1, 1, s.getMaxRows(), HEAD.length).setNumberFormat('@');
    s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    s.setFrozenRows(1);
    s.hideColumns(14, 2);
  }
  var c = ss.getSheetByName('설정');
  if (!c) {
    c = ss.insertSheet('설정', 1);
    c.getRange('A1:B1').setNumberFormat('@');
    c.getRange('A1').setValue('명단 비밀번호 (6자 이상)');
    c.getRange('A3').setValue('B1 칸에 비밀번호를 적으면 테스트 메인 화면의 명단을 열 수 있습니다.');
    c.setColumnWidth(1, 220);
  }
  return { list: s, conf: c };
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function text(v, n) {
  v = String(v == null ? '' : v).slice(0, n);
  return /^[=+\-@']/.test(v) ? ' ' + v : v;
}

function doPost(e) {
  try {
    var b = JSON.parse(e.postData.contents);
    if (b.a === 'put') return out(put(b.r));
    if (b.a === 'list') return out(list(String(b.pin || '')));
  } catch (x) {}
  return out({ ok: false });
}

function put(r) {
  if (!r || !/^[a-z0-9]{8,30}$/.test(r.id) || !r.name || !r.tel || !r.agree) return { ok: false };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var s = setup().list, top = r.top || [], pts = r.pts || [], ans = r.ans ? JSON.stringify(r.ans) : '';
    if (ans.length > 600 || s.getLastRow() > 20000) return { ok: false };
    var row = [text(r.at, 16), text(r.name, 12), text(r.school, 20), text(r.tel, 13), text(top[0], 10), text(top[1], 10)];
    for (var i = 0; i < 6; i++) row.push(text(pts[i], 3));
    row.push(text(r.agree, 16), r.id, ans);
    var n = s.getLastRow(), hit = n > 1 && s.getRange(2, 14, n - 1, 1).createTextFinder(r.id).matchEntireCell(true).findNext();
    if (hit && !ans) return { ok: true };
    s.getRange(hit ? hit.getRow() : n + 1, 1, 1, HEAD.length).setNumberFormat('@').setValues([row]);
    SpreadsheetApp.flush();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function list(pin) {
  var c = CacheService.getScriptCache(), bad = Number(c.get('bad') || 0);
  if (bad >= 8) return { ok: false, e: 'lock' };
  var t = setup(), real = String(t.conf.getRange('B1').getDisplayValue()).trim();
  if (real.length < 6) return { ok: false, e: 'none' };
  if (pin.trim() !== real) {
    c.put('bad', String(bad + 1), 600);
    return { ok: false, e: 'pin' };
  }
  c.remove('bad');
  var n = t.list.getLastRow();
  if (n < 2) return { ok: true, list: [] };
  var v = t.list.getRange(2, 1, n - 1, HEAD.length).getDisplayValues();
  return {
    ok: true,
    list: v.filter(function (x) { return x[1]; }).map(function (x) {
      var a = null;
      try { a = JSON.parse(x[14]); } catch (e) {}
      return { at: x[0], name: x[1].trim(), school: x[2].trim(), tel: x[3].trim(), top: [x[4], x[5]], ans: a };
    }).reverse()
  };
}
