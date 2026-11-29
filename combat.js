'use strict';
/* =========================================================
   Savaş: silahlar (hançer/kılıç/yay), kombo, kritik vuruş,
   hasar sayıları, oklar/ateş topları, otomatik saldırı,
   zırh ve yüzük ekipmanı
   ========================================================= */
const SLOTS = ['head', 'chest', 'feet', 'ring1', 'ring2'];
const SLOT_N = { head: 'Kask', chest: 'Göğüslük', feet: 'Ayakkabı', ring1: 'Yüzük', ring2: 'Yüzük' };
let gear = { head: null, chest: null, feet: null, ring1: null, ring2: null };

function gearStats() {
  const st = { def: 0, spd: 0, luck: 0, regen: 0, atk: 0, glow: 0 };
  for (const s of SLOTS) { const a = ARMOR[gear[s]]; if (!a) continue; for (const k of Object.keys(st)) st[k] += a[k] || 0; }
  return st;
}
function gearLook() { const h = ARMOR[gear.head], c = ARMOR[gear.chest], b = ARMOR[gear.feet]; return { h: h ? h.col : null, c: c ? c.col : null, b: b ? b.col : null }; }
function lookWithGear(look, gl) { if (!gl || (!gl.h && !gl.c && !gl.b)) return look; return { ...look, armH: gl.h || undefined, armC: gl.c || undefined, armB: gl.b || undefined }; }
function equip(id) {
  const a = ARMOR[id]; if (!a) return;
  let slot = a.slot === 'ring' ? (!gear.ring1 ? 'ring1' : !gear.ring2 ? 'ring2' : 'ring1') : a.slot;
  const old = gear[slot]; invRemove(id, 1); gear[slot] = id;
  if (old) invAdd(old, 1);
  sfx('pickup'); toast(`🛡️ ${a.n} giyildi`); buildHotbar(); refreshInvUI(); saveInv();
}
function unequip(slot) {
  const id = gear[slot]; if (!id) return;
  if (!canFit(id, 1)) return toast('🎒 Envanterde yer yok');
  gear[slot] = null; invAdd(id, 1); toast(`${ARMOR[id].n} çıkarıldı`); buildHotbar(); refreshInvUI(); saveInv();
}

// ---- silah verileri ----
function weaponOf(id, lv) {
  if (id === 'sword') return { n: 'Kılıç', type: 'sword', dmg: SWORD_DMG[lv || 0], cd: .4, crit: .06 };
  return WEAPONS[id] || null;
}
const isWeapon = id => id === 'sword' || !!WEAPONS[id];
function bestWeapon(preferRanged) {
  let best = null, bs = -1;
  for (let i = 0; i < inv.length; i++) { const s = inv[i]; if (!s || !isWeapon(s.id)) continue; const w = weaponOf(s.id, s.lv); if (w.type === 'bow' && !invCount('ok')) continue; const score = w.dmg / w.cd * (preferRanged === (w.type === 'bow') ? 1.5 : 1); if (score > bs) { bs = score; best = i; } }
  return best;
}
let atkCD = 0, lastAtk = 0, combo = 0;
function attackWith(idx, target) {
  const s = inv[idx]; if (!s) return; const w = weaponOf(s.id, s.lv); if (!w || atkCD > 0 || me.faint || me.emote) return; // ifade yaparken saldırı yok
  if (target) { const dx = target.x - me.x, dy = target.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
  const st = gearStats(), now = performance.now();
  combo = (now - lastAtk < 750 && w.type === 'sword') ? (combo + 1) % 3 : 0; lastAtk = now;
  atkCD = w.cd * (combo === 2 ? 1.25 : 1); me.combo = combo; me.atkTool = s.id; me.atkLv = s.lv || 0;
  const crit = Math.random() < w.crit + st.luck * .2 + combatCrit(), mult = (1 + st.atk + combatAtk()) * (crit ? 1.8 : 1) * (combo === 2 ? 1.5 : 1);
  const pow = Math.round(w.dmg * mult);
  if (w.type === 'bow') {
    if (!invCount('ok')) { toast('🏹 Okun kalmadı! Ok üret ya da Zeynep\'ten al'); atkCD = .3; return; }
    invRemove('ok', 1); buildHotbar();
    let ang = Math.atan2(DIRS[me.dir][1], DIRS[me.dir][0]);
    const tg = target || nearestMonster(8, true); if (tg) ang = Math.atan2(tg.y - .3 - (me.y - .5), tg.x - me.x);
    me.sw = TOOL_DUR * .9; sfx('cast');
    act({ k: 'shoot', x: me.x, y: me.y - .5, ang, pow, crit });
    return;
  }
  me.sw = TOOL_DUR * (w.type === 'dagger' ? .65 : 1);
  setTimeout(() => sfx(w.type === 'dagger' ? 'swish' : 'whoosh'), 80);
  act({ k: 'attack', x: me.x, y: me.y, dir: me.dir, pow, crit, range: w.type === 'dagger' ? 1.35 : combo === 2 ? 2 : 1.75, arc: combo === 2 ? -.6 : w.type === 'dagger' ? .35 : .1, kb: w.type === 'dagger' ? .35 : combo === 2 ? 1.2 : .7 });
}
function hasLOS(x0, y0, x1, y1) { const m = MAPS[me.map], d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (mapSolid(m, Math.floor(x), Math.floor(y))) return false; const o = O(m.id)[K(Math.floor(x), Math.floor(y))]; if (o && (o.k === 'rock' || o.k === 'ore')) return false; } return true; }
function nearestMonster(range, any) {
  const l = (W.mons && W.mons[me.map]) || []; let best = null, bd = range;
  for (const mo of l) { const mx = mo.rx ?? mo.x, my = mo.ry ?? mo.y, d = Math.hypot(mx - me.x, my - me.y + .3); if (d < bd && hasLOS(me.x, me.y - .45, mx, my - .35)) { bd = d; best = mo; } }
  return best;
}
function combatTick(dt) {
  atkCD = Math.max(0, atkCD - dt);
  const st = gearStats();
  st.regen += skillRegen();
  if (st.regen && me.hp < HPMAX && !me.faint) { me._rg = (me._rg || 0) + dt; if (me._rg > 2) { me._rg = 0; me.hp = Math.min(HPMAX, me.hp + st.regen); } }
  if (SETTINGS.auto && !me.faint && !fish && !dlg && !anyModalOpen() && atkCD <= 0 && W.mons && W.mons[me.map] && W.mons[me.map].length) {
    const melee = nearestMonster(1.9), far = !melee && nearestMonster(7);
    const tg = melee || far; if (!tg) return;
    const sel = inv[selIdx] && isWeapon(inv[selIdx].id) ? selIdx : null;
    let idx = sel;
    if (idx === null || (weaponOf(inv[idx].id, inv[idx].lv).type === 'bow') !== !melee) idx = bestWeapon(!melee);
    if (idx === null && melee) idx = bestWeapon(false);
    if (idx !== null && (melee || weaponOf(inv[idx].id).type === 'bow')) attackWith(idx, tg);
  }
}

