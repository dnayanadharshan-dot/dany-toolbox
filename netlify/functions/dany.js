(function () {
  'use strict';

  // =========================================================================
  // GLOBAL NAVIGATION & TOAST
  // =========================================================================
  function showToast(msg) {
    const el = document.getElementById('toastBanner');
    document.getElementById('toastMessage').textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.module;
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.module-panel').forEach(p => p.classList.toggle('active', p.id === `module-${target}`));
    });
  });

  // =========================================================================
  // MODULE 1: THREE-WHEELER LEASE CALCULATOR (NOVEMBER 2026)
  // =========================================================================
  const TVS_DATA = [
    { regNo: '2009 Q', yom: '2009', marketValue: 700, assessedValue: 815, is2026: false },
    { regNo: '2010 Q', yom: '2010', marketValue: 740, assessedValue: 865, is2026: false },
    { regNo: '2010 Y', yom: '2010', marketValue: 800, assessedValue: 935, is2026: false },
    { regNo: '2011', yom: '2011', marketValue: 820, assessedValue: 955, is2026: false },
    { regNo: '2012 Y', yom: '2012', marketValue: 840, assessedValue: 980, is2026: false },
    { regNo: '2012 AA', yom: '2012', marketValue: 880, assessedValue: 1025, is2026: false },
    { regNo: '2013 AA', yom: '2013', marketValue: 920, assessedValue: 1075, is2026: false },
    { regNo: '2014 AA', yom: '2014', marketValue: 970, assessedValue: 1130, is2026: false },
    { regNo: '2015 AA', yom: '2015', marketValue: 1000, assessedValue: 1170, is2026: false },
    { regNo: '2015 AB', yom: '2015', marketValue: 1070, assessedValue: 1250, is2026: false },
    { regNo: '2016', yom: '2016', marketValue: 1100, assessedValue: 1285, is2026: false },
    { regNo: '2017', yom: '2017', marketValue: 1160, assessedValue: 1355, is2026: false },
    { regNo: '2018', yom: '2018', marketValue: 1220, assessedValue: 1425, is2026: false },
    { regNo: '2019', yom: '2019', marketValue: 1300, assessedValue: 1520, is2026: false },
    { regNo: '2020', yom: '2020', marketValue: 1400, assessedValue: 1635, is2026: false },
    { regNo: '2024', yom: '2024', marketValue: 1650, assessedValue: 1800, is2026: false },
    { regNo: 'Reg 2025', yom: '2025', marketValue: 1750, assessedValue: 1800, is2026: false },
    { regNo: 'Reg 2026', yom: '2026', marketValue: 1750, assessedValue: 1800, is2026: true }
  ];

  const PIAGGIO_RAW = [
    ['YA','2010',1200,1400],['YB','2010',1200,1400],['YC','2010',1210,1415],['YD','2010',1220,1425],['YE','2010',1230,1435],
    ['YF','2010',1240,1450],['YG','2010',1250,1460],['YH','2010',1260,1470],['YI','2010',1270,1485],['YJ','2010',1280,1495],
    ['YK','2010',1290,1505],['YL','2010/11',1300,1520],['YM','2010/11',1300,1520],['YN','2010/11',1320,1540],['YO','2011',1320,1540],
    ['YP','2011',1330,1555],['YQ','2011',1340,1565],['YR','2011',1350,1575],['YS','2011',1360,1590],['YT','2011',1360,1590],
    ['YU','2011/12',1370,1600],['YV','2011/12',1380,1610],['YW','2011/12',1380,1610],['YX','2011/12',1395,1630],['YY','2011/12',1410,1645],
    ['YZ','2011/12',1420,1660],['AAA','2011/12',1435,1675],['AAB','2011/12',1445,1690],['AAC','2011/12',1445,1690],['AAD','2011/12',1450,1695],
    ['AAE','2012',1450,1695],['AAF','2012',1455,1700],['AAG','2012',1460,1705],['AAH','2013',1470,1715],['AAI','2013',1470,1715],
    ['AAJ','2013',1475,1725],['AAK','2013',1480,1730],['AAL','2013',1480,1730],['AAM','2013',1485,1735],['AAN','2014',1485,1735],
    ['AAO','2014',1490,1740],['AAP','2014',1490,1740],['AAQ','2014',1500,1755],['AAR','2014',1510,1765],['AAS','2014',1510,1765],
    ['AAT','2014',1515,1770],['AAU','2014',1525,1780],['AAV','2014',1535,1795],['AAW','2014',1535,1795],['AAX','2014',1545,1805],
    ['AAY','2014',1550,1810],['AAZ','2015',1550,1810],['ABA','2015',1625,1900],['ABB','2015',1625,1900],['ABC','2015',1635,1910],
    ['ABD','2015',1635,1910],['ABE','2015',1645,1920],['ABF','2015',1645,1920],['ABG','2015/16',1655,1935],['ABH','2015/16',1655,1935],
    ['ABI','2016/16',1675,1955],['ABJ','2016',1700,1985],['ABK','2016',1710,2000],['ABL','2016',1720,2010],['ABM','2017',1740,2035],
    ['ABN','2017',1740,2035],['ABO','2017/18',1760,2055],['ABP','2017/18',1790,2090],['ABQ','2017/18',1830,2140],['ABR','2018',1850,2160],
    ['ABS','2018',1875,2190],['ABT','2018',1910,2230],['ABU','2019',1940,2265],['ABV','2019',1970,2300],['ABW','2020',2010,2350],
    ['Registered 2024','2024',2250,2390],['Registered 2025','2025',2300,2390],['Registered 2026','2026',2350,2390],['Brand New 2026','2026',2399,2399]
  ];

  const BAJAJ_RAW = [
    ['GA','2000',670,735],['GB','2000',670,735],['GC','2000',670,735],['GD','2000',680,745],['GE','2000',680,745],
    ['GF','2001',680,745],['GG','2001',690,755],['GH','2001',690,755],['GI','2001',700,770],['GJ','2001',700,770],
    ['GK','2001',700,770],['GL','2002',700,770],['GM','2002',700,770],['GN','2002',710,780],['GO','2002',710,780],
    ['GP','2002',720,790],['GQ','2002',720,790],['GR','2002',730,800],['GS','2002',730,800],['GT','2002',730,800],
    ['GU','2002',730,800],['GV','2002/3',740,810],['GW','2002/3',740,810],['GX','2002/3',740,810],['GY','2002/3',750,825],['GZ','2002/3',750,825],
    ['HA','2002/3',775,850],['HB','2002/3',775,850],['HC','2002/3',775,850],['HD','2002/3',775,850],['HE','2002/3',775,850],
    ['HF','2003',780,855],['HG','2003',780,855],['HH','2003',780,855],['HI','2003',780,855],['HJ','2003',785,860],
    ['HK','2003',785,860],['HL','2003',785,860],['HM','2003',785,860],['HN','2003',785,860],['HO','2003',790,865],
    ['HP','2003',790,865],['HQ','2003',790,865],['HR','2003',790,865],['HS','2003',795,870],['HT','2003',795,870],
    ['HU','2003',800,880],['HV','2003',800,880],['HW','2003',805,885],['HX','2003',805,885],['HY','2003/4',810,890],['HZ','2003/4',810,890],
    ['JA','2003/4',820,900],['JB','2003/4',820,900],['JC','2003/4',820,900],['JD','2004',825,905],['JE','2004',825,905],
    ['JF','2004',825,905],['JG','2004',830,910],['JH','2004',830,910],['JI','2004',830,910],['JJ','2004',835,915],
    ['JK','2004',835,915],['JL','2004',840,920],['JM','2004',840,920],['JN','2004',850,935],['JO','2004',850,935],
    ['JP','2004',855,940],['JQ','2004',855,940],['JR','2004',860,945],['JS','2004',860,945],['JT','2004',865,950],
    ['JU','2004',865,950],['JV','2004',870,955],['JW','2004',870,955],['JX','2004/5',875,960],['JY','2004/5',875,960],['JZ','2004/5',875,960],
    ['QA','2005',880,965],['QB','2005',880,965],['QC','2005',890,975],['QD','2005',900,990],['QE','2005/6',900,990],
    ['QF','2005/6',910,1000],['QG','2005/6',910,1000],['QH','2006',920,1010],['QI','2006',920,1010],['QJ','2006',930,1020],
    ['QK','2007',930,1020],['QL','2007',940,1030],['QM','2007/8',940,1030],['QN','2008',950,1045],['QO','2008/9',950,1045],
    ['QP','2008/9',960,1055],['QQ','2008/9',960,1055],['QR','2008/9',970,1065],['QS','2008/9',980,1075],['QT','2009',990,1085],
    ['QU','2009',1000,1100],['QV','2009',1010,1110],['QW','2009/10',1060,1165],['QX','2010',1080,1185],['QY','2010',1100,1210],['QZ','2010',1120,1230],
    ['YA','2010',1195,1550],['YB','2010',1205,1565],['YC','2010',1220,1585],['YD','2010',1240,1610],['YE','2010',1245,1615],
    ['YF','2010',1250,1625],['YG','2010',1250,1625],['YH','2010',1255,1630],['YI','2010',1260,1635],['YJ','2010',1270,1650],
    ['YK','2010/11',1280,1660],['YL','2010/11',1290,1675],['YM','2010/11',1290,1675],['YN','2011',1295,1680],['YO','2011',1295,1680],
    ['YP','2011',1305,1695],['YQ','2011',1305,1695],['YR','2011',1310,1700],['YS','2011',1310,1700],['YT','2011',1315,1705],
    ['YU','2011/12',1325,1720],['YV','2011/12',1330,1725],['YW','2011/12',1340,1740],['YX','2011/12',1350,1755],['YY','2011/12',1355,1760],['YZ','2011/12',1360,1765],
    ['AAA','2011/12',1370,1780],['AAB','2011/12',1370,1780],['AAC','2011/12',1370,1780],['AAD','2011/12',1375,1785],['AAE','2012',1375,1785],
    ['AAF','2012',1375,1785],['AAG','2012',1380,1790],['AAH','2013',1380,1790],['AAI','2013',1380,1790],['AAJ','2013',1385,1800],
    ['AAK','2013',1385,1800],['AAL','2013',1390,1805],['AAM','2013',1390,1805],['AAN','2014',1395,1810],['AAO','2014',1395,1810],
    ['AAP','2014',1395,1810],['AAQ','2014',1400,1820],['AAR','2014',1400,1820],['AAS','2014',1405,1825],['AAT','2014',1405,1825],
    ['AAU','2014',1410,1830],['AAV','2014',1410,1830],['AAW','2014',1415,1835],['AAX','2014',1415,1835],['AAY','2014',1420,1845],['AAZ','2014',1425,1850],
    ['ABA','2015',1450,1885],['ABB','2015',1450,1885],['ABC','2015',1460,1895],['ABD','2015',1460,1895],['ABE','2015',1470,1910],
    ['ABF','2015',1470,1910],['ABG','2015',1480,1920],['ABH','2015',1480,1920],['ABI','2016',1490,1935],['ABJ','2016',1490,1935],
    ['ABK','2016',1500,1950],['ABL','2016',1500,1950],['ABM','2017',1510,1960],['ABN','2017',1510,1960],['ABO','2018',1520,1975],
    ['ABP','2018',1520,1975],['ABQ','2018',1530,1985],['ABR','2018',1530,1985],['ABS','2018',1540,2000],['ABT','2018',1540,2000],
    ['ABU','2019',1610,2090],['ABV','2019',1640,2130],['ABW','2020',1700,2210],
    ['Registered 2024','2024',1820,2370],['Registered 2025','2025',1900,2470],['Registered 2026','2026',2050,2670],
    ['B/N CARB 2026','2026',1889,1889],['B/N EFI 2026','2026',2075,2075]
  ];

  const TW_BRAND_MAP = {
    BAJAJ: { name: 'Bajaj', data: BAJAJ_RAW.map(r => ({ regNo: r[0], yom: r[1], marketValue: r[2], assessedValue: r[3], is2026: r[1].includes('2026') || r[0].includes('2026') })) },
    PIAGGIO: { name: 'Piaggio Ape', data: PIAGGIO_RAW.map(r => ({ regNo: r[0], yom: r[1], marketValue: r[2], assessedValue: r[3], is2026: r[1].includes('2026') || r[0].includes('2026') })) },
    TVS: { name: 'TVS King', data: TVS_DATA }
  };

  let twBrand = 'BAJAJ';
  let twActiveEntry = null;
  let twRegText = '';

  const formatLkrTh = th => 'LKR ' + Math.round(th * 1000).toLocaleString('en-US');

  function twSelectBrand(brandKey) {
    twBrand = brandKey;
    const dataset = TW_BRAND_MAP[brandKey].data;
    document.querySelectorAll('.tw-brand-btn').forEach(btn => {
      const active = btn.dataset.brand === brandKey;
      btn.className = active
        ? 'tw-brand-btn py-3 px-2 rounded-xl border-2 border-cf-forest bg-cf-forest text-white text-center font-display text-sm font-bold shadow-sm transition cursor-pointer'
        : 'tw-brand-btn py-3 px-2 rounded-xl border-2 border-slate-200 bg-white hover:border-cf-lime text-slate-700 text-center font-display text-sm font-bold transition cursor-pointer';
    });
    const yomSelect = document.getElementById('twYomSelect');
    const uniqueYoms = [...new Set(dataset.map(d => d.yom))];
    yomSelect.innerHTML = uniqueYoms.map(y => `<option value="${y}">${y}</option>`).join('');

    if (twRegText.trim()) {
      twHandleRegInput(twRegText);
    } else {
      twActiveEntry = dataset.find(d => d.regNo === 'ABW' || d.regNo === '2020') || dataset[dataset.length - 1];
      yomSelect.value = twActiveEntry.yom;
      twRender();
    }
  }

  function twHandleRegInput(raw) {
    twRegText = raw;
    const cleaned = raw.toUpperCase().trim();
    const dataset = TW_BRAND_MAP[twBrand].data;
    const badge = document.getElementById('twMatchBadge');
    if (!cleaned) { badge.classList.add('hidden'); twRender(); return; }

    let matched = dataset.find(i => cleaned === i.regNo.toUpperCase() || cleaned.includes(i.regNo.toUpperCase()));
    if (!matched) {
      const provinces = new Set(['WP','CP','SP','NW','NC','SG','UP','EP','NP']);
      const tokens = (cleaned.match(/[A-Z]{2,3}/g) || []).filter(t => !provinces.has(t)).sort((a,b) => b.length - a.length);
      for (const c of tokens) {
        matched = dataset.find(i => i.regNo.toUpperCase() === c);
        if (matched) break;
      }
    }
    if (!matched) {
      const yrM = cleaned.match(/\b(2009|201[0-9]|202[0-6])\b/);
      if (yrM) matched = dataset.find(d => d.yom.includes(yrM[1]) || d.regNo.includes(yrM[1]));
    }
    if (matched) {
      badge.textContent = `Series: ${matched.regNo}`;
      badge.classList.remove('hidden');
      twActiveEntry = matched;
      document.getElementById('twYomSelect').value = matched.yom;
    } else {
      badge.classList.add('hidden');
    }
    twRender();
  }

  function twRender() {
    if (!twActiveEntry) return;
    const is2026 = Boolean(twActiveEntry.is2026 || twRegText.toUpperCase().includes('2026'));
    const ltv = is2026 ? 40 : 60;
    const eligible = (twActiveEntry.assessedValue * ltv) / 100;
    const banner = document.getElementById('twTopBanner');
    const ltvBadge = document.getElementById('twLtvBadge');
    if (is2026) {
      banner.className = 'bg-gradient-to-br from-cf-orange to-cf-amber px-5 py-5 text-white';
      ltvBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-cf-forest text-white';
      ltvBadge.textContent = '40% LTV (2026 Reg.)';
    } else {
      banner.className = 'bg-gradient-to-br from-cf-forest to-cf-dark px-5 py-5 text-white';
      ltvBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-cf-lime text-white';
      ltvBadge.textContent = '60% Standard LTV';
    }
    document.getElementById('twBrandBadge').textContent = TW_BRAND_MAP[twBrand].name.toUpperCase();
    document.getElementById('twEligibleLkr').textContent = formatLkrTh(eligible);
    const disp = twRegText.trim() ? twRegText.toUpperCase().trim() : twActiveEntry.regNo;
    document.getElementById('twSeriesLabel').textContent = disp === twActiveEntry.regNo ? twActiveEntry.regNo : `${disp} (${twActiveEntry.regNo})`;
    document.getElementById('twYomLabel').textContent = twActiveEntry.yom;
  }

  document.querySelectorAll('.tw-brand-btn').forEach(b => b.addEventListener('click', () => twSelectBrand(b.dataset.brand)));
  document.getElementById('twRegInput').addEventListener('input', e => twHandleRegInput(e.target.value));
  document.getElementById('twYomSelect').addEventListener('change', e => {
    const matches = TW_BRAND_MAP[twBrand].data.filter(d => d.yom === e.target.value);
    if (matches.length) { twActiveEntry = matches[matches.length - 1]; document.getElementById('twMatchBadge').classList.add('hidden'); twRender(); }
  });
  document.getElementById('twCopyBtn').addEventListener('click', () => {
    if (!twActiveEntry) return;
    const is2026 = Boolean(twActiveEntry.is2026 || twRegText.toUpperCase().includes('2026'));
    const ltv = is2026 ? 40 : 60;
    const text = `THREE-WHEELER LEASE ESTIMATE\nBrand: ${TW_BRAND_MAP[twBrand].name}\nRef: ${twActiveEntry.regNo}\nYOM: ${twActiveEntry.yom}\nLTV: ${ltv}%\nELIGIBLE: ${formatLkrTh((twActiveEntry.assessedValue * ltv) / 100)}`;
    const h = document.getElementById('clipboardHelper'); h.value = text; h.select();
    try { document.execCommand('copy'); showToast('Lease quote copied!'); } catch { showToast('Copy failed.'); }
  });
  document.getElementById('twResetBtn').addEventListener('click', () => {
    twRegText = ''; document.getElementById('twRegInput').value = ''; document.getElementById('twMatchBadge').classList.add('hidden'); twSelectBrand(twBrand);
  });
  twSelectBrand('BAJAJ');

  // =========================================================================
  // MODULE 2: FUEL ALLOWANCE CALCULATOR
  // =========================================================================
  const FUEL_DESIGS = [
    { code: 'RLM', target: 22000000, liters: 204 }, { code: 'AM PR', target: 19000000, liters: 135 },
    { code: 'AM', target: 16500000, liters: 135 }, { code: 'SME PR', target: 15000000, liters: 122 },
    { code: 'SME', target: 13500000, liters: 122 }, { code: 'TL', target: 13000000, liters: 204 },
    { code: 'ME PR', target: 11000000, liters: 77 }, { code: 'ME', target: 9000000, liters: 77 },
    { code: 'MO PR', target: 8000000, liters: 70 }, { code: 'MO', target: 6500000, liters: 70 },
    { code: 'JMO', target: 4500000, liters: 63 }, { code: 'TMO', target: 3500000, liters: 63 }
  ];

  const fuelDesigEl = document.getElementById('fuelDesig');
  fuelDesigEl.innerHTML = FUEL_DESIGS.map(d => `<option value="${d.code}">${d.code}</option>`).join('');

  function calcFuel() {
    const d = FUEL_DESIGS.find(x => x.code === fuelDesigEl.value) || FUEL_DESIGS[0];
    const achieved = parseFloat(document.getElementById('fuelAchieved').value) || 0;
    const colInput = document.getElementById('fuelCollection').value;
    const col = colInput !== '' ? parseFloat(colInput) : 0;
    const price = parseFloat(document.getElementById('fuelPrice').value) || 0;

    const rawPct = d.target > 0 ? achieved / d.target : 0;
    const nbAmt = d.liters * (rawPct >= 1 ? 0.7 : rawPct * 0.7) * price;

    let tier = { ent: 0, lbl: 'Below 50% → 0% Entitlement' };
    if (col >= 65) tier = { ent: 1.0, lbl: '65% & above → 100% Entitlement' };
    else if (col >= 55) tier = { ent: 0.85, lbl: '55% – 64.99% → 85% Entitlement' };
    else if (col >= 50) tier = { ent: 0.75, lbl: '50% – 54.99% → 75% Entitlement' };

    const total = nbAmt + (d.liters * 0.3 * tier.ent * price);
    document.getElementById('fuelTotalAmount').textContent = 'LKR ' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById('fuelTierLabel').textContent = colInput !== '' ? tier.lbl : 'Bracket: Pending input';
  }

  ['fuelDesig','fuelAchieved','fuelCollection','fuelPrice'].forEach(id => {
    document.getElementById(id).addEventListener('input', calcFuel);
    document.getElementById(id).addEventListener('change', calcFuel);
  });
  document.getElementById('fuelResetBtn').addEventListener('click', () => {
    fuelDesigEl.selectedIndex = 0;
    document.getElementById('fuelAchieved').value = '';
    document.getElementById('fuelCollection').value = '';
    document.getElementById('fuelPrice').value = '370';
    calcFuel();
  });
  calcFuel();

  // =========================================================================
  // MODULE 3: CREDIT GUIDELINES EXPLORER (EN / SI / TA)
  // =========================================================================
  const CG_UI = {
    en: {
      title: 'Credit Guidelines', subtitle: 'Filter by category or search across all 20 credit products',
      allTab: 'All Products', exp: 'Exposure Limit', ten: 'Tenure', gua: 'Guarantors', sd: 'Stamp Duty',
      deviation: 'Any deviations to above criteria should be approved by SMG C / AGM C / DGM C or DMD',
      cats: { EQUIPMENT: 'Equipment Wise Products', AUTO_LOAN: 'Auto Loan Products', EC_LEASING: 'EC - Leasing', CAMPAIGNS: 'Campaigns', UNREGISTERED: 'Un-Registered & Brand New' },
      attrs: {
        targetCustomers: '1. Target Customers', eligibilityCriteria: '2. Eligibility Criteria', exposureLimits: '3. Exposure Limits',
        tenure: '4. Tenure', security: '5. Security', acceptedVehicles: '6. Accepted Vehicles / YOMs',
        guarantors: '7. Guarantors', bic: '8. BIC', stampDuty: '9. Stamp Duty',
        initialChargesCap: '10. Initial Charges Capitalization', residuals: '11. Residuals', earlyTerminations: '12. Early Terminations', remarks: '13. Remarks'
      }
    },
    si: {
      title: 'ණය මාර්ගෝපදේශ', subtitle: 'කාණ්ඩය අනුව පෙරීමට හෝ සියලුම ණය නිෂ්පාදන 20 අතරින් සෙවීමට භාවිතා කරන්න',
      allTab: 'සියලුම නිෂ්පාදන', exp: 'නිරාවරණ සීමාව', ten: 'කාල සීමාව', gua: 'ඇපකරුවන්', sd: 'මුද්දර ගාස්තු',
      deviation: 'ඉහත නිර්ණායකයන්හි යම් වෙනස්කමක් (Deviation) සිදු කරන්නේ නම් ඒ සඳහා SMG C / AGM C / DGM C හෝ DMD ගේ අනුමැතිය ලබා ගත යුතුය.',
      cats: { EQUIPMENT: 'උපකරණ අනුව නිෂ්පාදන', AUTO_LOAN: 'ඔටෝ ලෝන් නිෂ්පාදන', EC_LEASING: 'EC - ලීසිං', CAMPAIGNS: 'විශේෂ ප්‍රවර්ධන', UNREGISTERED: 'ලියාපදිංචි නොකළ / අලුත්ම' },
      attrs: {
        targetCustomers: '1. ඉලක්කගත පාරිභෝගිකයින්', eligibilityCriteria: '2. සුදුසුකම් නිර්ණායක', exposureLimits: '3. නිරාවරණ සීමාවන්',
        tenure: '4. කාල සීමාව', security: '5. සුරැකුම', acceptedVehicles: '6. පිළිගත් වාහන / නිෂ්පාදිත වර්ෂ',
        guarantors: '7. ඇපකරුවන්', bic: '8. BIC', stampDuty: '9. මුද්දර ගාස්තු',
        initialChargesCap: '10. මූලික ගාස්තු ප්‍රාග්ධනීකරණය', residuals: '11. අවශේෂ වටිනාකම්', earlyTerminations: '12. කල් ඇතිව පියවීම්', remarks: '13. විශේෂ සටහන්'
      }
    },
    ta: {
      title: 'கடன் வழிகாட்டுதல்கள்', subtitle: 'வகையின் அடிப்படையில் வடிகட்டவும் அல்லது 20 தயாரிப்புகளில் தேடவும்',
      allTab: 'அனைத்து தயாரிப்புகள்', exp: 'கடன் வரம்பு', ten: 'கால அளவு', gua: 'பிணையாளிகள்', sd: 'முத்திரைக் கட்டணம்',
      deviation: 'மேற்கண்ட விதிகளில் மாற்றங்கள் செய்ய SMG C / AGM C / DGM C அல்லது DMD அனுமதி பெறப்பட வேண்டும்.',
      cats: { EQUIPMENT: 'உபகரண வாரியான தயாரிப்புகள்', AUTO_LOAN: 'ஆட்டோ லோன்', EC_LEASING: 'EC - குத்தகை', CAMPAIGNS: 'சிறப்புத் திட்டங்கள்', UNREGISTERED: 'பதிவு செய்யப்படாத / புதிய' },
      attrs: {
        targetCustomers: '1. இலக்கு வாடிக்கையாளர்கள்', eligibilityCriteria: '2. தகுதி நிபந்தனைகள்', exposureLimits: '3. கடன் வரம்புகள்',
        tenure: '4. கடன் கால அளவு', security: '5. பிணையம்', acceptedVehicles: '6. ஏற்றுக்கொள்ளப்பட்ட வாகனங்கள்',
        guarantors: '7. பிணையாளிகள்', bic: '8. BIC', stampDuty: '9. முத்திரைக் கட்டணம்',
        initialChargesCap: '10. மூலதனமாக்கல்', residuals: '11. எஞ்சிய மதிப்பு', earlyTerminations: '12. முன்கூட்டியே முடித்தல்', remarks: '13. குறிப்புகள்'
      }
    }
  };

  const BIC_TABLE_STR = 'Below Rs. 0.1 Mn: 3% | Rs. 0.1-0.199 Mn: Rs. 20,000 | Rs. 0.2-0.999 Mn: Rs. 30,000 | Rs. 1.0 Mn+: Rs. 40,000';
  const SD_SPLIT_STR = 'Lease: 2% from total receivable | Hire Purchase: 1% from total receivable';

  const CG_PRODUCTS = [
    { id: 'reg-tw', cat: 'EQUIPMENT', color: '#059669', name: 'Reg Three wheelers', d: { targetCustomers: 'Salaried / SMEs / Hiring / Self Employed', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Q number above - 60% (Excl. BI charges)', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Bajaj / TVS / Piaggio', guarantors: 'Minimum 1', bic: BIC_TABLE_STR, stampDuty: 'N/A', initialChargesCap: 'Initial charges excl. service charges', residuals: 'N/A', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'reg-car', cat: 'EQUIPMENT', color: '#2563eb', name: 'Reg Cars, Vans & Double cabs', d: { targetCustomers: 'Corporate / Public / Business / SMEs / Pensioners', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 6 years', security: 'Absolute ownership', acceptedVehicles: 'All Makes & Models excl. unpopular (YOM 1980+)', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: SD_SPLIT_STR, initialChargesCap: 'Stamp Duty + BIC + Insurance', residuals: '18M-75%, 24M-65%, 36M-55%, 48M-45%, 60M-40%, 72M-30% (YOM 2000+)', earlyTerminations: 'Company guidelines', remarks: 'Prior approval for YOM 1980-1985' } },
    { id: 'reg-trk', cat: 'EQUIPMENT', color: '#ea580c', name: 'Reg Trucks, Lorries & Double cabs', d: { targetCustomers: 'SMEs / Self-employed / Hiring / Transporters', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 6 years', security: 'Absolute ownership', acceptedVehicles: 'Excl. Indian trucks & unpopular', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: 'N/A', initialChargesCap: 'BIC + Insurance', residuals: '4/5Yrs - 40% (Jap A/B, YOM 2000+)', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'reg-im', cat: 'EQUIPMENT', color: '#0d9488', name: 'Reg Indian Minitrucks', d: { targetCustomers: 'SMEs / Transporters / Salaried / Business', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Dimo, Mahindra YOM 2010+ (P no. & above)', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: '2% of total receivable', initialChargesCap: 'Initial charges excl. service charges', residuals: 'N/A', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'reg-it', cat: 'EQUIPMENT', color: '#dc2626', name: 'Reg Indian Trucks', d: { targetCustomers: 'SMEs / Transporters / Salaried / Business', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Dimo, Leyland & Mahindra', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: '2% excl. L category', initialChargesCap: 'BIC + Stamp duty + Insurance', residuals: 'N/A', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'small-car', cat: 'EQUIPMENT', color: '#0284c7', name: 'Small Cars', d: { targetCustomers: 'Corporate / Public / SMEs / Taxi / Pensioners', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 6 years', security: 'Absolute ownership', acceptedVehicles: 'Alto, Maruti, WagonR, Vitz, VivaElite, Celerio, Swift, Spacia, Hustler, Passo', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: 'LF: 2% | Loan: 0.1%', initialChargesCap: 'Stamp Duty + BIC + Insurance', residuals: '18M-75%, 24M-65%, 36M-60%, 48M-55%, 60M-50%', earlyTerminations: 'Company guidelines', remarks: 'New vehicle categories included' } },
    { id: 'tw-hat', cat: 'EQUIPMENT', color: '#65a30d', name: 'TW Hattrick', d: { targetCustomers: 'Salaried / SMEs / PickMe / Uber / Good Credit', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Incl. Cap (Excl. BI charges)', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Bajaj / Piaggio', guarantors: 'Minimum 1', bic: BIC_TABLE_STR, stampDuty: 'N/A', initialChargesCap: 'Initial charges excl. service charges', residuals: '40% for 3/4/5 Yrs (<10 Yrs YOM)', earlyTerminations: 'Company guidelines', remarks: 'Rs. 500/- added monthly compulsorily' } },
    { id: 'reg-mb', cat: 'EQUIPMENT', color: '#4f46e5', name: 'Reg Motor Bikes', d: { targetCustomers: 'Salaried / Existing / Business (Valid license mandatory)', eligibilityCriteria: '3m salary slips & bank credits', exposureLimits: 'Max 60% Incl. Capitalization', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Refer annexure', guarantors: 'Minimum 1', bic: '3% of amount financed', stampDuty: '2% of total receivable', initialChargesCap: 'BIC + Insurance', residuals: 'N/A', earlyTerminations: 'Company guidelines', remarks: 'Exposure increased 60% to 70% (promo)' } },
    { id: 'tractor', cat: 'EQUIPMENT', color: '#d97706', name: 'Tractor', d: { targetCustomers: 'Existing / New (>2.5 Acres or other income)', eligibilityCriteria: 'Deed / Govi Samithi letter / Bills', exposureLimits: 'Up to 60% for reg units', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'TAFE, Mahindra, Kubota, John Deere (YOM 2000+)', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: 'N/A', initialChargesCap: 'BIC + Insurance', residuals: 'Less than 50% exp & >5 acres', earlyTerminations: 'Company guidelines', remarks: 'BM CI if >1.0Mn or new customer' } },
    { id: 'al', cat: 'AUTO_LOAN', color: '#1d4ed8', name: 'AL (Auto Loan)', d: { targetCustomers: 'Fixed Income / SME / Existing', eligibilityCriteria: 'Min Rs. 100k take home, 3m slips, 6m stmt', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 5 years', security: 'Mortgage ownership', acceptedVehicles: 'Cars/SUVs/DPV/Double Cabs (YOM 2000+ A/B)', guarantors: 'Minimum 2', bic: '2% (capitalised)', stampDuty: '0.1% of Amount Finance', initialChargesCap: 'BIC can be capitalized', residuals: '3/4/5Yrs-40%, 6Yrs-30%', earlyTerminations: '10% of capital outstanding', remarks: '-' } },
    { id: 'alec', cat: 'AUTO_LOAN', color: '#0891b2', name: 'ALEC', d: { targetCustomers: 'Fixed Income / SME / Existing', eligibilityCriteria: 'Min Rs. 100k take home, 2+ yrs exec', exposureLimits: '50% CM/RM, 60% SM-C+', tenure: '1 year', security: 'Mortgage ownership', acceptedVehicles: 'Cars/SUVs/DPV/Double Cabs (YOM 2000+)', guarantors: 'Minimum 1', bic: 'Not Applicable', stampDuty: '0.1% of Amount Finance', initialChargesCap: 'N/A', residuals: 'N/A', earlyTerminations: 'No pre termination fee', remarks: '-' } },
    { id: 'exp-od', cat: 'AUTO_LOAN', color: '#7c3aed', name: 'Express OD', d: { targetCustomers: 'SME / Existing & Past clients', eligibilityCriteria: 'BR >2 yrs, Avg bank credit >Rs. 1.5Mn/m', exposureLimits: 'Max 50%', tenure: '1 year', security: 'Mortgage ownership', acceptedVehicles: 'Cars/SUVs/DPV/Jap Trucks', guarantors: 'Minimum 1', bic: 'Not Applicable', stampDuty: '0.1% of Amount Finance', initialChargesCap: 'N/A', residuals: 'N/A', earlyTerminations: 'No pre termination fee', remarks: 'Reviewed quarterly (91 day TB)' } },
    { id: 'ec-l', cat: 'EC_LEASING', color: '#c026d3', name: 'EC - Leasing', d: { targetCustomers: 'Fixed Income / SME / Existing', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 year', security: 'Absolute ownership', acceptedVehicles: 'Cars/SUVs/DPV/Jap Trucks', guarantors: 'Minimum 1', bic: 'Not Applicable', stampDuty: '2% of total receivable', initialChargesCap: 'N/A', residuals: 'N/A', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'prof', cat: 'CAMPAIGNS', color: '#9333ea', name: 'Professionals', d: { targetCustomers: 'Doctors, Engineers, Accountants, Architects, Lecturers, Marketers', eligibilityCriteria: 'Documentary proof of profession', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 5 years', security: 'Absolute / Mortgage', acceptedVehicles: 'Cat A, B & C excl. unpopular', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: 'According to lease / AL', initialChargesCap: 'N/A', residuals: '12M-90%, 24M-77%, 36M-65%, 48M-60%, 60M-50%', earlyTerminations: 'No pre termination fee', remarks: 'Max amount financed < Rs. 15 Mn' } },
    { id: 'for-emp', cat: 'CAMPAIGNS', color: '#e11d48', name: 'Foreign Employees', d: { targetCustomers: 'Foreign remittance earners', eligibilityCriteria: 'Spouse/parents/children residing >6m', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 5 years', security: 'Absolute / Mortgage', acceptedVehicles: 'All Makes excl. unpopular', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: 'According to lease / AL', initialChargesCap: 'Stamp Duty + BIC + Insurance', residuals: '3/4/5Yrs-40%, 6Yrs-30%', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'bn-mb', cat: 'UNREGISTERED', color: '#16a34a', name: 'Brand New Motor Bikes', d: { targetCustomers: 'Salaried / Existing / Business (License mandatory)', eligibilityCriteria: '3m salary slips & bank credits', exposureLimits: 'Max 40% Excl. Capitalization', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Refer annexure', guarantors: 'Minimum 1', bic: '3% of amount financed', stampDuty: '2% of total receivable', initialChargesCap: 'Stamp Duty + BIC + Insurance', residuals: 'N/A', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'ur-car', cat: 'UNREGISTERED', color: '#3b82f6', name: 'UR Cars, Vans & Double cabs', d: { targetCustomers: 'Corporate / Public / SMEs / Pensioners', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 40% Excl. Capitalization', tenure: '1 to 7 years', security: 'Absolute / Mortgage', acceptedVehicles: 'All Makes accepted under CF criteria', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: SD_SPLIT_STR, initialChargesCap: 'Stamp Duty + BIC + Insurance', residuals: '3/4/5Yrs-40%, 6Yrs-30%', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'ur-trk', cat: 'UNREGISTERED', color: '#c2410c', name: 'UR Trucks, Lorries & Double cabs', d: { targetCustomers: 'SMEs / Self-employed / Hiring / Transporters', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 6 years', security: 'Absolute ownership', acceptedVehicles: 'All Makes accepted under CF criteria', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: 'N/A', initialChargesCap: 'BIC + Insurance', residuals: '4/5Yrs-40%', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'bn-im', cat: 'UNREGISTERED', color: '#10b981', name: 'Brand New Indian Minitrucks', d: { targetCustomers: 'SMEs / Transporters / Salaried / Business', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: 'Max 60% Excl. Capitalization', tenure: '1 to 6 years', security: 'Absolute ownership', acceptedVehicles: 'Dimo, Mahindra & Leyland Mini Trucks', guarantors: 'Minimum 1', bic: '2% of amount financed', stampDuty: '2% of total receivable', initialChargesCap: 'Stamp Duty + BIC + Insurance', residuals: '5Yrs-40%', earlyTerminations: 'Company guidelines', remarks: '-' } },
    { id: 'bn-tw', cat: 'UNREGISTERED', color: '#0f766e', name: 'Brand New Three Wheelers', d: { targetCustomers: 'Salaried / SMEs / Hiring / Self Employed', eligibilityCriteria: 'Accepted customers to credit guidelines', exposureLimits: '40% Excl. Capitalization', tenure: '1 to 5 years', security: 'Absolute ownership', acceptedVehicles: 'Bajaj / TVS / Piaggio', guarantors: 'Minimum 1', bic: BIC_TABLE_STR, stampDuty: 'N/A', initialChargesCap: 'Initial charges excl. service charges', residuals: '40% for 3/4/5 Yrs', earlyTerminations: 'Company guidelines', remarks: '-' } }
  ];

  let cgLang = 'en', cgCat = 'ALL', cgSelectedId = 'reg-tw', cgSearch = '';

  function cgRender() {
    const t = CG_UI[cgLang];
    document.getElementById('cgTitle').textContent = t.title;
    document.getElementById('cgSubtitle').textContent = t.subtitle;
    document.getElementById('cgDeviationNotice').textContent = t.deviation;
    document.getElementById('cgMetricExpLabel').textContent = t.exp;
    document.getElementById('cgMetricTenLabel').textContent = t.ten;
    document.getElementById('cgMetricGuaLabel').textContent = t.gua;
    document.getElementById('cgMetricSdLabel').textContent = t.sd;

    document.querySelectorAll('.cg-lang-btn').forEach(b => {
      const a = b.dataset.lang === cgLang;
      b.className = `cg-lang-btn px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${a ? 'bg-cf-forest text-white' : 'text-slate-600 hover:bg-white'}`;
    });

    const qs = document.getElementById('cgQuickSelect');
    qs.innerHTML = CG_PRODUCTS.map(p => `<option value="${p.id}" ${p.id === cgSelectedId ? 'selected' : ''}>${p.name}</option>`).join('');

    const cats = ['ALL', 'EQUIPMENT', 'AUTO_LOAN', 'EC_LEASING', 'CAMPAIGNS', 'UNREGISTERED'];
    document.getElementById('cgCategoryTabs').innerHTML = cats.map(c => {
      const lbl = c === 'ALL' ? `${t.allTab} (${CG_PRODUCTS.length})` : t.cats[c];
      const act = c === cgCat;
      return `<button type="button" data-cat="${c}" class="cg-cat-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${act ? 'bg-cf-forest text-white border-cf-forest' : 'bg-slate-50 text-slate-700 border-slate-200'}">${lbl}</button>`;
    }).join('');
    document.querySelectorAll('.cg-cat-btn').forEach(b => b.addEventListener('click', () => { cgCat = b.dataset.cat; cgRender(); }));

    const filtered = CG_PRODUCTS.filter(p => (cgCat === 'ALL' || p.cat === cgCat) && (!cgSearch || p.name.toLowerCase().includes(cgSearch) || p.d.acceptedVehicles.toLowerCase().includes(cgSearch)));
    document.getElementById('cgProductGrid').innerHTML = filtered.map(p => {
      const act = p.id === cgSelectedId;
      return `<button type="button" data-id="${p.id}" style="border-left:4px solid ${p.color}; ${act ? `background:${p.color};color:#fff;` : ''}" class="cg-prod-btn text-left p-2.5 rounded-xl border border-slate-200 text-xs font-bold transition cursor-pointer hover:shadow-sm">${p.name}</button>`;
    }).join('');
    document.querySelectorAll('.cg-prod-btn').forEach(b => b.addEventListener('click', () => { cgSelectedId = b.dataset.id; cgRender(); }));

    const prod = CG_PRODUCTS.find(p => p.id === cgSelectedId) || CG_PRODUCTS[0];
    document.getElementById('cgDetailBanner').style.background = prod.color;
    document.getElementById('cgDetailCategory').textContent = t.cats[prod.cat];
    document.getElementById('cgDetailName').textContent = prod.name;
    document.getElementById('cgQuickExposure').textContent = prod.d.exposureLimits;
    document.getElementById('cgQuickTenure').textContent = prod.d.tenure;
    document.getElementById('cgQuickGuarantors').textContent = prod.d.guarantors;
    document.getElementById('cgQuickStampDuty').textContent = prod.d.stampDuty;

    document.getElementById('cgAttributesGrid').innerHTML = Object.keys(t.attrs).map(k => `
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <div class="text-xs font-bold text-slate-700 mb-1">${t.attrs[k]}</div>
        <div class="text-xs text-slate-800 leading-relaxed">${prod.d[k]}</div>
      </div>
    `).join('');
  }

  document.querySelectorAll('.cg-lang-btn').forEach(b => b.addEventListener('click', () => { cgLang = b.dataset.lang; cgRender(); }));
  document.getElementById('cgQuickSelect').addEventListener('change', e => { cgSelectedId = e.target.value; cgRender(); });
  document.getElementById('cgSearchInput').addEventListener('input', e => { cgSearch = e.target.value.trim().toLowerCase(); cgRender(); });
  cgRender();

  // =========================================================================
  // MODULE 4: RENTAL CALCULATION
  // =========================================================================
  let rBulks = [], rSchedule = [];
  const pNum = s => { const n = parseFloat(String(s || '').replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };
  const fW = v => Math.round(v).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const fW2 = v => Math.round(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function getRentDeal() {
    const prod = document.getElementById('rentProduct').value;
    const fac = Math.round(pNum(document.getElementById('rentAmount').value));
    const rate = (parseFloat(document.getElementById('rentIrr').value) || 0) / 100 / 12;
    const n = Math.max(1, parseInt(document.getElementById('rentPeriod').value, 10) || 60);
    const bicMode = document.getElementById('rentBicMode').value;
    const bicVal = bicMode === '2' ? Math.round(fac * 0.02) : bicMode === '1' ? Math.round(fac * 0.01) : bicMode === 'manual' ? Math.round(pNum(document.getElementById('rentBicManual').value)) : 0;
    const insVal = Math.round(pNum(document.getElementById('rentInsAmount').value));
    const capSd = document.getElementById('rentCapSd').checked;
    const capBic = document.getElementById('rentCapBic').checked;
    const capIns = document.getElementById('rentCapIns').checked;

    const getB = m => { const f = rBulks.find(b => b.month === m); return f ? f.amount : 0; };
    const solvePmt = prin => {
      let pvB = 0, facR = 0;
      for (let m = 1; m <= n; m++) {
        const b = getB(m);
        if (b > 0) pvB += b / Math.pow(1 + rate, m);
        else facR += 1 / Math.pow(1 + rate, m);
      }
      return facR > 0 ? Math.round(Math.max(0, (prin - pvB) / facR)) : 0;
    };

    const baseCap = (capBic ? bicVal : 0) + (capIns ? insVal : 0);
    const baseRental = solvePmt(fac + baseCap);
    let baseRec = 0;
    for (let m = 1; m <= n; m++) baseRec += getB(m) > 0 ? getB(m) : baseRental;

    const sdVal = prod === 'HP' ? Math.round(baseRec * 0.01) : prod === 'Leasing' ? Math.round(baseRec * 0.02) : Math.round(fac * 0.001);
    const totalCap = baseCap + (capSd ? sdVal : 0);
    const finalPrin = fac + totalCap;
    const finalRental = capSd ? solvePmt(finalPrin) : baseRental;

    return { prod, fac, rate, n, bicVal, insVal, sdVal, baseRental, baseRec, totalCap, finalPrin, finalRental, getB };
  }

  function renderRentBulks() {
    document.getElementById('rentBulkList').innerHTML = rBulks.map((b, i) => `
      <span class="inline-flex items-center gap-1.5 bg-emerald-50 text-cf-forest border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-bold">
        M${b.month}: Rs ${fW(b.amount)} <button type="button" data-i="${i}" class="r-rm-bulk text-rose-600 cursor-pointer">×</button>
      </span>
    `).join('');
    document.querySelectorAll('.r-rm-bulk').forEach(b => b.addEventListener('click', () => { rBulks.splice(parseInt(b.dataset.i, 10), 1); renderRentBulks(); calcRent(); }));
  }

  function calcRent() {
    document.getElementById('rentBicManual').disabled = document.getElementById('rentBicMode').value !== 'manual';
    const d = getRentDeal();
    document.getElementById('rentSdPreview').textContent = `Rs ${fW2(d.sdVal)}`;
    document.getElementById('rentBicPreview').textContent = `Rs ${fW2(d.bicVal)}`;
    document.getElementById('rentInsPreview').textContent = `Rs ${fW2(d.insVal)}`;
    document.getElementById('rentSdHint').textContent = d.prod === 'HP' ? '1% of Base Receivable' : d.prod === 'Leasing' ? '2% of Base Receivable' : '0.1% of Facility';
    document.getElementById('rentOutMonthly').textContent = fW2(d.finalRental);
    document.getElementById('rentOutPrincipalNote').textContent = `Financed Principal: Rs ${fW2(d.finalPrin)}`;
    document.getElementById('rentBdBase').textContent = fW2(d.baseRental);
    document.getElementById('rentBdRec').textContent = fW2(d.baseRec);
    document.getElementById('rentBdCap').textContent = fW2(d.totalCap);

    let bal = d.finalPrin, cI = 0, cP = 0; rSchedule = [];
    for (let m = 1; m <= d.n; m++) {
      const b = d.getB(m), r = b > 0 ? b : d.finalRental, type = b > 0 ? 'Bulk' : 'Regular';
      const int = Math.round(bal * d.rate);
      let prin = r - int, nBal = bal - prin;
      if (m === d.n && Math.abs(nBal) <= 50) { prin = bal; nBal = 0; }
      cI += int; cP += prin;
      rSchedule.push({ m, r, int, prin, bal: nBal, cI, cP, cov: r >= int, type });
      bal = nBal;
    }
    document.getElementById('rentScheduleBody').innerHTML = rSchedule.map(s => `
      <tr class="${s.type === 'Bulk' ? 'bg-emerald-50 font-bold' : 'bg-white'}">
        <td class="p-2 text-center">${s.m}</td><td class="p-2">${fW2(s.r)}</td><td class="p-2">${fW2(s.int)}</td>
        <td class="p-2">${fW2(s.prin)}</td><td class="p-2">${fW2(s.bal)}</td><td class="p-2">${fW2(s.cI)}</td>
        <td class="p-2">${fW2(s.cP)}</td><td class="p-2 ${s.cov ? 'text-emerald-600' : 'text-rose-600'}">${s.cov ? 'Yes' : 'No'}</td>
        <td class="p-2 font-sans">${s.type}</td>
      </tr>
    `).join('');
  }

  ['rentProduct','rentAmount','rentIrr','rentPeriod','rentCapSd','rentBicMode','rentBicManual','rentCapBic','rentInsAmount','rentCapIns'].forEach(id => {
    document.getElementById(id).addEventListener('input', calcRent);
    document.getElementById(id).addEventListener('change', calcRent);
  });
  document.getElementById('rentAddBulkBtn').addEventListener('click', () => {
    const m = parseInt(document.getElementById('rentBulkMonth').value, 10), a = Math.round(pNum(document.getElementById('rentBulkAmount').value));
    if (m >= 1 && a > 0) { rBulks = rBulks.filter(b => b.month !== m); rBulks.push({ month: m, amount: a }); rBulks.sort((x, y) => x.month - y.month); renderRentBulks(); calcRent(); }
  });
  document.getElementById('rentClearBulksBtn').addEventListener('click', () => { rBulks = []; renderRentBulks(); calcRent(); });
  document.getElementById('rentCalcBtn').addEventListener('click', () => { calcRent(); showToast('Schedule updated!'); });
  document.getElementById('rentCsvBtn').addEventListener('click', () => {
    let csv = 'Month,Rental,Interest,Principal,Balance,CumInt,CumPrin,Covered,Type\n';
    rSchedule.forEach(s => csv += `${s.m},${s.r},${s.int},${s.prin},${s.bal},${s.cI},${s.cP},${s.cov ? 'Yes' : 'No'},${s.type}\n`);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Rental_Schedule.csv'; a.click();
  });
  document.getElementById('rentResetBtn').addEventListener('click', () => {
    document.getElementById('rentProduct').value = 'Leasing'; document.getElementById('rentAmount').value = '18,000,000';
    document.getElementById('rentIrr').value = '16'; document.getElementById('rentPeriod').value = '60';
    document.getElementById('rentBicMode').value = '0'; document.getElementById('rentBicManual').value = '0';
    document.getElementById('rentInsAmount').value = '0'; document.getElementById('rentCapSd').checked = true;
    document.getElementById('rentCapBic').checked = false; document.getElementById('rentCapIns').checked = false;
    rBulks = []; renderRentBulks(); calcRent();
  });
  calcRent();
})();
