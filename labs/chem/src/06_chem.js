
/* =====================================================================
   КИМИЁ: массаҳои молярӣ, реаксияҳо, стехиометрия
   ===================================================================== */
const MM = { K:39.10, Na:22.99, Ca:40.08, Mg:24.31, Zn:65.38, Fe:55.85, Cu:63.55, H2O:18.02, HCl:36.46, CuSO4:159.61,
  KOH:56.11, NaOH:40.00, 'Ca(OH)2':74.09, 'Mg(OH)2':58.32, H2:2.016, MgCl2:95.21, CaCl2:110.98, ZnCl2:136.29, FeCl2:126.75,
  ZnSO4:161.47, FeSO4:151.91, MgSO4:120.37, 'Cu(OH)2':97.56, K2SO4:174.26, Na2SO4:142.04, CaSO4:136.14,
  H2SO4:98.08, AgNO3:169.87, BaCl2:208.23, Na2CO3:105.99, FeCl3:162.20, NaCl:58.44, 'Fe(OH)3':106.87, AgCl:143.32, NaNO3:84.99,
  HNO3:63.01, 'Ba(NO3)2':261.34, 'Fe(NO3)3':241.86, BaSO4:233.39, CuCl2:134.45, CO2:44.01, BaCO3:197.34, CuCO3:123.56, Ag2CO3:275.75, Ag2O:231.74,
  C2H5OH:46.07, C2H5ONa:68.05, C2H5OK:84.16, CH3COOH:60.05, CH3COONa:82.03, 'Mg(CH3COO)2':142.39, 'Zn(CH3COO)2':183.48 };
const FML = { H2O:'H₂O', HCl:'HCl', CuSO4:'CuSO₄', KOH:'KOH', NaOH:'NaOH', 'Ca(OH)2':'Ca(OH)₂', 'Mg(OH)2':'Mg(OH)₂', H2:'H₂',
  MgCl2:'MgCl₂', CaCl2:'CaCl₂', ZnCl2:'ZnCl₂', FeCl2:'FeCl₂', ZnSO4:'ZnSO₄', FeSO4:'FeSO₄', MgSO4:'MgSO₄', 'Cu(OH)2':'Cu(OH)₂',
  K2SO4:'K₂SO₄', Na2SO4:'Na₂SO₄', CaSO4:'CaSO₄', Cu:'Cu', K:'K', Na:'Na', Ca:'Ca', Mg:'Mg', Zn:'Zn', Fe:'Fe', PHPH:'C₂₀H₁₄O₄',
  H2SO4:'H₂SO₄', AgNO3:'AgNO₃', BaCl2:'BaCl₂', Na2CO3:'Na₂CO₃', FeCl3:'FeCl₃', NaCl:'NaCl', 'Fe(OH)3':'Fe(OH)₃', AgCl:'AgCl', NaNO3:'NaNO₃',
  HNO3:'HNO₃', 'Ba(NO3)2':'Ba(NO₃)₂', 'Fe(NO3)3':'Fe(NO₃)₃', BaSO4:'BaSO₄', CuCl2:'CuCl₂', CO2:'CO₂', BaCO3:'BaCO₃', CuCO3:'CuCO₃', Ag2CO3:'Ag₂CO₃', Ag2O:'Ag₂O',
  C2H5OH:'C₂H₅OH', CH3COOH:'CH₃COOH', GLY:'C₃H₅(OH)₃', GLU:'C₆H₁₂O₆', PHEN:'C₆H₅OH', STARCH:'(C₆H₁₀O₅)ₙ', BR2:'Br₂ (об)', I2:'I₂ (об)',
  KMNO4:'KMnO₄', CUOH2:'Cu(OH)₂', TOL:'[Ag(NH₃)₂]OH', OIL:'Равған', PROT:'Сафеда', C2H5ONa:'C₂H₅ONa', C2H5OK:'C₂H₅OK', CH3COONa:'CH₃COONa',
  'Mg(CH3COO)2':'(CH₃COO)₂Mg', 'Zn(CH3COO)2':'(CH₃COO)₂Zn' };
const VM = 24; // л/мол дар шароити хона

// vis: float — шино мекунад; ball — гӯлача; flame — ранги шуъла; smoke; pop; turb — хиранокӣ; coat — қабати мис; green — Fe²⁺
const REACT = {
  'K|H2O':  { t:'K_H2O',  eq:'2K + 2H₂O → 2KOH + H₂↑',        R:[['K',2],['H2O',2]],  P:[['KOH',2],['H2',1]],      dH:-393, dur:5,   vis:{ float:1, ball:1, flame:0xa060ff, smoke:1, pop:1, splash:1 } },
  'Na|H2O': { t:'Na_H2O', eq:'2Na + 2H₂O → 2NaOH + H₂↑',      R:[['Na',2],['H2O',2]], P:[['NaOH',2],['H2',1]],     dH:-368, dur:8,   vis:{ float:1, ball:1, flame:0xffc020, flicker:1, smoke:0.6, pop:1, splash:1 } },
  'Ca|H2O': { t:'Ca_H2O', eq:'Ca + 2H₂O → Ca(OH)₂ + H₂↑',      R:[['Ca',1],['H2O',2]], P:[['Ca(OH)2',1],['H2',1]],  dH:-414, dur:25,  vis:{ turb:1 } },
  'Mg|H2O': { t:'Mg_H2O', eq:'Mg + 2H₂O →(t°) Mg(OH)₂ + H₂↑',  R:[['Mg',1],['H2O',2]], P:[['Mg(OH)2',1],['H2',1]],  dH:-353, dur:20000, vis:{} },
  'Mg|HCl': { t:'Mg_HCl', eq:'Mg + 2HCl → MgCl₂ + H₂↑',        R:[['Mg',1],['HCl',2]], P:[['MgCl2',1],['H2',1]],    dH:-467, dur:20,  vis:{} },
  'Ca|HCl': { t:'Ca_HCl', eq:'Ca + 2HCl → CaCl₂ + H₂↑',        R:[['Ca',1],['HCl',2]], P:[['CaCl2',1],['H2',1]],    dH:-543, dur:10,  vis:{}, note:'caExtra' },
  'Zn|HCl': { t:'Zn_HCl', eq:'Zn + 2HCl → ZnCl₂ + H₂↑',        R:[['Zn',1],['HCl',2]], P:[['ZnCl2',1],['H2',1]],    dH:-154, dur:150, vis:{} },
  'Fe|HCl': { t:'Fe_HCl', eq:'Fe + 2HCl → FeCl₂ + H₂↑',        R:[['Fe',1],['HCl',2]], P:[['FeCl2',1],['H2',1]],    dH:-88,  dur:300, vis:{ green:1 } },
  'Zn|CuSO4':{ t:'Zn_CuSO4', eq:'Zn + CuSO₄ → ZnSO₄ + Cu',     R:[['Zn',1],['CuSO4',1]], P:[['ZnSO4',1],['Cu',1]],  dH:-217, dur:90,  vis:{ coat:1 } },
  'Fe|CuSO4':{ t:'Fe_CuSO4', eq:'Fe + CuSO₄ → FeSO₄ + Cu',     R:[['Fe',1],['CuSO4',1]], P:[['FeSO4',1],['Cu',1]],  dH:-153, dur:80,  vis:{ coat:1, green:0.4 } },
  'Mg|CuSO4':{ t:'Mg_CuSO4', eq:'Mg + CuSO₄ → MgSO₄ + Cu',     R:[['Mg',1],['CuSO4',1]], P:[['MgSO4',1],['Cu',1]],  dH:-532, dur:30,  vis:{ coat:1, fizz:1 } },
  'Mg|H2SO4':{ t:'Mg_H2SO4', eq:'Mg + H₂SO₄ → MgSO₄ + H₂↑',     R:[['Mg',1],['H2SO4',1]], P:[['MgSO4',1],['H2',1]],  dH:-467, dur:18,  vis:{} },
  'Zn|H2SO4':{ t:'Zn_H2SO4', eq:'Zn + H₂SO₄ → ZnSO₄ + H₂↑',     R:[['Zn',1],['H2SO4',1]], P:[['ZnSO4',1],['H2',1]],  dH:-160, dur:140, vis:{} },
  'Fe|H2SO4':{ t:'Fe_H2SO4', eq:'Fe + H₂SO₄ → FeSO₄ + H₂↑',     R:[['Fe',1],['H2SO4',1]], P:[['FeSO4',1],['H2',1]],  dH:-90,  dur:280, vis:{ green:1 } },
  'Na|C2H5OH':{ t:'Na_EtOH', eq:'2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑', R:[['Na',2],['C2H5OH',2]], P:[['C2H5ONa',2],['H2',1]], dH:-190, dur:45, vis:{} },
  'K|C2H5OH': { t:'K_EtOH',  eq:'2C₂H₅OH + 2K → 2C₂H₅OK + H₂↑',  R:[['K',2],['C2H5OH',2]],  P:[['C2H5OK',2],['H2',1]],  dH:-210, dur:18, vis:{} },
  'Mg|CH3COOH':{ t:'Mg_AcOH', eq:'Mg + 2CH₃COOH → (CH₃COO)₂Mg + H₂↑', R:[['Mg',1],['CH3COOH',2]], P:[['Mg(CH3COO)2',1],['H2',1]], dH:-420, dur:60, vis:{} },
  'Zn|CH3COOH':{ t:'Zn_AcOH', eq:'Zn + 2CH₃COOH → (CH₃COO)₂Zn + H₂↑', R:[['Zn',1],['CH3COOH',2]], P:[['Zn(CH3COO)2',1],['H2',1]], dH:-150, dur:420, vis:{} }
};