// ---- hasar sayıları ----
function dmgNumber(x, y, n, crit, col) { FX.push({ k: 'dmg', x, y, n, crit, col, t0: performance.now() }); }

// ---- ekipman sekmesi ----
function renderGearTab() {
  const P = $('gearPane'); if (!P) return; P.innerHTML = '';
  const top = document.createElement('div'); top.className = 'gearTop';
  const cvp = document.createElement('canvas'); cvp.width = 64; cvp.height = 96; cvp.className = 'gearPrev';
  const g = cvp.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(charSpr(lookWithGear(me.look, gearLook()), 0, 0), 0, 0, 32, 48, 0, 0, 64, 96);
  const slots = document.createElement('div'); slots.className = 'gearSlots';
  for (const s of SLOTS) {
    const b = document.createElement('button'); b.className = 'slot gslot';
    b.innerHTML = gear[s] ? `<img src="${ICON_URL[gear[s]]}">` : `<span class="gl">${SLOT_N[s]}</span>`;
    b.title = gear[s] ? ARMOR[gear[s]].n : SLOT_N[s]; b.onclick = () => unequip(s); slots.appendChild(b);
  }
  const st = gearStats(), stat = document.createElement('div'); stat.className = 'gearStats';
  stat.innerHTML = `❤ Can: <b>${me.hp}/${HPMAX}</b><br>🛡️ Savunma: <b>${st.def}</b><br>⚔️ Saldırı: <b>+${Math.round(st.atk * 100)}%</b><br>👟 Hız: <b>+${Math.round(st.spd * 100)}%</b><br>🍀 Şans: <b>+${Math.round(st.luck * 100)}%</b>${st.regen ? '<br>💗 Yenilenme' : ''}${st.glow ? '<br>✨ Işık' : ''}`;
  top.append(cvp, slots, stat); P.appendChild(top);
  const h = document.createElement('p'); h.className = 'hint'; h.textContent = 'Giyili eşyaya dokununca çıkarırsın. Çantandaki zırh ve yüzükler:'; P.appendChild(h);
  const list = document.createElement('div'); list.className = 'grid';
  inv.forEach((s, i) => { if (!s || !ARMOR[s.id]) return; const b = document.createElement('button'); b.className = 'slot'; b.innerHTML = `<img src="${ICON_URL[s.id]}">`; b.title = ARMOR[s.id].n; b.onclick = () => equip(s.id); list.appendChild(b); });
  if (!list.children.length) { const e = document.createElement('p'); e.className = 'hint'; e.textContent = 'Henüz zırhın yok. Zeynep\'ten alabilir ya da maden sandıklarında bulabilirsin.'; P.appendChild(e); } else P.appendChild(list);
}
