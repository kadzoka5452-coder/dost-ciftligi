'use strict';
/* =========================================================
   Köylü evleri: önde dükkan/iş bölümü, arkada mutfak,
   oturma odası ve yatak odası (22×14, kapı ortada)
   ========================================================= */
function buildNpcHomes() {
  const iw = (m, x0, y0, x1, y1) => fill(m, x0, y0, x1, y1, TT.WALL), gap = (m, x, y) => tset(m, x, y, TT.F);
  const P = (m, list) => { for (const [k, x, y, o] of list) addProp(m, k, x, y, o || {}); };
  // ortak iskelet: arka üç oda + öndeki iş bölümü
  const home = (id, name, out, o) => {
    const m = room(id, 22, 14, { name, exit: 11, to: 'town', out, wins: [3, 12, 18], floorSt: o.floor || 'plank', wallCol: o.wall, wallSt: o.wallSt || 'stripe', seed: o.seed,
      fz: [[1, 2, 6, 6, 'tile'], [15, 2, 20, 6, o.bedFloor || 'herring'], ...(o.fz || [])],
      zw: [[1, 2, 6, 6, '#f2e6cc'], [8, 2, 13, 6, o.liv || '#e8d4b0'], [15, 2, 20, 6, o.bedWall || '#dcd0ec']],
      rugs: [[9, 3, 12, 5, o.rug || '#8a3a2a'], [16, 4, 19, 5, o.bedRug || '#5a7ab0'], ...(o.rugs || [])] });
    iw(m, 1, 7, 20, 7); gap(m, 10, 7); gap(m, 11, 7);
    iw(m, 7, 2, 7, 6); gap(m, 7, 5); iw(m, 14, 2, 14, 6); gap(m, 14, 5);
    // mutfak
    P(m, [['stove', 1, 2], ['fridge', 3, 2], ['kcounter', 4, 2], ['sink', 5, 2], ['kcounter', 6, 2], ['table', 2, 5], ['pot', 1, 6], ['basket', 6, 6]]);
    // oturma odası
    P(m, [['bookshelf', 8, 2], ['fireplace', 10, 2], ['plant', 13, 2], ['sofa', 10, 4], ['flamp', 8, 4], ['vase', 13, 4]]);
    // yatak odası
    P(m, [['dresser', 15, 2], ['bed2', 17, 3], ['nightstand', 19, 2], ['bed', 20, 3]]);
    if (o.beds4) P(m, [['bed', 20, 6]]); else P(m, [['plant', 20, 6], ['coatrack', 15, 6]]);
    m.wd = [['w_pans', 4], ['w_clock', 12], ['w_frame', 9], ['w_land', 18]];
    m.iwd = [['w_cal', 13, 7], ['w_frame', 8, 7]];
    return m;
  };
  // Fatma'nın dükkanı
  let m = home('in_shop', 'Dükkan', [35, 11], { wall: '#cfe3c4', wallSt: 'plank', floor: 'tile', seed: 12, rug: '#3f7a5a', rugs: [[3, 10, 8, 11, '#3f7a5a']] });
  addProp(m, 'counter', 2, 9, { fw: 7 }); addAct(m, 2, 9, 8, 9, 'shop');
  P(m, [['shelf', 1, 8], ['shelf', 13, 8], ['shelf', 16, 8], ['barrel', 19, 8], ['crates', 20, 8], ['sacks', 13, 12], ['basket', 15, 12], ['crate', 20, 12], ['plant', 1, 12], ['sacks', 19, 12]]);
  m.iwd.push(['w_shelf', 4, 7], ['w_herbs', 17, 7]);
  // Muhtarlık: önde ofis, Köy Defteri panosu
  m = home('in_hall', 'Muhtarlık', [24, 11], { wall: '#d9cbe8', wallSt: 'diamond', floor: 'herring', seed: 13, rug: '#3d5a8a', rugs: [[13, 10, 17, 11, '#3d5a8a']] });
  addProp(m, 'ccboard', 3, 8); addAct(m, 3, 8, 4, 8, 'bundles');
  P(m, [['desk', 14, 9], ['bookshelf', 18, 8], ['globe', 20, 8], ['plant', 1, 12], ['trunk', 20, 12], ['candles', 1, 8], ['chair', 14, 11], ['chair', 16, 11], ['books', 6, 8]]);
  m.iwd.push(['w_map', 15, 7], ['w_diploma', 17, 7]);
  // Yılmaz evi: önde küçük fırın tezgahı
  m = home('in_blue', 'Yılmaz Evi', [48, 18], { wall: '#cfe0f2', wallSt: 'flower', floor: 'herring', seed: 14, rug: '#d9534f', beds4: 1, rugs: [[13, 10, 18, 11, '#d9534f']] });
  addProp(m, 'counter', 2, 9, { fw: 6 });
  P(m, [['basket', 2, 8], ['sacks', 4, 8], ['basket', 6, 8], ['shelf', 13, 8], ['toybox', 16, 8], ['guitar', 17, 8], ['cabinet', 19, 8], ['catbed', 15, 12], ['boots', 13, 12], ['plant', 1, 12], ['barrel', 20, 12]]);
  m.iwd.push(['w_wreath', 4, 7], ['w_frame', 17, 7]);
  // Demir evi: önde demirhane
  m = home('in_purple', 'Demir Evi', [45, 35], { wall: '#e6d3ec', wallSt: 'stripe', floor: 'plank', seed: 15, rug: '#7a45b0', fz: [[1, 8, 8, 12, 'stone']] });
  P(m, [['forge', 1, 8], ['anvil', 4, 9], ['firewood', 6, 8], ['bucket', 7, 8], ['barrel', 1, 12], ['crates', 2, 12], ['trunk', 20, 8], ['table', 15, 9], ['plant', 20, 12], ['candles', 13, 8]]);
  addAct(m, 4, 9, 4, 9, 'smith');
  m.iwd.push(['w_tools', 3, 7], ['w_tools', 5, 7]);
  // Kaya evi: önde klinik
  m = home('in_green', 'Kaya Evi', [11, 34], { wall: '#d4ecd0', wallSt: 'dots', floor: 'herring', seed: 18, rug: '#3f8a52', fz: [[1, 8, 8, 12, 'tile']] });
  P(m, [['bed', 2, 10], ['nightstand', 3, 9], ['desk', 5, 9], ['shelf', 13, 8], ['cabinet', 16, 8], ['chair', 14, 11], ['chair', 15, 11], ['plant', 1, 12], ['easel', 20, 8], ['vase', 20, 12]]);
  m.iwd.push(['w_diploma', 6, 7], ['w_mirror', 3, 7]);
  // ---- küçük evler (14×10): solda yatak odası, sağda mutfak, altta oturma alanı ----
  const small = (id, name, out, o) => {
    const m = room(id, 14, 10, { name, exit: 7, to: 'town', out, wins: [3, 10], floorSt: o.floor || 'plank', wallCol: o.wall, wallSt: o.wallSt || 'stripe', seed: o.seed,
      fz: [[1, 2, 5, 4, o.bedFloor || 'herring'], [7, 2, 12, 4, 'tile']],
      zw: [[1, 2, 5, 4, o.bedWall || '#dcd0ec'], [7, 2, 12, 4, '#f2e6cc']],
      rugs: [[2, 3, 4, 4, o.bedRug || '#5a7ab0'], ...(o.rugs || [])] });
    iw(m, 6, 2, 6, 4);
    P(m, [['bed', 1, 3], ['nightstand', 2, 2], ['dresser', 4, 2], ['stove', 7, 2], ['kcounter', 9, 2], ['sink', 10, 2], ['kcounter', 11, 2], ['fridge', 12, 2], ['table', 10, 4]]);
    P(m, o.props || []);
    m.wd = o.wd || [['w_frame', 3], ['w_pans', 9]];
    return m;
  };
  small('in_bah', 'Bahattin\'in Evi', [43, 9], { wall: '#c8c4bc', wallSt: 'plank', floor: 'dark', seed: 31, bedRug: '#6a2a22', rugs: [[9, 6, 11, 7, '#6a2a22']],
    props: [['firewood', 1, 6], ['table', 2, 6], ['trunk', 1, 8], ['barrel', 2, 8], ['candles', 12, 6], ['bucket', 11, 8], ['crates', 12, 8], ['boots', 4, 8]],
    wd: [['w_tools', 2], ['w_map', 4], ['w_tools', 9], ['w_cal', 11]] });
  small('in_kordi', 'Kordi\'nin Evi', [4, 10], { wall: '#e8dcc8', wallSt: 'diamond', floor: 'herring', seed: 32, bedWall: '#d8c8d8', bedRug: '#7a1a2a', rugs: [[9, 6, 12, 7, '#7a1a2a']],
    props: [['chesstable', 10, 6], ['sofa', 2, 8], ['flamp', 1, 8], ['vase', 4, 8], ['plant', 1, 6], ['globe', 12, 8], ['candles', 9, 8]],
    wd: [['w_clock', 2], ['w_mirror', 4], ['w_frame', 9], ['w_frame', 11]] });
  small('in_kaan', 'Kaan\'ın Evi', [21, 35], { wall: '#dfe4ec', wallSt: 'stripe', floor: 'plank', seed: 33, bedRug: '#2a2a40', rugs: [[9, 6, 12, 7, '#3a3a5a']],
    props: [['piano', 1, 7], ['guitar', 3, 7], ['flamp', 4, 7], ['sofa', 10, 7], ['books', 12, 6], ['plant', 12, 8], ['plant', 1, 5]],
    wd: [['w_frame', 2], ['w_land', 4], ['w_clock', 9], ['w_frame', 11]] });
  small('in_burak', 'Burak\'ın Evi', [53, 34], { wall: '#e2f0d8', wallSt: 'flower', floor: 'plank', seed: 34, bedWall: '#e8d8e8', bedRug: '#c45a8a', rugs: [[8, 6, 11, 7, '#4a8a3a']],
    props: [['plant', 1, 5], ['plant', 1, 7], ['vase', 2, 8], ['sacks', 1, 8], ['table', 3, 6], ['plant', 12, 6], ['vase', 12, 8], ['basket', 10, 8], ['bucket', 11, 8]],
    wd: [['w_herbs', 2], ['w_wreath', 4], ['w_herbs', 9], ['w_land', 11]] });
}
