'use strict';
/* =========================================================
   Kayıt yedeği: tüm oyun kayıtlarını (dünya, çanta, karakter,
   beceriler, ayarlar, görülen sahneler…) tek bir dosyaya indir
   ya da daha önce indirdiğin dosyadan geri yükle.
   ========================================================= */
const BACKUP_APP = 'yesiltepe';
function backupKeys() { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('dc_')) out.push(k); } return out; }
function exportSave() {
  try { if (typeof running !== 'undefined' && running) { if (role === 'host') saveWorld(); clearTimeout(invSaveT); localStorage.setItem(SAVE_I, JSON.stringify({ inv, gear, bag: bagLv })); } } catch (e) { }
  const data = {}; for (const k of backupKeys()) data[k] = localStorage.getItem(k);
  let day = '?'; try { const w = JSON.parse(data[SAVE_W] || 'null'); if (w && w.day) day = w.day; } catch (e) { }
  const pack = { app: BACKUP_APP, ver: 1, at: new Date().toISOString(), day, data };
  const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' }), a = document.createElement('a');
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  a.href = URL.createObjectURL(blob); a.download = `yesiltepe-yedek-${stamp}${day !== "?" ? "-gun" + day : ""}.json`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(`💾 Yedek indirildi${day !== "?" ? " (" + day + ". gün)" : ""}. Dosyayı güvenli bir yere sakla.`);
}
function importSave() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      let pack; try { pack = JSON.parse(rd.result); } catch (e) { return toast('❌ Bu dosya okunamadı.'); }
      if (!pack || pack.app !== BACKUP_APP || !pack.data || typeof pack.data !== 'object') return toast('❌ Bu bir Yeşiltepe yedek dosyası değil.');
      const keys = Object.keys(pack.data).filter(k => k.startsWith('dc_') && typeof pack.data[k] === 'string');
      if (!keys.length) return toast('❌ Yedek dosyası boş.');
      if (!confirm(`Bu yedek yüklensin mi?\n\n${pack.day}. günden bir kayıt (${String(pack.at || '').slice(0, 10)}).\nŞu anki kaydın SİLİNİP bunun yerine geçecek.`)) return;
      try { if (typeof running !== 'undefined' && running) { running = false; try { cleanupNet(); } catch (e) { } } } catch (e) { }
      for (const k of backupKeys()) localStorage.removeItem(k);
      for (const k of keys) localStorage.setItem(k, pack.data[k]);
      toast('✅ Yedek yüklendi! Oyun yeniden başlıyor…'); setTimeout(() => location.reload(), 900);
    };
    rd.readAsText(f);
  };
  inp.click();
}
function backupRow(row) {
  const b = document.createElement('div'); b.className = 'seg';
  const d = document.createElement('button'); d.textContent = '⬇️ İndir'; d.onclick = exportSave;
  const u = document.createElement('button'); u.textContent = '⬆️ Yükle'; u.onclick = importSave;
  b.append(d, u); row('💾 Kayıt yedeği', b, 'Çiftliğini dosyaya kaydet ya da dosyadan geri yükle');
}