/* ---------------- Реаксияҳои мубодилаи ионӣ (маҳлул + маҳлул) ----------------
   Қоида: мубодила танҳо вақте меравад, ки тахшин (↓), газ (↑) ё об ҳосил шавад. */
const LL = {};
for (const [a, b, d] of [
  ['HCl','NaOH',     { eq:'HCl + NaOH → NaCl + H₂O', R:[['HCl',1],['NaOH',1]], P:[['NaCl',1],['H2O',1]], kind:'heat', type:'Нейтрализатсия (мубодила)',
    see:'Тағйироти намоён нест, вале маҳлул гарм мешавад. Агар фенолфталеин бошад, ранги малина нопадид мешавад.', why:'H⁺ + OH⁻ → H₂O: кислота ва ишқор намак ва об ҳосил мекунанд.' }],
  ['H2SO4','NaOH',   { eq:'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O', R:[['H2SO4',1],['NaOH',2]], P:[['Na2SO4',1],['H2O',2]], kind:'heat', type:'Нейтрализатсия (мубодила)',
    see:'Маҳлул гарм мешавад; ранги намоён нест.', why:'H⁺ + OH⁻ → H₂O. Кислотаи сулфат ду протон дорад — барои ҳар мол ду мол NaOH лозим.' }],
  ['CuSO4','NaOH',   { eq:'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄', R:[['CuSO4',1],['NaOH',2]], P:[['Cu(OH)2',1],['Na2SO4',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини кабуди желемонанд пайдо мешавад.', why:'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ — гидроксиди мис(II) дар об ҳал намешавад.' }],
  ['FeCl3','NaOH',   { eq:'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl', R:[['FeCl3',1],['NaOH',3]], P:[['Fe(OH)3',1],['NaCl',3]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини қаҳвагии сурх (ранги занг) пайдо мешавад.', why:'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓ — реаксияи сифатӣ ба ионҳои Fe³⁺.' }],
  ['AgNO3','NaOH',   { eq:'2AgNO₃ + 2NaOH → Ag₂O↓ + 2NaNO₃ + H₂O', R:[['AgNO3',2],['NaOH',2]], P:[['Ag2O',1],['NaNO3',2],['H2O',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини қаҳвагии торик пайдо мешавад.', why:'AgOH ноустувор аст ва фавран ба Ag₂O ва об ҷудо мешавад.' }],
  ['AgNO3','NaCl',   { eq:'AgNO₃ + NaCl → AgCl↓ + NaNO₃', R:[['AgNO3',1],['NaCl',1]], P:[['AgCl',1],['NaNO3',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафеди панирмонанд пайдо мешавад.', why:'Ag⁺ + Cl⁻ → AgCl↓ — реаксияи сифатӣ ба ионҳои хлорид.' }],
  ['AgNO3','HCl',    { eq:'AgNO₃ + HCl → AgCl↓ + HNO₃', R:[['AgNO3',1],['HCl',1]], P:[['AgCl',1],['HNO3',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафеди панирмонанд, ки дар кислотаи нитрат ҳал намешавад.', why:'Ag⁺ + Cl⁻ → AgCl↓ — бо ҳамин реаксия кислотаи хлоридро муайян мекунанд.' }],
  ['AgNO3','BaCl2',  { eq:'2AgNO₃ + BaCl₂ → 2AgCl↓ + Ba(NO₃)₂', R:[['AgNO3',2],['BaCl2',1]], P:[['AgCl',2],['Ba(NO3)2',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафеди панирмонанд.', why:'Ag⁺ + Cl⁻ → AgCl↓.' }],
  ['AgNO3','FeCl3',  { eq:'3AgNO₃ + FeCl₃ → 3AgCl↓ + Fe(NO₃)₃', R:[['AgNO3',3],['FeCl3',1]], P:[['AgCl',3],['Fe(NO3)3',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафед дар маҳлули зард.', why:'Ag⁺ + Cl⁻ → AgCl↓; ионҳои Fe³⁺ дар маҳлул мемонанд.' }],
  ['AgNO3','Na2CO3', { eq:'2AgNO₃ + Na₂CO₃ → Ag₂CO₃↓ + 2NaNO₃', R:[['AgNO3',2],['Na2CO3',1]], P:[['Ag2CO3',1],['NaNO3',2]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини зарди равшан.', why:'2Ag⁺ + CO₃²⁻ → Ag₂CO₃↓.' }],
  ['BaCl2','H2SO4',  { eq:'BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl', R:[['BaCl2',1],['H2SO4',1]], P:[['BaSO4',1],['HCl',2]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафеди ширӣ, ки дар кислотаҳо ҳал намешавад.', why:'Ba²⁺ + SO₄²⁻ → BaSO₄↓ — реаксияи сифатӣ ба ионҳои сулфат.' }],
  ['BaCl2','CuSO4',  { eq:'BaCl₂ + CuSO₄ → BaSO₄↓ + CuCl₂', R:[['BaCl2',1],['CuSO4',1]], P:[['BaSO4',1],['CuCl2',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафед; маҳлул кабуд мемонад (ионҳои Cu²⁺).', why:'Ba²⁺ + SO₄²⁻ → BaSO₄↓.' }],
  ['BaCl2','Na2CO3', { eq:'BaCl₂ + Na₂CO₃ → BaCO₃↓ + 2NaCl', R:[['BaCl2',1],['Na2CO3',1]], P:[['BaCO3',1],['NaCl',2]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини сафед.', why:'Ba²⁺ + CO₃²⁻ → BaCO₃↓. Ин тахшин дар кислота бо хориҷ шудани CO₂ ҳал мешавад (фарқ аз BaSO₄).' }],
  ['CuSO4','Na2CO3', { eq:'CuSO₄ + Na₂CO₃ → CuCO₃↓ + Na₂SO₄', R:[['CuSO4',1],['Na2CO3',1]], P:[['CuCO3',1],['Na2SO4',1]], kind:'ppt', type:'Мубодила — тахшин',
    see:'Тахшини кабуди сабзчатоб (дар асл — карбонати асосии мис, малахит).', why:'Cu²⁺ + CO₃²⁻ → CuCO₃↓.' }],
  ['HCl','Na2CO3',   { eq:'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑', R:[['Na2CO3',1],['HCl',2]], P:[['NaCl',2],['H2O',1],['CO2',1]], kind:'gas', type:'Мубодила — газ',
    see:'Ҷӯшиши шадид: пуфакҳои гази CO₂ хориҷ мешаванд.', why:'CO₃²⁻ + 2H⁺ → H₂O + CO₂↑ — кислотаи карбонат ноустувор аст ва ҷудо мешавад.' }],
  ['H2SO4','Na2CO3', { eq:'Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑', R:[['Na2CO3',1],['H2SO4',1]], P:[['Na2SO4',1],['H2O',1],['CO2',1]], kind:'gas', type:'Мубодила — газ',
    see:'Ҷӯшиш — гази CO₂ хориҷ мешавад.', why:'CO₃²⁻ + 2H⁺ → H₂O + CO₂↑.' }],
]) LL[[a, b].sort().join('|')] = d;
/* ---------------- Органика: реаксияҳои сифатӣ (синфҳои 10–11) ---------------- */
const HEAT = ' 🔥 Барои дидан стаканро дар плита то 70–80 °C гарм кунед.';
for (const [a, b, d] of [
  ['BR2','OIL', { eq:'R–CH=CH–R′ + Br₂ → R–CHBr–CHBr–R′', type:'Пайвастшавӣ (бромдоршавӣ)', see:'Оби бромдор (зарди норинҷӣ) беранг мешавад.', why:'Бром ба пайвасти дугонаи C=C ҳамроҳ мешавад — реаксияи сифатӣ ба пайвастҳои сернашуда (алкенҳо, равғанҳои растанӣ).' }],
  ['BR2','PHEN', { eq:'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr', type:'Ивазкунӣ (бромдоршавӣ)', see:'Оби бромдор беранг мешавад ва тахшини сафеди 2,4,6-трибромфенол пайдо мешавад.', why:'Гурӯҳи –OH ҳалқаи бензолро фаъол мекунад: бром се атоми гидрогенро иваз мекунад (бензол бе катализатор чунин намекунад).' }],
  ['KMNO4','OIL', { eq:'3R–CH=CH–R′ + 2KMnO₄ + 4H₂O → 3R–CH(OH)–CH(OH)–R′ + 2MnO₂↓ + 2KOH', type:'Оксидшавӣ (реаксияи Вагнер)', see:'Ранги бунафш нопадид мешавад, тахшини қаҳвагии MnO₂ пайдо мешавад.', why:'Пайвасти дугонаи C=C оксид шуда гликол ҳосил мекунад — реаксияи сифатӣ ба пайвастҳои сернашуда.' }],
  ['I2','STARCH', { eq:'Крахмал + I₂ → комплекси кабуди тира', type:'Реаксияи сифатӣ ба крахмал', see:'Маҳлул кабуди тира (қариб сиёҳ) мешавад. Ҳангоми гармкунӣ ранг гум мешавад ва ҳангоми хунукшавӣ бармегардад.', why:'Молекулаҳои йод дар дохили спирали амилоза ҷой мегиранд; гармӣ спиралро «мекушояд».' }],
  ['CUOH2','GLY', { eq:'2C₃H₅(OH)₃ + Cu(OH)₂ → (C₃H₇O₃)₂Cu + 2H₂O', type:'Реаксияи сифатӣ ба спиртҳои бисёратома', see:'Тахшини кабуд ҳал мешавад — маҳлули кабуди тираи шаффоф ҳосил мешавад.', why:'Гурӯҳҳои –OH-и ҳамсоя бо Cu²⁺ комплекси устувор (глитсерати мис) месозанд. Этанол чунин намекунад.' }],
  ['CUOH2','GLU', { eq:'сард: глюкоза + Cu(OH)₂ → маҳлули кабуди тира;  t°: C₆H₁₂O₆ + 2Cu(OH)₂ → C₆H₁₂O₇ + Cu₂O↓ + 2H₂O', type:'Реаксияи сифатӣ: спирти бисёратома ва алдегид', see:'Дар сардӣ — маҳлули кабуди тира. Ҳангоми гармкунӣ — тахшини зард, баъд сурхи хиштии Cu₂O.' + HEAT, why:'Глюкоза ҳам гурӯҳҳои –OH (комплекс бо Cu²⁺) ва ҳам гурӯҳи алдегидии –CHO (дар гармӣ Cu²⁺-ро то Cu⁺ барқарор мекунад) дорад.' }],
  ['CUOH2','PROT', { eq:'Сафеда + Cu(OH)₂ (муҳити ишқорӣ) → комплекси бунафш', type:'Реаксияи биуретӣ', see:'Маҳлул бунафш мешавад.', why:'Пайвастҳои пептидии –CO–NH– бо ионҳои Cu²⁺ комплекси бунафш месозанд — реаксияи сифатӣ ба сафедаҳо.' }],
  ['GLU','TOL', { eq:'C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH →(t°) C₆H₁₂O₇ + 2Ag↓ + 4NH₃ + H₂O', type:'Реаксияи «оинаи нуқрагин»', see:'Ҳангоми гармкунӣ деворҳои стакан бо қабати ялақноки нуқра пӯшида мешаванд.' + HEAT, why:'Гурӯҳи алдегидӣ ионҳои Ag⁺-ро то нуқраи металлӣ барқарор мекунад — реаксияи сифатӣ ба алдегидҳо.' }],
  ['FeCl3','PHEN', { eq:'6C₆H₅OH + FeCl₃ → комплекси бунафш + 3HCl', type:'Реаксияи сифатӣ ба фенол', see:'Маҳлул бунафш мешавад.', why:'Фенол бо ионҳои Fe³⁺ комплекси рангдор месозад; спиртҳо чунин намекунанд.' }],
  ['CH3COOH','Na2CO3', { eq:'2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂↑', R:[['Na2CO3',1],['CH3COOH',2]], P:[['CH3COONa',2],['H2O',1],['CO2',1]], kind:'gas', type:'Мубодила — газ (хосияти кислотаҳо)', see:'Ҷӯшиш — гази CO₂ хориҷ мешавад.', why:'Кислотаи сирко аз кислотаи карбонат қавитар аст ва онро аз намак берун мекунад.' }],
  ['CH3COOH','NaOH', { eq:'CH₃COOH + NaOH → CH₃COONa + H₂O', R:[['CH3COOH',1],['NaOH',1]], P:[['CH3COONa',1],['H2O',1]], kind:'heat', type:'Нейтрализатсия', see:'Маҳлул каме гарм мешавад; бо фенолфталеин ранги малина нопадид мешавад.', why:'H⁺ + OH⁻ → H₂O; ацетати натрий ҳосил мешавад.' }],
  ['CUOH2','HCl', { eq:'Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O', type:'Мубодила (асос + кислота)', see:'Тахшини кабуд ҳал мешавад — маҳлули кабуди сабзчатоб.', why:'Асоси ҳалнашаванда бо кислота намак ва об ҳосил мекунад.' }],
  ['CUOH2','H2SO4', { eq:'Cu(OH)₂ + H₂SO₄ → CuSO₄ + 2H₂O', type:'Мубодила (асос + кислота)', see:'Тахшин ҳал мешавад — маҳлули кабуди шаффоф.', why:'Cu(OH)₂ + 2H⁺ → Cu²⁺ + 2H₂O.' }],
  ['CUOH2','CH3COOH', { eq:'Cu(OH)₂ + 2CH₃COOH → (CH₃COO)₂Cu + 2H₂O', type:'Мубодила (асос + кислота)', see:'Тахшин оҳиста ҳал мешавад — маҳлули кабуди сабзчатоб.', why:'Ҳатто кислотаи суст асоси ҳалнашавандаро ҳал мекунад.' }],
]) LL[[a, b].sort().join('|')] = d;
// ҷуфтҳое, ки воқеан реаксия мекунанд, вале дар ин лаборатория ҳоло нишон дода намешаванд
const LL_SKIP = new Set(['FeCl3|Na2CO3']);
// ду марҳила: металли ишқорӣ/ишқорзаминӣ + CuSO₄
const STAGE2 = {
  K:  { eq:'2KOH + CuSO₄ → Cu(OH)₂↓ + K₂SO₄',   R:[['KOH',2],['CuSO4',1]],      P:[['Cu(OH)2',1],['K2SO4',1]] },
  Na: { eq:'2NaOH + CuSO₄ → Cu(OH)₂↓ + Na₂SO₄', R:[['NaOH',2],['CuSO4',1]],     P:[['Cu(OH)2',1],['Na2SO4',1]] },
  Ca: { eq:'Ca(OH)₂ + CuSO₄ → Cu(OH)₂↓ + CaSO₄', R:[['Ca(OH)2',1],['CuSO4',1]], P:[['Cu(OH)2',1],['CaSO4',1]] }
};

/* ---------------- Ҳолати лаборатория ---------------- */
const LAB = {
  subs:[], ind:false, metal:null, metal2:null, V:0,
  sol:{ H:0, Cu:0, Fe:0, OH:0, Mg:0, CaOH2:0, CuOH2:0, cloud:0, Ag:0, Ba:0, CO3:0, Fe3:0, SO4:0, Cl:0, cloudCol:0x6badf2, o:{}, cx:{ iod:0, cuGly:0, cuGlu:0, cu2o:0, biuret:0, mirror:0, phenFe:0, mno2:0, oilBr:0 } },
  T:22, target:22, rx:null, h2:0, co2:0, busy:false, frozen:false, boiling:false, lastEntry:null
};
const fmt = (x, d=2) => (Math.abs(x) < 1e-12 ? '0' : x.toFixed(d)).replace('.', ',');
function fmtN(n) { if (n === 0 || Math.abs(n) < 1e-9) return '0'; const d = n >= 1 ? 3 : (n >= 0.01 ? 4 : 5); return n.toFixed(d).replace(/0+$/,'').replace(/[.,]$/,'').replace('.', ','); }
const has = id => LAB.subs.includes(id);
const liqH = () => C(levelForVol(LAB.V)); // ҳаҷм → сатҳ аз рӯи шакли зарф (05_lab.js), см → воҳиди маҳаллӣ
function surfaceY() { return BK.bottom + liqH(); }

/* ---------------- Хосияти моддаҳо: n ва «гирифта шуд» ---------------- */
function inputOf(f) {
  const r = REAG[f];
  if (r && r.kind==='metal') { const m = LAB.metal && LAB.metal.id===f ? LAB.metal.m0 : AMOUNT[f]; return { n:m/MM[f], taken:`${fmt(m,2)} ${L.g}` }; }
  const V = LAB.V;
  if (f==='H2O') return { n:V/MM.H2O, taken:`${fmt(V,0)} ${L.ml} (${fmt(V,0)} ${L.g})` };
  if (f==='HCl') return { n:LAB.sol.H, taken:`${fmt(LAB.vol.HCl||0,0)} ${L.ml} · 1 моль/л` };
  if (f==='CuSO4') return { n:LAB.sol.Cu, taken:`${fmt(LAB.vol.CuSO4||0,0)} ${L.ml} · 0,5 моль/л` };
  if (f==='H2SO4') return { n:LAB.sol.H/2, taken:`${fmt(LAB.vol.H2SO4||0,0)} ${L.ml} · 0,5 моль/л` };
  if (r && r.kind==='liquid') { const v = LAB.vol[f]||0; return { n:v/1000*r.c, taken:`${fmt(v,0)} ${L.ml} · ${String(r.c).replace('.',',')} моль/л` }; }
  return { n:0, taken:'—' };
}
function stoich(R, P, inputs) {
  let xi = Infinity, limF = null;
  for (const [f,nu] of R) { const v = inputs[f].n/nu; if (v < xi) { xi = v; limF = f; } }
  const rows = R.map(([f,nu]) => { const n = inputs[f].n, used = nu*xi; return { f, nu, taken:inputs[f].taken, n, used, left:Math.max(0,n-used), lim:f===limF }; });
  const prods = P.map(([f,nu]) => ({ f, nu, n:nu*xi, m:nu*xi*MM[f] }));
  return { xi, limF, rows, prods };
}
function stoichTable(st) {
  const r = st.rows.map(x=>`<tr class="${x.lim?'lim':''}"><td><b>${FML[x.f]}</b> — ${L.sub[x.f]||''}${x.lim?` <span class="tag danger">${L.lim}</span>`:''}</td><td>${x.taken}</td><td>${fmtN(x.n)}</td><td>${fmtN(x.used)}</td><td>${x.left<1e-9?'0':fmtN(x.left)}${x.f in MM && REAG[x.f]?.kind==='metal' && x.left>1e-9?` (${fmt(x.left*MM[x.f],2)} ${L.g})`:''}</td></tr>`).join('');
  const p = st.prods.map(x=>`<tr><td><b>${FML[x.f]}</b> — ${L.sub[x.f]||''}</td><td>${fmtN(x.n)}</td><td>${fmt(x.m, x.m<0.1?3:2)} ${L.g}${x.f==='H2'?` · ${fmt(x.n*VM*1000,0)} ${L.ml}`:''}</td></tr>`).join('');
  return `<div class="tablewrap"><table><thead><tr><th>${L.thSub}</th><th>${L.thTaken}</th><th>${L.thMol}</th><th>${L.thUsed}</th><th>${L.thLeft}</th></tr></thead><tbody>${r}</tbody></table></div>
          <div class="tablewrap"><table><thead><tr><th>${L.thProd}</th><th>${L.thMol}</th><th>${L.thMass}</th></tr></thead><tbody>${p}</tbody></table></div>`;
}

/* ---------------- Дафтари лаборатория ---------------- */
let entryCount = 0;
function addEntry({ title, tag, tagCls, eq='', rows=[], body='', safe='' }) {
  entryCount++;
  const el = document.createElement('article'); el.className = 'entry';
  const dl = rows.filter(r=>r[1]).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  el.innerHTML = `<h3><span>#${entryCount}. ${title}</span><span class="tag ${tagCls}">${tag}</span></h3>${eq?`<div class="eq">${eq}</div>`:''}${dl?`<dl>${dl}</dl>`:''}${body}
    <div class="safe">⚠ ${L.safety}: ${safe || 'Айнаки муҳофизатӣ ва халат пӯшед; моддаҳоро начашед ва бӯй накунед.'}</div>`;
  $('#nbList').prepend(el); $('#nbEmpty').hidden = true;
  window.dispatchEvent(new CustomEvent('lab:entry', { detail:{ title, tag, tagCls, eq, rows, safe } })); // табло (11_monitor.js)
  LAB.lastEntry = el; return el;
}

/* ---------------- Илова кардани модда ба стакан ---------------- */
function addLiquid(id, vol) {
  LAB.vol[id] = (LAB.vol[id]||0) + vol; LAB.V += vol;
  const n = vol/1000*(REAG[id].c || 0), s = LAB.sol;
  if (id==='HCl') { s.H += n; s.Cl += n; }
  if (id==='CuSO4') { s.Cu += n; s.SO4 += n; }
  if (id==='NaOH') s.OH += n;
  if (id==='H2SO4') { s.H += 2*n; s.SO4 += n; }
  if (id==='AgNO3') s.Ag += n;
  if (id==='BaCl2') { s.Ba += n; s.Cl += 2*n; }
  if (id==='Na2CO3') s.CO3 += n;
  if (id==='FeCl3') { s.Fe3 += n; s.Cl += 3*n; }
  if (id==='NaCl') s.Cl += n;
  if (id==='CH3COOH') s.H += n; // кислотаи суст — барои соддагӣ ҳамчун манбаи H⁺
  if (REAG[id].org && id!=='CH3COOH') s.o[id] = (s.o[id]||0) + n;
  liquid.visible = LAB.V > 0;
  updateLiquidMesh();
}
function updateLiquidMesh() {
  // моеъ шакли зарфро мегирад: Lathe аз профили дохилӣ то сатҳ (танҳо вақте ки сатҳ иваз шуд, аз нав сохта мешавад)
  const v = VESSELS[BK.id], hcm = Math.max(levelForVol(LAB.V, v), 0.005);
  if (Math.abs(hcm - liquidLvl) > 0.01) {
    liquidLvl = hcm; const k = 0.985, pts = [new THREE.Vector2(0, 0)];
    for (const [y, r] of v.prof) { if (y >= hcm) break; pts.push(new THREE.Vector2(C(r*k), C(y))); }
    pts.push(new THREE.Vector2(C(v.rAt(hcm)*k), C(hcm)), new THREE.Vector2(0, C(hcm)));
    liquid.geometry.dispose(); liquid.geometry = new THREE.LatheGeometry(pts, 48);
  }
  liquid.scale.set(1, 1, 1); liquid.position.y = BK.bottom;
  updateHud();
}
function metalName(id) { return `${L.sub[id]} (${id})`; }

function evaluate(newId) {
  // ҳар бор пас аз илова — таҳлили ҷуфт
  const subs = LAB.subs;
  const r = REAG[newId];
  if (r.kind==='indicator') { indicatorEntry(); return; }
  if (subs.length < 2) {
    if (r.kind==='metal') { if (!LAB.V) toast(L.waitLiquid); }
    else addEntry({ title:`${L.sub[newId]} (${FML[newId]})`, tag:L.tagInfo, tagCls:'', rows:[[L.rxSee, newId==='CuSO4'?'Маҳлули кабуди равшан — ранги ионҳои Cu²⁺.':newId==='FeCl3'?'Маҳлули зарди қаҳваранг — ранги ионҳои Fe³⁺.':(REAG[newId].desc || 'Моеъи беранг ва шаффоф.')],[L.thTaken, `${fmt(LAB.V,0)} ${L.ml}`]],
      safe: newId==='HCl' ? L.rx.Mg_HCl.safe.split('.')[0]+'.' : (newId==='CuSO4' ? L.rx.Zn_CuSO4.safe : '') });
    if (r.kind==='metal' && LAB.V) {} // ҳолат имконнопазир
    return;
  }
  const [a, b] = subs, ra = REAG[a], rb = REAG[b];
  // металл + металл
  if (ra.kind==='metal' && rb.kind==='metal') {
    addEntry({ title:`${metalName(a)} + ${metalName(b)}`, tag:L.tagNone, tagCls:'none', eq:`${a} + ${b} → ✗`, rows:[[L.rxWhy, L.noRxSame]] });
    return;
  }
  // маҳлул + маҳлул
  if (ra.kind==='liquid' && rb.kind==='liquid') {
    const pair = [a,b].sort().join('|');
    if (LL[pair]) { llEntry(LL[pair]); return; }
    if (a!=='H2O' && b!=='H2O' && pair!=='CuSO4|HCl') {
      addEntry({ title:`${L.sub[a]} + ${L.sub[b]}`, tag:L.tagNone, tagCls:'none', eq:`${FML[a]} + ${FML[b]} → ✗`,
        rows: LL_SKIP.has(pair) ? [[L.rxWhy, 'Ин ҷуфт воқеан реаксия мекунад (тахшин ва газ), вале дар ин лаборатория ҳоло нишон дода намешавад.']]
          : (REAG[a].org || REAG[b].org) ? [[L.rxWhy, 'Дар шароити оддии лаборатория байни ин моддаҳо реаксияи намоён намеравад (ё барои он катализатор, гармии баланд ё моддаи сеюм лозим аст).'], [L.rxSee, 'Тағйироти намоён нест.']]
          : [[L.rxWhy, 'Мубодилаи ионӣ танҳо вақте меравад, ки тахшин (↓), газ (↑) ё об ҳосил шавад. Дар ин ҷо ҳамаи маҳсулҳо ҳалшаванда мебошанд — ионҳо дар маҳлул мемонанд.'],
                 [L.rxSee, 'Тағйироти намоён нест.']] });
      return;
    }
    if (pair==='CuSO4|HCl') {
      addEntry({ title:`${L.sub.HCl} + ${L.sub.CuSO4}`, tag:L.tagNone, tagCls:'none', eq:'HCl + CuSO₄ → ✗', rows:[[L.rxWhy, L.rx.none_HCl_CuSO4],[L.rxSee, 'Ранги кабуд аз омехташавӣ каме суст шуд.']], safe:L.rx.Zn_CuSO4.safe });
    } else {
      const other = a==='H2O' ? b : a, v1 = LAB.vol[other], c1 = REAG[other].c, c2 = c1*v1/LAB.V;
      addEntry({ title:L.dil, tag:L.tagInfo, tagCls:'', eq:`c₂ = c₁·V₁ / V₂ = ${fmt(c1,2)}·${fmt(v1,0)} / ${fmt(LAB.V,0)} = ${fmt(c2,3)} моль/л`,
        rows:[[L.rxWhy, L.dilWhy(FML[other], fmt(c1,2), fmt(c2,3))],[L.rxSee, other==='CuSO4'?'Ранги кабуд равшантар (сусттар) шуд.':'Тағйироти намоён нест.']] });
    }
    return;
  }
  const metal = ra.kind==='metal' ? a : b, liq = ra.kind==='metal' ? b : a;
  startReaction(metal, liq);
}

function startReaction(metal, liq) {
  const key = `${metal}|${liq}`;
  let def = REACT[key];
  // K, Na, Ca дар маҳлулҳои дигар (ба ғайр аз кислотаҳо ва CuSO₄) — бо оби маҳлул реаксия мекунанд
  if (!def && ['K','Na','Ca'].includes(metal) && !['HCl','H2SO4','CuSO4'].includes(liq)) def = REACT[`${metal}|H2O`];
  // реаксия намеравад
  if (!def && !(liq==='CuSO4' && STAGE2[metal])) {
    let why = L.rx.none_cold;
    if (key==='Cu|HCl') why = L.rx.none_Cu_HCl;
    else if (key==='Cu|CuSO4') why = L.rx.none_Cu_CuSO4;
    else if (key==='Cu|H2SO4') why = 'Мис дар қатори фаъолнокӣ пас аз гидроген аст — онро аз кислотаи обшуда иваз карда наметавонад.';
    else if (liq==='AgNO3' && metal!=='Ag') why = 'Ин металл аз нуқра фаъолтар аст ва онро аз маҳлул иваз мекунад (дар металл қабати нуқра пайдо мешавад), вале дар ин лаборатория ин реаксия ҳоло нишон дода намешавад.';
    else if (liq==='NaOH' || liq==='NaCl' || liq==='BaCl2' || liq==='Na2CO3') why = 'Металл аз натрий ё барий сусттар аст ва онҳоро иваз карда наметавонад; бо оби сард ҳам реаксия намекунад.';
    addEntry({ title:`${metalName(metal)} + ${L.sub[liq]}`, tag:L.tagNone, tagCls:'none', eq:`${metal} + ${FML[liq]} → ✗`, rows:[[L.rxWhy, why],[L.rxSee,'Пуфак, ранг ва тахшон нест — металл бетағйир мемонад.']],
      safe: liq==='HCl' ? L.rx.Zn_HCl.safe : (liq==='CuSO4' ? L.rx.Zn_CuSO4.safe : '') });
    return;
  }
  const two = !def;           // K/Na/Ca + CuSO₄
  const d1 = two ? REACT[`${metal}|H2O`] : def;
  const inputs = { [metal]:inputOf(metal), H2O:inputOf('H2O'), HCl:inputOf('HCl'), CuSO4:inputOf('CuSO4'), H2SO4:inputOf('H2SO4') };
  if (!inputs[liq]) inputs[liq] = inputOf(liq);
  const st = stoich(d1.R, d1.P, inputs);
  const mSol = Math.max(LAB.V, 1);
  const Q = -d1.dH * st.xi;             // кҶ
  const dT = Q*1000 / (mSol*4.18);
  const h2 = st.prods.find(p=>p.f==='H2');
  const VH2 = h2 ? h2.n*VM*1000 : 0;
  let body = '';
  if (two) {
    const s2 = STAGE2[metal]; const base = st.prods[0];
    const inp2 = { [base.f]:{ n:base.n, taken:`${fmtN(base.n)} ${L.mol} (аз марҳилаи 1)` }, CuSO4:inputOf('CuSO4') };
    const st2 = stoich(s2.R, s2.P, inp2);
    body += `<h4>${L.rxStage1}: ${d1.eq}</h4>${stoichTable(st)}<p><b>${L.limiting}:</b> ${FML[st.limF]} — ${L.sub[st.limF]}</p>`;
    body += `<h4>${L.rxStage2}: ${s2.eq}</h4>${stoichTable(st2)}<p><b>${L.limiting}:</b> ${FML[st2.limF]} — ${L.sub[st2.limF]}</p>`;
  } else {
    body += stoichTable(st) + `<p><b>${L.limiting}:</b> ${FML[st.limF]} — ${L.sub[st.limF]}. ${st.rows.filter(r=>!r.lim).map(r=>`${FML[r.f]} — ${L.excess}`).join(', ')}.</p>`;
    const mr = st.rows.find(r=>r.f===metal);
    if (mr && mr.left > 1e-6) body += `<p>${L.leftMetal(L.sub[metal], fmt(mr.left*MM[metal],2))}${def.note?' '+L[def.note]:''}</p>`;
  }
  body += `<dl>${VH2?`<dt>${L.rxH2}</dt><dd>V(H₂) = n·24 = ${fmtN(h2.n)}·24 = <b>${fmt(VH2/1000,3)} ${L.l}</b> (${fmt(VH2,0)} ${L.ml})</dd>`:''}
    <dt>${L.rxHeat}</dt><dd>Q = −ΔH·ξ = ${fmt(-d1.dH,0)}·${fmtN(st.xi)} = ${fmt(Q,2)} кҶ; ΔT = Q / (m·c) = ${fmt(Q*1000,0)} / (${fmt(mSol,0)}·4,18) ≈ <b>+${fmt(dT,1)} °C</b></dd>
    <dt>${L.rxRule}</dt><dd>${L.ruleText} ξ = min(${st.rows.map(r=>`${fmtN(r.n)}/${r.nu}`).join('; ')}) = ${fmtN(st.xi)} ${L.mol}</dd></dl>
    <p class="theo">${L.theo}${d1.t==='Mg_H2O'||d1.t==='Zn_HCl'?' '+L.heatRule:''}</p>`;
  const tx = L.rx[two ? 'M_CuSO4' : d1.t];
  addEntry({ title:`${metalName(metal)} + ${L.sub[liq]}`, tag:L.tagRx, tagCls:'rx', eq: two ? `${d1.eq};  ${STAGE2[metal].eq}` : d1.eq,
    rows:[[L.rxType, tx.type],[L.rxDH, `${String(d1.dH).replace('-','−')} кҶ (барои муодила)`],[L.rxSee, tx.see],[L.rxWhy, tx.why],[L.rxLife, tx.life]], body, safe:tx.safe });

  const mObj = LAB.metal;
  const nuM = d1.R[0][1];
  LAB.rx = { def:d1, two, metal, liq, xiMax:st.xi, p:0, dT, VH2, nuM, mObj, popped:false, pptAcc:0, pptUnit: Math.max(1e-6, st.xi*2/300) };
  hudH2.hidden = !VH2 && !(LAB.h2 > 0);
}
function llEntry(d) {
  if (!d.R) { // реаксияи сифатӣ (органика) — бе ҷадвали стехиометрӣ
    addEntry({ title: d.eq.split('→')[0].trim(), tag:L.tagRx, tagCls:'rx', eq:d.eq, rows:[[L.rxType, d.type],[L.rxSee, d.see],[L.rxWhy, d.why]] });
    return;
  }
  const inputs = {}; for (const [f] of d.R) inputs[f] = inputOf(f);
  const st = stoich(d.R, d.P, inputs);
  const mSol = Math.max(LAB.V, 1);
  let extra = '';
  if (d.kind==='heat') { const Q = 57.3*st.xi*(d.R[1][1]); extra = `<dl><dt>${L.rxHeat}</dt><dd>Q ≈ 57,3 кҶ/мол · ${fmtN(st.xi*d.R[1][1])} мол = ${fmt(Q,2)} кҶ; ΔT ≈ <b>+${fmt(Q*1000/(mSol*4.18),1)} °C</b></dd></dl>`; }
  if (d.kind==='gas') { const co2 = st.prods.find(p=>p.f==='CO2'); extra = `<dl><dt>V(CO₂)</dt><dd>V = n·24 = ${fmtN(co2.n)}·24 = <b>${fmt(co2.n*VM,3)} ${L.l}</b></dd></dl>`; }
  addEntry({ title:`${L.sub[d.R[0][0]]} + ${L.sub[d.R[1][0]]}`, tag:L.tagRx, tagCls:'rx', eq:d.eq,
    rows:[[L.rxType, d.type],[L.rxSee, d.see],[L.rxWhy, d.why]],
    body: stoichTable(st) + `<p><b>${L.limiting}:</b> ${FML[st.limF]} — ${L.sub[st.limF]}.</p>` + extra });
}
function indicatorEntry() {
  const pink = isBasic();
  addEntry({ title:L.indTitle, tag:L.tagInfo, tagCls:'', eq: pink ? 'OH⁻ + фенолфталеин → ранги малина' : 'фенолфталеин — беранг',
    rows:[[L.rxSee, pink ? 'Маҳлул малина шуд.' : 'Ранг тағйир наёфт.'],[L.rxWhy, pink ? L.indPink : L.indNone]], safe:'Фенолфталеин дар спирт аст — аз оташ дур нигоҳ доред.' });
}
function isBasic() { return LAB.sol.OH > 1e-6 || LAB.sol.Mg > 2e-6; }
function dangerEntry(metal) {
  addEntry({ title:`${metalName(metal)} + ${L.sub.HCl}`, tag:L.tagDanger, tagCls:'danger', eq:`2${metal} + 2HCl → 2${metal}Cl + H₂↑ 💥`,
    rows:[[L.rxWhy, L.dangerWhy(L.sub[metal])]], safe:L.dangerSafe });
}

/* ---------------- Ранги маҳлул ---------------- */
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function updateLiquidColor() {
  const s = LAB.sol, Vl = Math.max(LAB.V,1)/1000;
  _c1.setRGB(0.35, 0.5, 0.6); let op = 0.16, rough = 0.06;
  const cu = clamp(s.Cu/Vl/0.5, 0, 1);
  _c1.lerp(_c2.setRGB(0.03, 0.38, 1.0), Math.pow(cu, 0.6)); op += 0.5*Math.pow(cu,0.6);
  const fe = clamp(s.Fe/Vl/0.25, 0, 1) * (LAB.rx?.def.vis.green ?? 1);
  if (fe > 0.001) { _c1.lerp(_c2.setRGB(0.55, 0.82, 0.5), fe*0.7); op += 0.15*fe; }
  const caEx = Math.max(0, s.CaOH2 - 0.023*Vl);
  const turb = clamp(caEx/Vl/0.04, 0, 1);
  if (turb > 0) { _c1.lerp(_c2.setRGB(0.95,0.95,0.92), turb*0.85); op += 0.5*turb; rough = 0.3*turb; }
  // органика: рангҳои моддаҳо ва комплексҳо
  const o = s.o || {}, cx = s.cx || {};
  const tint = (amt, unit, r, g, b, k=0.85, dop=0.4) => { const v = clamp(amt/Vl/unit, 0, 1); if (v > 0.001) { _c1.lerp(_c2.setRGB(r,g,b), Math.pow(v,0.5)*k); op += dop*Math.pow(v,0.5); } };
  tint(o.OIL||0, 0.1, 0.85, 0.7, 0.2, 0.5, 0.2);
  tint(o.PROT||0, 0.1, 0.92, 0.9, 0.82, 0.4, 0.25);
  tint(o.STARCH||0, 0.05, 0.9, 0.9, 0.88, 0.45, 0.3);
  tint(o.CUOH2||0, 0.2, 0.25, 0.55, 0.95, 0.85, 0.5);
  tint(o.BR2||0, 0.02, 0.85, 0.42, 0.05);
  tint(o.I2||0, 0.01, 0.62, 0.32, 0.08);
  tint(o.KMNO4||0, 0.004, 0.4, 0.02, 0.5, 0.95, 0.5);
  tint(cx.mno2||0, 0.004, 0.42, 0.26, 0.1, 0.7, 0.4);
  tint(cx.cuGly||0, 0.05, 0.02, 0.15, 0.8, 0.95, 0.5);
  tint(cx.cuGlu||0, 0.05, 0.02, 0.15, 0.8, 0.95, 0.5);
  tint(cx.biuret||0, 0.03, 0.42, 0.12, 0.62, 0.95, 0.5);
  tint(cx.phenFe||0, 0.02, 0.38, 0.06, 0.52, 0.95, 0.5);
  tint(cx.cu2o||0, 0.05, 0.7, 0.18, 0.06, 0.95, 0.55);
  { const heatOff = clamp((LAB.T - 65)/20, 0, 1); tint((cx.iod||0)*(1-heatOff), 0.002, 0.03, 0.04, 0.25, 0.97, 0.55); } // крахмал + йод: дар гармӣ ранг гум мешавад
  const fe3 = clamp(s.Fe3/Vl/0.5, 0, 1);
  if (fe3 > 0.001) { _c1.lerp(_c2.setRGB(0.78, 0.4, 0.06), Math.pow(fe3,0.5)*0.85); op += 0.45*Math.pow(fe3,0.5); }
  const cloud = clamp(s.cloud, 0, 1);
  if (cloud > 0) { _c1.lerp(_c2.setHex(s.cloudCol || 0x6badf2), cloud*0.75); op += 0.4*cloud; }
  if (LAB.ind && !LAB.frozen) {
    let pink = 0;
    if (s.OH > 1e-6) pink = clamp(s.OH/Vl/0.001, 0.35, 1);
    else if (s.Mg > 2e-6) pink = clamp(s.Mg/Vl/0.004, 0.15, 0.85);
    if (pink > 0) { _c1.lerp(_c2.setRGB(0.8, 0.0, 0.32), pink*0.95); op += 0.5*pink; }
  }
  if (LAB.frozen) { _c1.lerp(_c2.setRGB(0.92,0.96,1.0), 0.6); op = 0.88; rough = 0.55; }
  liquidMat.color.lerp(_c1, 0.08); liquidMat.opacity = lerp(liquidMat.opacity, clamp(op,0.2,0.94), 0.08); liquidMat.roughness = rough;
  // ҳароратсанҷ: сутуни сурх
  const f = (LAB.T + 20)/130*0.9 + 0.05, top = C(1.6) + C(16)*f, len = Math.max(C(0.1), top - C(0.4));
  thermoCol.scale.y = len; thermoCol.position.y = C(0.4) + len/2;
}

/* ---------------- Металл дар стакан ---------------- */
function placeMetalInBeaker(id, fromPos) {
  const r = REAG[id];
  const mat = metalMaterial(id);
  const ms = new THREE.Mesh(metalGeometry(id), mat); sh(ms);
  const sc = Math.cbrt(AMOUNT[id]/r.def); ms.scale.setScalar(sc);
  beaker.add(ms);
  const obj = { id, m0:AMOUNT[id], m:AMOUNT[id], mesh:ms, mat, sc0:sc, x:rnd(-0.25,0.25)*Math.min(BK.r, BK.rTop), z:rnd(-0.2,0.3)*Math.min(BK.r, BK.rTop), y:BK.h*0.9, vy:0, vx:0, vz:0, ball:false, coat:0, inLiquid:false };
  if (fromPos) { obj.y = fromPos.y; }
  ms.position.set(obj.x, obj.y, obj.z); ms.rotation.y = rnd(0,6.28);
  if (!LAB.metal) LAB.metal = obj; else LAB.metal2 = obj;
  return obj;
}
/** Ҳамон металлро боз ба стакан: порчаи нав ба порчаи пешина ҳамроҳ мешавад (масса зиёд) */
function addMetalToBeaker(id, fromPos) {
  const mo = [LAB.metal, LAB.metal2].find(o => o && o.id===id);
  if (!mo) return placeMetalInBeaker(id, fromPos);
  const add = AMOUNT[id], cur = Math.max(0, mo.sc ?? mo.sc0);
  mo.m = Math.max(0, mo.m) + add; mo.m0 = mo.m;
  mo.sc0 = Math.cbrt(cur**3 + add/REAG[id].def);
  if (LAB.V > 0) spawnSplash(8, mo.x, surfaceY(), mo.z);
  return mo;
}
const metalIn = id => [LAB.metal, LAB.metal2].reduce((t, o) => t + (o && o.id===id ? Math.max(0, o.m) : 0), 0);
/** Модда бори дигар илова шуд: реаксияро бо миқдори нав аз нав ҳисоб мекунем — реаксия пурзӯртар мешавад */
function moreEntry(id) {
  const r = REAG[id];
  const metal = LAB.subs.find(x => REAG[x].kind==='metal');
  const liqs = LAB.subs.filter(x => REAG[x].kind==='liquid');
  const add = r.kind==='metal' ? `${fmt(AMOUNT[id],2)} ${L.g}` : `${AMOUNT[id]} ${L.ml}`;
  const tot = r.kind==='metal' ? `${fmt(metalIn(id),2)} ${L.g}` : `${fmt(LAB.vol[id]||0,0)} ${L.ml}`;
  toast('➕ ' + L.moreAdded(FML[id]||id, add, tot), 'ok');
  if (metal && liqs.length===1 && LAB.subs.length===2 && LAB.V > 0) {
    const mo = LAB.metal && LAB.metal.id===metal ? LAB.metal : null;
    if (mo && mo.m > 1e-4) {
      if (r.kind!=='metal') { mo.sc0 = mo.sc ?? mo.sc0; mo.m0 = mo.m; } // ҳисоби нав аз массаи боқимонда
      const prev = LAB.rx; LAB.rx = null;
      startReaction(metal, liqs[0]);
      if (LAB.rx && prev) LAB.rx.pptAcc = prev.pptAcc;
      return;
    }
  }
  addEntry({ title:`${L.sub[id]} (${FML[id]||id}) — боз илова шуд`, tag:L.tagInfo, tagCls:'',
    rows:[[L.thTaken, `+${add} → ${tot}`],
          [L.rxSee, liqs.length > 1 ? 'Миқдори модда зиёд шуд — реаксия бо қувваи бештар давом мекунад.' : `Ҳаҷми умумии маҳлул: ${fmt(LAB.V,0)} ${L.ml}`]] });
}
function disposeMetal(o) { if (!o) return; beaker.remove(o.mesh); o.mat.dispose(); if (o.ballGeo) o.ballGeo.dispose(); }

/* ---------------- Аз нав ---------------- */
function resetLab(keepTemp=false) {
  disposeMetal(LAB.metal); disposeMetal(LAB.metal2);
  Object.assign(LAB, { subs:[], ind:false, metal:null, metal2:null, V:0, vol:{}, sol:{ H:0, Cu:0, Fe:0, OH:0, Mg:0, CaOH2:0, CuOH2:0, cloud:0, Ag:0, Ba:0, CO3:0, Fe3:0, SO4:0, Cl:0, cloudCol:0x6badf2, o:{}, cx:{ iod:0, cuGly:0, cuGlu:0, cu2o:0, biuret:0, mirror:0, phenFe:0, mno2:0, oilBr:0 } }, rx:null, co2:0, h2:0, frozen:false, boiling:false });
  if (!keepTemp) { LAB.T = 22; LAB.target = 22; }
  clearParticles();
  liquid.visible = false; liquidMat.color.setRGB(0.35,0.5,0.6); liquidMat.opacity = 0.16;
  updateLiquidMesh(); hudH2.hidden = true; refreshAmounts(); updateHud();
  window.dispatchEvent(new Event('lab:reset'));
}
LAB.vol = {};
