// PISTONWAVE car models. One builder used by both the race and the car pictures.
// Every car starts from a shape for its type and era, then make and model details are layered on top.
// No badges or logos: shapes only.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export const NATION = { IT: 0xc4101f, GB: 0x0f6b3c, DE: 0xc3c9d3, FR: 0x1556d6, JP: 0xeef0f4, US: 0x1d2c86, SE: 0xe0a800, XX: 0x0c97a8 };
export const nationColour = c => NATION[c.country === 'UK' ? 'GB' : c.country] ?? NATION.XX;

// ---------- shape numbers ----------
// len/wid/h: length, width, roof height (m). r: wheel radius. g: ground clearance.
// nose/bon/deck/tail: body height at the nose, windscreen base, rear screen base and tail.
// cw/rf/re/rb: where (0 = front, 1 = back) the windscreen starts, roof starts, roof ends, rear screen ends.
// fa/ra: axle positions. nw/tw: width at nose and tail compared with the widest point.
const P = (o) => o;
const BASE = {
  hatch:    P({ len: 4.0, wid: 1.78, h: 1.46, r: .32, g: .2, nose: .62, bon: .93, deck: .98, tail: .86, cw: .26, rf: .43, re: .86, rb: .97, fa: .18, ra: .83, nw: .78, tw: .9, roof: .78 }),
  saloon:   P({ len: 4.7, wid: 1.84, h: 1.44, r: .33, g: .2, nose: .64, bon: .94, deck: 1.02, tail: .94, cw: .29, rf: .43, re: .66, rb: .8, fa: .19, ra: .79, nw: .78, tw: .86, roof: .74 }),
  coupe:    P({ len: 4.45, wid: 1.85, h: 1.3, r: .34, g: .17, nose: .56, bon: .88, deck: .94, tail: .86, cw: .34, rf: .5, re: .63, rb: .84, fa: .19, ra: .79, nw: .72, tw: .86, roof: .72 }),
  estate:   P({ len: 4.75, wid: 1.82, h: 1.47, r: .33, g: .2, nose: .64, bon: .94, deck: 1.02, tail: .92, cw: .28, rf: .42, re: .93, rb: .99, fa: .19, ra: .79, nw: .78, tw: .92, roof: .76 }),
  roadster: P({ len: 4.1, wid: 1.76, h: 1.17, r: .33, g: .16, nose: .52, bon: .82, deck: .9, tail: .76, cw: .4, rf: .52, re: .54, rb: .56, fa: .19, ra: .8, nw: .7, tw: .82, roof: 0 }),
  supercar: P({ len: 4.55, wid: 2.0, h: 1.16, r: .35, g: .12, nose: .42, bon: .76, deck: .98, tail: .86, cw: .26, rf: .44, re: .55, rb: .82, fa: .22, ra: .79, nw: .7, tw: .9, roof: .66 }),
  '4x4':    P({ len: 4.6, wid: 1.95, h: 1.75, r: .4, g: .36, nose: .94, bon: 1.14, deck: 1.2, tail: 1.1, cw: .29, rf: .4, re: .9, rb: .97, fa: .18, ra: .81, nw: .84, tw: .94, roof: .83 })
};
// how cars of each period tend to look
const ERA = {
  old:    { lights: 'round', tails: 'round1', grille: 'bar', chrome: true, rim: 'steel', crown: .06 },
  boxy:   { lights: 'rect', tails: 'rect', grille: 'slot', rim: 'five', crown: .012, square: true },
  smooth: { lights: 'drop', tails: 'rect', grille: 'mouth', rim: 'five', crown: .045 },
  modern: { lights: 'slim', tails: 'slim', grille: 'mouth', rim: 'multi', crown: .03 }
};
const eraOf = y => y < 1975 ? 'old' : y < 1993 ? 'boxy' : y < 2011 ? 'smooth' : 'modern';

const MAKE = {
  'BMW': { grille: 'kidney' }, 'Audi': { grille: 'frame' }, 'Mercedes-Benz': { grille: 'star' }, 'Bugatti': { grille: 'horseshoe' },
  'Alfa Romeo': { grille: 'shield' }, 'Lexus': { grille: 'spindle' }, 'Land Rover': { grille: 'slot' }, 'Rolls-Royce': { grille: 'temple', chrome: true },
  'Bentley': { grille: 'mesh', lights: 'twin', chrome: true }, 'Aston Martin': { grille: 'aston', tails: 'slim' }, 'Porsche': { grille: 'none' },
  'Tesla': { grille: 'none' }, 'Polestar': { grille: 'none' }, 'Rimac': { grille: 'none' }, 'Jaguar': { grille: 'mouth' }, 'Maserati': { grille: 'oval' },
  'Morgan': { grille: 'bar' }, 'Volvo': { tails: 'tall' }, 'Cadillac': { tails: 'tall', grille: 'mesh' }
};

// model details, matched against "make model". Later matches win.
const R = [
  // ---- Ferrari ----
  [/^Ferrari/, { tails: 'round2', grille: 'mouth' }],
  [/Ferrari 250 GTO/, { len: 4.3, wid: 1.68, nose: .5, bon: .78, cw: .48, rf: .6, re: .68, rb: .86, lights: 'pod', wing: 'duck', vent: 'trio', nw: .6, grille: 'oval', roof: .68 }],
  [/288 GTO|308 GTB|328|348/, { len: 4.25, lights: 'popup', side: 'intake', wing: 'lip', nose: .48, cw: .3, rf: .47, re: .6, rb: .72, h: 1.18, g: .13 }],
  [/Ferrari F40/, { lights: 'popup', wing: 'f40', vent: 'naca', side: 'intake', len: 4.4, nose: .36, bon: .72, deck: .9 }],
  [/Ferrari F50/, { lights: 'pod', wing: 'f50', vent: 'f50', side: 'intake', len: 4.48, nose: .42, bon: .76, deck: .9, tail: .8, rf: .42, re: .53, nw: .72 }],
  [/Testarossa/, { lights: 'popup', side: 'strakes', tails: 'bar', wid: 1.98, tw: 1, nose: .48, deck: .94, tail: .9, rb: .7 }],
  [/F355|360|F430|Challenge Stradale/, { side: 'intake', wing: 'lip', h: 1.21, lights: 'drop', cw: .28, rf: .45, re: .56, rb: .84, nose: .44, g: .12 }],
  [/458|488|F8|296|SF90|LaFerrari|Enzo|SP3/, { side: 'intake', lights: 'slim', nose: .38, wid: 1.98, h: 1.18, g: .11, cw: .27, rf: .44, re: .55 }],
  [/Enzo|LaFerrari|SP3/, { vent: 'twin', wing: 'duck' }],
  [/456|812|F12|Roma|Portofino/, { len: 4.6, cw: .42, rf: .56, re: .66, rb: .86, h: 1.27, lights: 'slim', g: .14, nose: .5 }],
  [/Monza/, { nose: .46, cw: .46, rf: .54, re: .55, rb: .57, roof: 0, screen: 'none', lights: 'slim', h: 1.0 }],
  // ---- Lamborghini and other wedges ----
  [/Countach/, { wedge: true, lights: 'popup', side: 'ducts', nose: .36, bon: .66, cw: .2, rf: .46, re: .56, rb: .7, h: 1.07, wid: 2.0, deck: .96, tail: .9, crown: .008, roof: .58, tails: 'rect' }],
  [/Countach 25th|LP400/, {}], [/Countach 25th/, { side: 'strakes', wing: 'gt' }],
  [/Miura/, { lights: 'pod', vent: 'slats', nose: .42, h: 1.06, cw: .3, rf: .47, re: .56, rb: .86, crown: .05, side: 'intake' }],
  [/Diablo|Murci|Aventador|Huracán|Gallardo|Sesto|Sián|Centenario|Revuelto/, { wedge: true, lights: 'slim', side: 'intake', nose: .34, bon: .68, cw: .2, rf: .43, re: .56, rb: .8, h: 1.13, wid: 2.05, crown: .012, roof: .6, quad: true }],
  [/Diablo/, { lights: 'popup' }],
  [/SVJ|Performante|Superleggera|STO|SV\b|Super Veloce|Sesto|Sián|Centenario|Revuelto/, { wing: 'gt' }],
  [/LM002/, { wedge: false, h: 1.85, nose: .9, bon: 1.14, deck: 1.16, tail: 1.1, g: .36, r: .43, cw: .33, rf: .42, re: .66, rb: .68, lights: 'quad', arches: true, pickup: true }],
  [/Urraco|Jalpa/, { wedge: true, lights: 'popup', nose: .42, cw: .3, rf: .48, re: .62, h: 1.15, crown: .01 }],
  [/Urus/, { lights: 'slim', h: 1.62, rf: .42, re: .68, rb: .93, g: .26, wid: 2.02, quad: true }],
  // ---- Porsche ----
  [/911|930 |959|964|993|996|997|991|992/, { p911: true, lights: 'pod', len: 4.4, wid: 1.82, h: 1.3, nose: .46, bon: .86, deck: .96, tail: .72, cw: .31, rf: .44, re: .57, rb: .93, fa: .2, ra: .77, nw: .76, tw: .94, crown: .06, tails: 'bar' }],
  [/930 Turbo/, { wing: 'whale', wid: 1.9 }], [/Carrera 2\.7 RS/, { wing: 'duck' }], [/959/, { wing: 'loop', wid: 1.9 }],
  [/GT2(?!0)|GT3(?![50])/, { wing: 'gt', vent: 'twin', g: .13 }], [/911 R |911 Speedster|Targa/, { wing: 'none' }],
  [/Speedster|Cabriolet/, { roof: 0, rf: .46, re: .47, rb: .49, h: 1.18 }],
  [/Cayman|718/, { p911: false, len: 4.4, lights: 'pod', cw: .28, rf: .43, re: .56, rb: .86, side: 'intake', nose: .46, deck: .98, tails: 'bar' }],
  [/GT4(?![0-9])/, { wing: 'gt' }],
  [/924|944|968|928/, { p911: false, lights: 'popup', cw: .34, rf: .5, re: .66, rb: .92, nose: .5, tails: 'rect', wing: 'lip' }],
  [/928/, { lights: 'pod', crown: .06 }],
  [/914/, { p911: false, lights: 'popup', cw: .34, rf: .46, re: .58, rb: .62, roof: .74, len: 4.0, deck: .84, tail: .76 }],
  [/Carrera GT|918/, { p911: false, len: 4.6, lights: 'pod', side: 'intake', vent: 'twin', nose: .38, wing: 'duck', h: 1.17, wid: 1.94 }],
  [/Cayenne/, { p911: false, lights: 'pod', nose: .84 }], [/Taycan/, { p911: false, lights: 'slim', tails: 'bar', nose: .46, rb: .9, re: .62 }],
  // ---- BMW ----
  [/BMW/, { kink: true }],
  [/2002/, { len: 4.2, wid: 1.6, lights: 'round', tails: 'round1', h: 1.41, wing: 'lip', arches: true }],
  [/BMW M1 /, { wedge: true, lights: 'popup', nose: .42, h: 1.14, cw: .27, rf: .45, re: .58, rb: .85, vent: 'slats' }],
  [/3\.0 CSL/, { lights: 'twin', wing: 'gt', len: 4.6, h: 1.37, arches: true }],
  [/M3 E30/, { lights: 'twin', wing: 'big', arches: true, len: 4.35, wid: 1.68, h: 1.37 }],
  [/E36|M635|840|850|E34/, { lights: 'twin' }], [/850|840|M1 /, { lights: 'popup' }],
  [/E46|E39|E60|E82/, { lights: 'twin' }], [/CSL|M4 CSL|GTR Homologation/, { wing: 'duck' }],
  [/Z3|Z8|Z4/, { cw: .46, rf: .57, re: .58, rb: .6, len: 4.2, side: 'gill' }],
  [/G80|G81|M4 Comp|M4 CSL/, { grille: 'kidneyTall', quad: true }], [/XM|iX|i4/, { grille: 'kidneyTall' }],
  [/Active Tourer/, { h: 1.57, cw: .25, rf: .42 }],
  // ---- Mercedes ----
  [/300SL/, { len: 4.5, wid: 1.79, lights: 'round', tails: 'round1', cw: .45, rf: .56, re: .66, rb: .82, vent: 'power', side: 'gill', crown: .07, h: 1.3, chrome: true }],
  [/SLS|AMG GT/, { cw: .46, rf: .58, re: .68, rb: .88, lights: 'slim', quad: true, h: 1.28, nose: .52, vent: 'twin' }],
  [/CLK GTR/, { len: 4.85, wid: 1.98, wing: 'gt', side: 'intake', lights: 'drop', nose: .38, h: 1.16, vent: 'twin' }],
  [/Evo II/, { wing: 'big', arches: true }], [/G55/, { gwagon: true }], [/Sprinter/, { van: true }],
  [/SL 500|SL 55|SLK|350SL/, { cw: .42, rf: .53, re: .54, rb: .56 }],
  // ---- Audi ----
  [/Quattro 10V|Sport Quattro|80 Quattro|S2 Coupe/, { lights: 'rect', arches: true, tails: 'bar', crown: .008, square: true }],
  [/Sport Quattro/, { len: 4.16, vent: 'slats', wing: 'lip', rb: .8, re: .66 }],
  [/R8/, { p911: false, lights: 'slim', side: 'blade', nose: .42, h: 1.25, cw: .28, rf: .45, re: .56, rb: .86, quad: true }],
  [/TT/, { len: 4.2, crown: .07, rf: .46, re: .58, rb: .92, h: 1.35 }],
  [/RS Q8|Q3/, { rb: .92, re: .76 }],
  // ---- VW and classics ----
  [/Beetle 1300/, { len: 4.08, wid: 1.55, h: 1.5, beetle: true, nose: .55, bon: .92, deck: .92, tail: .5, cw: .28, rf: .4, re: .6, rb: .93, lights: 'pod', tails: 'round1', grille: 'none', crown: .11, nw: .55, tw: .7, roof: .72 }],
  [/Beetle 1\.8T/, { beetle: true, h: 1.5, nose: .5, tail: .55, cw: .27, rf: .42, re: .6, rb: .94, lights: 'pod', grille: 'none', crown: .1, nw: .6 }],
  [/Golf GTI Mk1|Golf Mk1/, { len: 3.8, wid: 1.62, h: 1.4, lights: 'round', grille: 'slot', crown: .008 }],
  [/Golf GTI Mk2|Golf Mk2/, { len: 3.99, wid: 1.68, lights: 'twin' }],
  [/Up!|Lupo|Polo|Matiz|Charade|Alto|Seicento|107|C1 |Aygo|Picanto|i10|Twingo|Arosa/, { len: 3.55, wid: 1.62, h: 1.49, cw: .22, rf: .4, fa: .16, ra: .85 }],
  // ---- Mini, Fiat, tiny things ----
  [/Mini (Cooper Mk1|Cooper S Mk1|1275GT)/, { len: 3.05, wid: 1.41, h: 1.35, r: .26, g: .16, nose: .62, bon: .84, deck: .88, tail: .8, cw: .26, rf: .36, re: .84, rb: .94, fa: .14, ra: .86, lights: 'round', tails: 'round1', grille: 'oval', arches: true, contrast: true, crown: .04, roof: .86 }],
  [/Mini (Cooper S R|Cooper S F|GP|Cooper D)/, { len: 3.85, h: 1.42, lights: 'pod', grille: 'oval', contrast: true, cw: .28, rf: .4, re: .9, rb: .96, fa: .16, ra: .84, roof: .86 }],
  [/JCW|GP F56|Cooper S R53/, { vent: 'scoop' }],
  [/2CV/, { beetle: true, len: 3.8, wid: 1.48, h: 1.6, r: .31, g: .28, nose: .7, bon: .95, deck: .98, tail: .6, cw: .3, rf: .4, re: .68, rb: .92, lights: 'stalk', grille: 'slot', crown: .12, nw: .42, tw: .6, roof: .74 }],
  [/Fiat X1\/9/, { wedge: true, lights: 'popup', len: 3.9, roof: 0, rf: .52, re: .6, rb: .62 }],
  [/Smart/, { len: 3.45, side: 'blade' }],
  // ---- Britain ----
  [/E-Type/, { len: 4.45, wid: 1.66, cw: .52, rf: .63, re: .72, rb: .92, nose: .44, bon: .84, nw: .5, tw: .62, lights: 'pod', grille: 'oval', crown: .08, h: 1.22, vent: 'power' }],
  [/E-Type.*(61 roa|3\.8|V12)/, { rf: .63, re: .64 }],
  [/XJ220/, { len: 4.9, wid: 2.0, lights: 'popup', side: 'intake', wing: 'duck', h: 1.15, nose: .38 }],
  [/XJR-15/, { wing: 'gt', side: 'intake', nose: .36, h: 1.1 }],
  [/XJ6|XJ8|XJR |XJR 4|S-Type/, { lights: 'twin', crown: .06, h: 1.36, grille: 'mesh', nose: .56 }],
  [/XJ-S/, { len: 4.8, cw: .42, rf: .55, re: .67, rb: .85 }],
  [/XKR|F-Type|DB9|DB11|DB12|DBS|Vantage|Vanquish|Rapide|One-77/, { cw: .42, rf: .56, re: .66, rb: .9, side: 'gill', h: 1.27, nose: .5 }],
  [/DB4|DB5|DB6/, { len: 4.5, wid: 1.68, lights: 'pod', tails: 'round1', vent: 'scoop', cw: .42, rf: .54, re: .66, rb: .84, crown: .07, chrome: true, h: 1.34 }],
  [/V8 Vantage 77|Vantage \(AM V8\)|V8 Vantage \(AM/, { vent: 'power', lights: 'round', cw: .4 }],
  [/Valkyrie|Vulcan/, { side: 'intake', wing: 'gt', nose: .34, h: 1.1, lights: 'slim', fins: true }],
  [/Range Rover|Discovery|Freelander/, { h: 1.82, cw: .3, rf: .38, re: .95, rb: .985, nose: .92, bon: 1.14, deck: 1.16, lights: 'rect', square: true, crown: .008, contrast: true }],
  [/Defender|Series I/, { len: 4.0, wid: 1.79, h: 1.98, g: .42, nose: .98, bon: 1.14, deck: 1.16, tail: 1.14, cw: .3, rf: .33, re: .985, rb: .995, lights: 'round', arches: true, spare: true, square: true, crown: .004, roof: .93, nw: .92, tw: .98, grille: 'slot', contrast: true }],
  [/Series I /, { len: 3.4, wid: 1.55, roof: 0, rf: .35, re: .36, rb: .37, h: 1.7, screen: 'flat' }],
  [/Esprit/, { wedge: true, lights: 'popup', side: 'ducts', nose: .4, h: 1.11, cw: .24, rf: .46, re: .58, rb: .8, crown: .008 }],
  [/Elise|Exige|Evora|Emira|2-Eleven|Evija|VX220/, { len: 3.85, wid: 1.74, lights: 'drop', side: 'intake', nose: .44, cw: .27, rf: .43, re: .56, rb: .82, h: 1.13, tails: 'round2', wing: 'lip' }],
  [/Exige/, { wing: 'gt', vent: 'twin' }], [/2-Eleven/, { roof: 0, rf: .43, re: .44, rb: .46, screen: 'none' }], [/Evora|Emira|Evija/, { len: 4.4, wid: 1.9 }],
  [/TVR/, { len: 4.0, wid: 1.73, cw: .44, rf: .56, re: .64, rb: .84, lights: 'drop', vent: 'slats', side: 'gill', nose: .42, tails: 'round2', h: 1.2 }],
  [/TVR 350i|TVR V8S/, { wedge: true, lights: 'popup' }],
  [/McLaren/, { lights: 'drop', side: 'intake', nose: .38, h: 1.18, cw: .24, rf: .42, re: .53, rb: .84, roof: .62, quad: true }],
  [/McLaren (P1|Senna|Elva|600LT|765LT)/, { wing: 'gt' }], [/McLaren F1/, { lights: 'pod', len: 4.3, wid: 1.82, vent: 'twin', tails: 'round2' }],
  [/McLaren (SLR|GT)/, { cw: .42, rf: .55, re: .64, rb: .86 }],
  // ---- America ----
  [/Mustang Boss|Mach 1|Camaro Z\/28 69|Charger|Challenger|Barracuda|Cuda|Chevelle|GTO Judge|Firebird 400|Nova|AMX|Super Duty/, { muscle: true, len: 4.85, wid: 1.93, nose: .76, bon: .92, deck: .98, tail: .9, cw: .42, rf: .54, re: .66, rb: .84, h: 1.32, lights: 'quad', tails: 'bar', grille: 'full', vent: 'scoop', crown: .02, square: true, nw: .9 }],
  [/Challenger/, { lights: 'twin', tails: 'bar' }], [/Charger SRT/, { len: 5.0, cw: .34, rf: .46, re: .66, rb: .8, h: 1.45 }],
  [/Shelby|GT500|GT350/, { cw: .44, rf: .57, re: .66, rb: .9, vent: 'power', stripes: true, wing: 'lip', quad: true, tails: 'tri' }],
  [/Mustang/, { tails: 'tri' }],
  [/Corvette/, { len: 4.5, wid: 1.93, lights: 'popup', tails: 'round2', cw: .46, rf: .58, re: .68, rb: .9, h: 1.24, nose: .46, side: 'gill', quad: true }],
  [/Corvette C2/, { lights: 'popup', crown: .08, chrome: true, rb: .94 }],
  [/Corvette C(6|7)/, { lights: 'drop' }], [/C8/, { cw: .25, rf: .43, re: .55, rb: .84, side: 'intake', lights: 'slim', nose: .4 }],
  [/Z06|ZR1/, { wing: 'duck' }],
  [/Viper/, { len: 4.5, wid: 1.95, cw: .52, rf: .64, re: .72, rb: .9, lights: 'drop', vent: 'slats', side: 'gill', nose: .44, h: 1.2, stripes: true, grille: 'mouth' }],
  [/Viper.*ACR/, { wing: 'gt' }],
  [/Ford GT40|Ford GT /, { len: 4.3, wid: 1.95, h: 1.03, lights: 'pod', side: 'intake', vent: 'twin', nose: .34, cw: .28, rf: .45, re: .55, rb: .84, stripes: true, tails: 'round1' }],
  [/GT \(Mk2\)|Ford GT 05/, { h: 1.13 }],
  [/El Camino/, { pickup: true, len: 5.2, re: .6, rb: .62, muscle: false }],
  [/Pacer/, { len: 4.35, wid: 1.96, h: 1.34, cw: .3, rf: .42, re: .85, rb: .97, lights: 'round', crown: .09 }],
  [/Eldorado/, { len: 5.7, wid: 2.02, lights: 'quad', tails: 'tall' }],
  [/Hennessey|SSC|Koenigsegg|Rimac|Bugatti|Pagani/, { len: 4.6, wid: 2.03, h: 1.16, nose: .38, lights: 'slim', side: 'intake', cw: .25, rf: .43, re: .54, rb: .84, tails: 'slim', quad: true, roof: .6 }],
  [/Koenigsegg/, { wing: 'gt', screen: 'wrap' }], [/Gemera/, { len: 4.97, re: .62 }],
  [/Pagani/, { lights: 'quad', vent: 'twin', wing: 'loop', centrePipes: true }],
  [/Bugatti (Veyron|Chiron|Divo|Bolide|Tourbillon)/, { side: 'cline', tails: 'bar' }], [/Bolide|Divo|Jesko/, { wing: 'gt', fins: true }], [/EB110/, { wedge: true, lights: 'drop', side: 'ducts' }],
  [/Pantera/, { wedge: true, lights: 'popup', side: 'ducts', nose: .42, h: 1.1 }],
  // ---- Japan ----
  [/2000GT/, { len: 4.18, wid: 1.6, h: 1.16, lights: 'pod', cw: .48, rf: .6, re: .68, rb: .9, nose: .44, crown: .08 }],
  [/240Z|260Z|280Z|Fairlady|510 |1200 Coupe/, { len: 4.15, wid: 1.63, lights: 'round', cw: .45, rf: .57, re: .65, rb: .93, nose: .52, crown: .05, wing: 'duck' }],
  [/GT-R|Skyline/, { tails: 'round2', wing: 'big', len: 4.6, lights: 'slim', vent: 'twin', arches: true }],
  [/Skyline 2000GT-R/, { len: 4.33, wid: 1.66, lights: 'twin', wing: 'lip', h: 1.37 }],
  [/R35|GT-R NISMO|GT-R Nismo/, { quad: true, side: 'gill', h: 1.37 }],
  [/Supra Mk4/, { wing: 'loop', lights: 'drop', tails: 'round2', crown: .06 }], [/A90/, { cw: .42, rf: .54, re: .62, rb: .86, wing: 'duck', lights: 'slim', vent: 'none' }],
  [/AE86|Trueno|Levin/, { len: 4.2, wid: 1.63, lights: 'popup', tails: 'rect', re: .7, rb: .92, contrast: true }],
  [/MR2|Cappuccino|S660|Beat/, { len: 4.0, lights: 'popup', side: 'intake', cw: .3, rf: .47, re: .6, rb: .72, wing: 'lip' }],
  [/Cappuccino|S660|Beat/, { len: 3.3, wid: 1.4, lights: 'drop', roof: 0, rf: .47, re: .5, rb: .53, r: .28 }],
  [/NSX/, { len: 4.45, wid: 1.82, lights: 'popup', tails: 'bar', wing: 'loop', side: 'intake', cw: .28, rf: .45, re: .57, rb: .72, h: 1.17 }], [/NSX NC1/, { lights: 'slim', wing: 'duck' }],
  [/Type R/, { wing: 'big', vent: 'none' }], [/FK8|FL5/, { wing: 'gt', vent: 'scoop', quad: true }],
  [/MX-5|Eunos Roadster/, { len: 3.95, wid: 1.69, lights: 'drop', tails: 'rect', cw: .4, rf: .52, re: .53, rb: .55, crown: .06 }], [/MX-5 (NA)|Eunos/, { lights: 'popup' }], [/MX-5 (ND)/, { lights: 'slim' }],
  [/RX-7/, { len: 4.3, lights: 'popup', tails: 'bar', cw: .38, rf: .52, re: .62, rb: .92, wing: 'duck', crown: .06 }],
  [/Impreza|WRX STI/, { wing: 'big', vent: 'scoop', lights: 'drop' }], [/22B/, { arches: true, wid: 1.77 }],
  [/Lancer Evo/, { wing: 'big', vent: 'twin', arches: true, grille: 'mouth' }],
  [/Celica GT-Four|GTI-R|Delta|Starion|Cosworth/, { wing: 'big', vent: 'power', arches: true }],
  [/3000GT|GTO Twin|Soarer|SVX|Alcyone/, { wing: 'loop', cw: .34, rf: .5, re: .62, rb: .88 }],
  [/Jimny|SJ410|Niva/, { len: 3.6, wid: 1.65, h: 1.72, g: .36, cw: .28, rf: .34, re: .97, rb: .99, lights: 'round', arches: true, spare: true, square: true, nose: .92, bon: 1.06, deck: 1.08, roof: .9 }], [/Niva/, { spare: false }],
  [/Land Cruiser/, { gwagon: false, h: 1.88, re: .95, rb: .98, square: true }], [/Hilux/, { pickup: true, len: 5.2, re: .58, rb: .6 }],
  // ---- Europe ----
  [/Stratos/, { wedge: true, len: 3.7, wid: 1.75, lights: 'popup', tails: 'round2', cw: .26, rf: .46, re: .6, rb: .72, wing: 'loop', h: 1.11, ra: .77, screen: 'wrap', nose: .42 }],
  [/037|Delta S4|Renault 5 Turbo/, { wing: 'loop', side: 'ducts', arches: true, vent: 'slats', wid: 1.82 }],
  [/Delta HF|Delta Integrale/, { lights: 'quad', len: 3.9, square: true, crown: .01 }],
  [/Clio V6/, { side: 'intake', wid: 1.81, arches: true }],
  [/205|Renault 5|Uno|AX GT|Nova|Maestro|Astra GTE|Astra Mk1|Astra Mk2|309/, { len: 3.75, wid: 1.62, h: 1.38, square: true, crown: .01 }],
  [/A110/, { len: 4.15, wid: 1.78, lights: 'quad', cw: .3, rf: .47, re: .58, rb: .86, h: 1.24, tails: 'slim' }], [/A110 1600S/, { wid: 1.52, len: 3.85, h: 1.13, lights: 'twin' }],
  [/Alfa Romeo (33|8C|4C)/, { lights: 'pod', nose: .42, crown: .09, side: 'intake', h: 1.12 }], [/SZ Zagato/, { lights: 'quad', square: true }],
  [/Spider 105/, { len: 4.25, wid: 1.63, lights: 'pod', crown: .08, tail: .6 }],
  [/Volvo (240|940|850|122)/, { square: true, crown: .006, lights: 'rect', tails: 'tall' }], [/122S/, { lights: 'round', crown: .09, tails: 'round1' }],
  [/Rolls-Royce/, { len: 5.4, wid: 1.98, h: 1.62, nose: .9, bon: 1.04, deck: 1.08, lights: 'rect', tails: 'tall', crown: .02, square: true, contrast: true }], [/Cullinan/, { h: 1.85, re: .86, rb: .95 }],
  [/XC90|Kodiaq|Touareg|T-Roc|Tiguan|CX-5|Vitara|Tucson|Kona|DBX|Purosangue|F-Pace|Juke|C-HR|bZ4X|Atto|VF 8|Model X|Forester|C3 Aircross|Arona|Ateca|Puma ST|Cayenne|GLE|X5|CR-V|Velar|Sport SVR|Bentayga/, { h: 1.65, g: .26, nose: .82, bon: 1.04, deck: 1.12, tail: 1.0, rf: .42, re: .86, rb: .96, lights: 'slim', contrast: false, r: .39 }]
];

export function specFor(car) {
  const body = BASE[car.body] ? car.body : 'coupe';
  const name = `${car.make} ${car.model}`;
  const s = { body, name, ...BASE[body], ...ERA[eraOf(car.year)], ...(MAKE[car.make] || {}) };
  if (car.year >= 2011 && car.make === 'Volvo') s.tails = 'tall';
  for (const [re, o] of R) if (re.test(name) || re.test(`${name} ${String(car.year).slice(2)} ${car.body?.slice(0, 3)}`)) Object.assign(s, o);
  if (/Electric|EV\b/i.test(car.engine || '')) { s.grille = 'none'; s.noPipes = true; }
  s.type = /Caterham|Lotus Seven|Westfield/.test(name) ? 'seven' : /Ariel Atom/.test(name) ? 'atom' : /BAC Mono|Radical/.test(name) ? 'mono'
    : /Morgan (Three|Super 3)/.test(name) ? 'trike' : /^Morgan (Plus|Aero 8)/.test(name) ? 'morgan' : /Robin/.test(name) ? 'robin' : 'closed';
  return s;
}

// ---------- geometry helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
const ball = (rx, ry, rz, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat); m.scale.set(rx, ry, rz); m.position.set(x, y, z); return m; };
const disc = (r, depth, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 20).rotateX(Math.PI / 2), mat); m.position.set(x, y, z); return m; };
function rod(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
  m.position.copy(A).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
function lerpTable(table, x, col) {           // table runs from front (+) to back (-)
  if (x >= table[0][0]) return table[0][col];
  for (let i = 1; i < table.length; i++) if (x >= table[i][0]) {
    const [a, b] = [table[i - 1], table[i]];
    return b[col] + (a[col] - b[col]) * (x - b[0]) / (a[0] - b[0]);
  }
  return table[table.length - 1][col];
}
// join cross-sections into a smooth skin; each section is half the car, mirrored
function loft(sections, pick) {
  const rings = sections.map(({ z, pts }) => pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y])).map(([x, y]) => [x, y, z]));
  const M = rings[0].length, pos = [], idx = [[], []];
  rings.forEach(r => r.forEach(p => pos.push(...p)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M;
    idx[pick ? pick(i, j < M / 2 ? j : M - 1 - j) : 0].push(a, b, c, b, d, c);
  }
  for (const [ring, flip] of [[0, true], [rings.length - 1, false]]) {
    const centre = pos.length / 3, mid = rings[ring].reduce((s, p) => [s[0] + p[0] / M, s[1] + p[1] / M, s[2] + p[2] / M], [0, 0, 0]);
    pos.push(...mid);
    for (let j = 0; j < M; j++) { const a = ring * M + j, b = ring * M + (j + 1) % M; idx[0].push(...(flip ? [centre, b, a] : [centre, a, b])); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx[0].concat(idx[1]));
  g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1);
  g.computeVertexNormals();
  return g;
}
// a sheet following a surface: f(u, v) returns [x, y, z]
function sheet(f, mat, nu = 8, nv = 12) {
  const pos = [], at = (i, j) => f(i / nu, j / nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++)
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) pos.push(...at(i + a, j + b));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
// an arch of bodywork over a wheel
function wingArc(r, width, mat, x, y, z, from = -.2, to = Math.PI + .2) {
  return sheet((u, v) => { const a = from + (to - from) * v, rr = r * (1 + .025 * Math.sin(u * Math.PI)); return [x + (u - .5) * width, y + Math.sin(a) * rr, z + Math.cos(a) * rr]; }, mat, 6, 24);
}

// ---------- materials and wheels ----------
function materials(colour) {
  const std = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
  return {
    paint: new THREE.MeshPhysicalMaterial({ color: colour, metalness: .5, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1a232b, metalness: .2, roughness: .03, clearcoat: 1, envMapIntensity: 1.6, side: THREE.DoubleSide }),
    rubber: std({ color: 0x141414, roughness: .92 }), rim: std({ color: 0xc8ccd2, metalness: .95, roughness: .24 }),
    chrome: std({ color: 0xe8ecf2, metalness: 1, roughness: .12 }),
    disc: std({ color: 0x55585e, metalness: .8, roughness: .5 }), trim: std({ color: 0x0c0c0e, roughness: .55, metalness: .2 }),
    white: std({ color: 0xf1f1ee, roughness: .35, metalness: .2 }), plate: std({ color: 0xf2c200, roughness: .4 }),
    head: std({ color: 0xdbe6f5, emissive: 0xbfd4ff, emissiveIntensity: .35, metalness: .7, roughness: .08 }),
    tail: std({ color: 0x9d0814, emissive: 0xff1220, emissiveIntensity: .35, roughness: .2 })
  };
}
function makeWheel(r, mats, style, w = .27) {
  const spin = new THREE.Group();
  const profile = [[r * .66, -w / 2], [r * .9, -w / 2 - .012], [r * .98, -w * .4], [r, -w * .22], [r, w * .22], [r * .98, w * .4], [r * .9, w / 2 + .012], [r * .66, w / 2]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 28).rotateZ(Math.PI / 2), mats.rubber));
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .66, r * .66, w * .9, 28, 1, true).rotateZ(Math.PI / 2), mats.rim));
  const n = style === 'multi' ? 10 : style === 'wire' ? 22 : 5, pairs = style === 'five' ? [-.11, .11] : [0];
  for (const side of [-1, 1]) {
    const face = new THREE.Group();
    face.add(new THREE.Mesh(new THREE.TorusGeometry(r * .63, .018, 8, 28).rotateY(Math.PI / 2), mats.rim));
    if (style === 'steel') {
      const cap = ball(.05, r * .42, r * .42, mats.chrome, 0, 0, 0); face.add(cap);
    } else {
      face.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .15, r * .17, .06, 14).rotateZ(Math.PI / 2), mats.rim));
      for (let i = 0; i < n; i++) for (const off of pairs) {
        const arm = new THREE.Group();
        arm.add(box(.035, r * .52, r * (style === 'wire' ? .025 : .085), mats.rim, 0, r * .38, 0));
        arm.rotation.x = i * Math.PI * 2 / n + off; face.add(arm);
      }
    }
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r * .5, r * .5, .02, 20).rotateZ(Math.PI / 2), mats.disc);
    d.position.x = -side * .07; face.add(d);
    face.position.x = side * w * .43;
    spin.add(face);
  }
  return spin;
}
function addWheel(root, wheels, mats, x, r, z, front, style, w) {
  const pivot = new THREE.Group(), spin = makeWheel(r, mats, style, w);
  pivot.add(spin); pivot.position.set(x, r, z);
  root.add(pivot); wheels.push({ pivot, spin, front, r });
}

// ---------- cars with bodywork over the wheels ----------
function closedCar(s, mats, root, chassis, wheels) {
  const L = s.len, half = s.wid / 2, front = L / 2, rear = -L / 2, X = f => front - f * L;
  if (s.type === 'robin') s.nw = .36;
  const robin = s.type === 'robin', axles = [X(s.fa), X(s.ra)], arch = s.r + .06;
  const q = (f) => X(f);
  const mid = (a, b, k) => a + (b - a) * k;
  const bodyT = [
    [front, s.nose, half * s.nw],
    [q(.035), mid(s.nose, s.bon, s.square ? .5 : .24), half * mid(s.nw, 1, .55)],
    [q(s.fa), mid(s.nose, s.bon, s.wedge ? .55 : .72), half * (s.p911 || s.muscle ? 1 : .985)],
    [q(s.cw), s.bon, half * .97],
    [q(Math.min(s.ra - .12, Math.max(s.rf + .06, .55))), mid(s.bon, s.deck, .5), half * (s.side === 'intake' || s.p911 ? .93 : .975)],
    [q(s.ra), Math.max(s.deck, mid(s.deck, s.tail, .3)) + (s.p911 || s.kink ? .01 : 0), half * (s.p911 || s.side === 'intake' || s.arches ? 1.025 : .99)],
    [q(.965), mid(s.deck, s.tail, .75), half * mid(s.tw, 1, .4)],
    [rear, s.tail, half * s.tw]
  ].sort((a, b) => b[0] - a[0]);
  const Y = z => lerpTable(bodyT, z, 1), W = z => lerpTable(bodyT, z, 2);
  const crown = s.crown;
  // height of the top surface at a point across the car
  const topY = (x, z) => { const k = Math.min(1, Math.abs(x) / W(z)); return Y(z) + (k < .4 ? crown * (1 - k * .75) : k < .8 ? crown * .7 * (1 - (k - .4) / .4) : -(k - .8) * .35) ; };

  const sections = [], N = 100;
  for (let i = 0; i <= N; i++) {
    const x = front - L * i / N;
    const top = Y(x), end = Math.min(front - x, x - rear);
    const round = s.square ? .03 : .1;
    const w = W(x) * ((1 - round) + round * smooth(0, .3, end));
    const low = s.g + (s.square ? .06 : .14) * (1 - smooth(0, .45, end));
    let lift = low;
    let need = 0;                                   // the wings bulge up over the wheels on low cars
    for (const a of axles) {
      const d = Math.abs(x - a);
      if (d < arch) lift = Math.max(lift, s.r + Math.sqrt(arch * arch - d * d));
      need = Math.max(need, (2 * s.r + .11) * (1 - smooth(arch * .55, arch * 1.5, d)));
    }
    const wing = Math.max(top, need);
    lift = Math.min(lift, wing - .08);
    const h = wing - lift;
    const flare = axles.some(a => Math.abs(x - a) < arch * 1.25) ? (s.arches ? .05 : .022) : 0;
    const shoulder = s.square ? .965 : .93;
    const under = robin && Math.abs(x - axles[0]) < arch ? lift : low;
    sections.push({ z: x, pts: [[0, under], [w * .58, under], [w * .95 + flare, lift], [w + flare, lift + h * .3], [w * .985 + flare, lift + h * .62], [w * shoulder, wing - (s.square ? .02 : .045)], [w * .8, wing], [w * .4, top + crown * .7], [0, top + crown]] });
  }
  chassis.add(new THREE.Mesh(loft(sections), [mats.paint, mats.paint]));

  // cabin
  const open = !s.roof;
  const cabT = [[q(s.cw), s.bon + .02], [q(s.rf), s.h - .04], [q((s.rf + s.re) / 2), s.h], [q(s.re), s.h - .05], [q(s.rb), Y(q(s.rb)) + .03]];
  if (s.beetle || s.p911) cabT.splice(4, 0, [q((s.re + s.rb) / 2), mid(s.h, s.tail, s.p911 ? .27 : .34)]);
  const cFront = cabT[0][0], cRear = cabT[cabT.length - 1][0], peak = s.h;
  if (!open) {
    const cab = [];
    for (let i = 0; i <= 56; i++) {
      const x = cFront - (cFront - cRear) * i / 56;
      const belt = Y(x) - .02, roof = Math.max(lerpTable(cabT, x, 1), belt + .03);
      const w = W(x) * (s.screen === 'wrap' ? .86 : .9), rise = clamp((roof - belt) / Math.max(peak - belt, .1), 0, 1);
      const wt = w * (1 - (1 - s.roof) * rise);
      cab.push({ z: x, roof, pts: [[0, belt - .05], [w, belt - .05], [w * .985, belt + .04], [wt + .02, roof - .085], [wt * .9, roof - .022], [wt * .55, roof + .012], [0, roof + .025]] });
    }
    const pillar = q((s.rf + s.re) / 2) + (s.body === 'coupe' || s.body === 'supercar' ? -.2 : .05);
    const long = s.body === 'estate' || s.body === '4x4' || s.body === 'hatch' || s.van;
    const roofSheet = s.contrast ? 1 : null;
    const skin = loft(cab, (i, j) => {
      const x = cab[i].z, roofZone = cab[i].roof > peak - .13;
      if (roofZone && j >= 3) return 0;
      if (j === 3) return 0;
      if (Math.abs(x - pillar) < .045 && j >= 1) return 0;
      if (long && Math.abs(x - q(mid(s.rf, s.re, .86))) < (s.square ? .09 : .06) && j >= 1) return 0;
      if (s.van && x < pillar - .1) return 0;
      if ((s.p911 || s.kink) && x < q(s.re) - .1 && j >= 1 && j < 3 && x > q(s.re) - (s.kink ? .26 : .45)) return 0;
      return 1;
    });
    const glass = s.screen === 'wrap' ? mats.glass : mats.glass;
    chassis.add(new THREE.Mesh(skin, [mats.paint, glass]));
    if (s.contrast) {   // separate roof colour
      const a = q(s.rf) - .02, b = q(s.re) + .02;
      chassis.add(sheet((u, v) => { const z = a + (b - a) * v, w = W(z) * .9 * s.roof; const k = (u - .5) * 2; return [k * w * .93, lerpTable(cabT, z, 1) + .034 - k * k * .045, z]; }, mats.white));
    }
    if (roofSheet === null && s.screen === 'none') skin.visible = false;
  } else {
    if (s.screen !== 'none') {
      const zb = q(s.cw), zt = q(s.rf) + (s.screen === 'flat' ? (q(s.cw) - q(s.rf)) * .9 : 0), yb = Y(zb) + .02, yt = s.screen === 'flat' ? s.h : s.h - .02, w = W(zb) * .84;
      chassis.add(sheet((u, v) => [(u - .5) * 2 * w * (1 - v * .14), yb + (yt - yb) * v, zb + (zt - zb) * v - (u - .5) ** 2 * .1], mats.glass));
      for (const x of [-1, 1]) chassis.add(rod([x * w, yb, zb - .025], [x * w * .86, yt, zt - .025], .025, mats.trim));
      chassis.add(rod([-w * .86, yt, zt], [w * .86, yt, zt], .022, mats.trim));
    }
    const sz = q(Math.min(s.rf + .12, .66)), deck = Y(sz);
    for (const x of [-.34, .34]) chassis.add(box(.4, .34, .14, mats.trim, x, deck + .02, sz - .12), box(.28, .14, .12, mats.trim, x, deck + .24, sz - .16));
    chassis.add(sheet((u, v) => { const z = q(s.cw + .03) + (sz - .25 - q(s.cw + .03)) * v, x = (u - .5) * 2 * W(z) * .68; return [x, topY(x, z) + .012, z]; }, mats.trim));
  }
  if (s.pickup) {
    const a = q(s.rb + .02), b = q(.985);
    chassis.add(sheet((u, v) => { const z = a + (b - a) * v, x = (u - .5) * 2 * W(z) * .84; return [x, topY(x, z) + .012, z]; }, mats.trim));
    for (const x of [-1, 1]) chassis.add(rod([x * half * .9, Y(a) + .05, a], [x * half * .9, Y(b) + .12, b], .05, mats.paint));
  }

  // dark patch that follows the top of the body (vents, grilles on top, stripes)
  const patch = (x0, x1, z0, z1, mat, lift = .014, taper = 1) => chassis.add(sheet((u, v) => {
    const z = z0 + (z1 - z0) * v, c = (x0 + x1) / 2, x = c + (u - .5) * (x1 - x0) * (1 - (1 - taper) * v);
    return [x, topY(x, z) + lift, z];
  }, mat, 6, 10));
  const nose = bodyT[0][2], tailW = bodyT[bodyT.length - 1][2], yF = s.nose, yR = s.tail;
  const face = front + .006, back = rear - .006;

  // bonnet and deck details
  const bz0 = q(.07), bz1 = q(Math.max(.14, s.cw - .06));
  if (s.vent === 'f50') for (const x of [-1, 1]) patch(x * .1, x * half * .66, q(.075), q(.2), mats.trim, .02, .5);
  if (s.vent === 'twin') for (const x of [-1, 1]) patch(x * .16, x * .42, bz0, (bz0 + bz1) / 2, mats.trim, .016, .7);
  if (s.vent === 'slats') for (let k = 0; k < 3; k++) for (const x of [-1, 1]) patch(x * .15, x * .55, bz0 - k * .17, bz0 - k * .17 - .07, mats.trim);
  if (s.vent === 'naca') for (const x of [-1, 1]) patch(x * .2, x * .48, q(.62), q(.75), mats.trim, .016, .15);
  if (s.vent === 'trio') for (const x of [-.3, 0, .3]) patch(x - .09, x + .09, q(.035), q(.09), mats.trim);
  if (s.vent === 'scoop') { const z = q(s.cw * .66); chassis.add(box(.52, .09, .5, mats.paint, 0, Y(z) + crown + .025, z), box(.44, .05, .03, mats.trim, 0, Y(z) + crown + .04, z + .252)); }
  if (s.vent === 'power') patch(-.3, .3, bz0, bz1, mats.paint, .05, .8);
  if (s.stripes) for (const x of [-.17, .17]) { patch(x - .09, x + .09, front - .03, q(s.cw), mats.white, .02); patch(x - .09, x + .09, q(s.rb), rear + .03, mats.white, .02); if (!open) chassis.add(sheet((u, v) => { const z = q(s.rf) + (q(s.re) - q(s.rf)) * v; return [x + (u - .5) * .18, lerpTable(cabT, z, 1) + .04, z]; }, mats.white)); }

  // headlights
  const rimIt = s.chrome ? mats.chrome : mats.trim;
  for (const x of [-1, 1]) {
    const lx = x * nose * .66, ly = yF - .1;
    if (s.lights === 'round' || s.lights === 'twin' || s.lights === 'quad') {
      const xs = s.lights === 'round' ? [.7] : [.82, .52];
      for (const k of xs) { const r = s.lights === 'round' ? .11 : .082; chassis.add(disc(r + .018, .04, rimIt, x * nose * k, ly, face - .012), disc(r, .05, mats.head, x * nose * k, ly, face)); }
    } else if (s.lights === 'rect') {
      chassis.add(box(nose * .4, .15, .045, mats.trim, lx, ly, face - .008), box(nose * .34, .11, .05, mats.head, lx, ly, face));
    } else if (s.lights === 'pod') {
      const z = front - .26, px = x * W(z) * .7, y = topY(px, z);
      chassis.add(ball(.155, .1, .28, mats.paint, px, y - .015, z - .04), ball(.105, .09, .12, mats.head, px, y + .005, z + .14));
    } else if (s.lights === 'drop') {
      const z0 = front - .02, z1 = front - (s.square ? .2 : .46);
      chassis.add(sheet((u, v) => { const z = z0 + (z1 - z0) * v, px = x * W(z) * (.46 + .36 * u + .1 * v); return [px, topY(px, z) + .016 + Math.sin(u * Math.PI) * .012 * (1 - v), z]; }, mats.head, 6, 8));
      chassis.add(box(nose * .3, .055, .03, mats.head, x * nose * .65, yF - .045, face - .004));
    } else if (s.lights === 'slim') {
      const b = box(nose * .46, .045, .06, mats.head, x * nose * .62, yF - .045, face - .008); b.rotation.z = x * .16; b.rotation.y = x * .14; chassis.add(b);
      chassis.add(sheet((u, v) => { const z = front - .02 - .24 * v, px = x * W(z) * (.62 + .25 * u) * (1 + .05 * v); return [px, topY(px, z) + .014, z]; }, mats.head, 4, 4));
    } else if (s.lights === 'popup') {
      const z0 = front - .2, z1 = front - .46;
      patch(x * nose * .42, x * nose * .8, z0, z1, mats.trim, .012); patch(x * nose * .44, x * nose * .78, z0 - .02, z1 + .02, mats.paint, .022);
      chassis.add(box(nose * .34, .07, .04, mats.head, x * nose * .62, Math.max(s.g + .2, yF - .1), face - .006));
    } else if (s.lights === 'stalk') {
      chassis.add(rod([x * .42, .82, front - .3], [x * .6, .88, front - .28], .03, mats.paint), ball(.1, .1, .09, mats.paint, x * .66, .9, front - .28), disc(.082, .03, mats.head, x * .66, .9, front - .19));
    }
  }
  // grille
  const gy = s.g + .2 + (s.body === '4x4' ? .12 : 0), gh = Math.max(.1, yF - gy - .06);
  const G = (w, h, x, y, m = mats.trim) => chassis.add(box(w, h, .03, m, x, y, face - .004));
  if (s.grille === 'kidney' || s.grille === 'kidneyTall') {
    const tall = s.grille === 'kidneyTall', h = tall ? Math.min(.34, yF - gy + .06) : .13, y = tall ? yF - h / 2 - .03 : yF - .1;
    for (const x of [-1, 1]) { G(.22, h + .03, x * .125, y, mats.chrome); chassis.add(box(.18, h - .02, .035, mats.trim, x * .125, y, face)); }
    G(nose * 1.2, .1, 0, gy - .02);
  } else if (s.grille === 'frame') { const h = Math.max(.24, yF - gy + .02); G(nose * .86, h, 0, gy + h / 2 - .07, mats.chrome); chassis.add(box(nose * .8, h - .05, .035, mats.trim, 0, gy + h / 2 - .07, face)); }
  else if (s.grille === 'star') { G(nose * .9, .18, 0, yF - .13); G(nose * .86, .02, 0, yF - .13, mats.chrome); G(nose * 1.2, .11, 0, gy - .03); }
  else if (s.grille === 'horseshoe') { chassis.add(disc(.19, .03, mats.chrome, 0, gy + .1, face - .006), disc(.155, .035, mats.trim, 0, gy + .1, face)); G(nose * 1.3, .09, 0, gy - .07); }
  else if (s.grille === 'shield') { const m = new THREE.Mesh(new THREE.ConeGeometry(.16, .3, 3).rotateZ(Math.PI), mats.trim); m.scale.z = .15; m.position.set(0, yF - .17, face); chassis.add(m); for (const x of [-1, 1]) G(nose * .42, .09, x * nose * .55, gy - .02); }
  else if (s.grille === 'spindle' || s.grille === 'aston') { for (const [w, dy] of [[.5, .12], [.34, .05], [.52, -.03]]) G(nose * w * 1.5, .085, 0, gy + .04 + dy); }
  else if (s.grille === 'temple' || s.grille === 'mesh') { const w = s.grille === 'temple' ? .6 : .75, h = Math.min(.34, gh + .1); G(nose * w, h, 0, yF - h / 2 - .03, mats.chrome); for (let i = -4; i <= 4; i++) chassis.add(box(.018, h - .05, .035, mats.trim, i * nose * w / 10.5, yF - h / 2 - .03, face)); }
  else if (s.grille === 'full') { G(nose * 1.75, Math.max(.16, gh - .02), 0, yF - gh / 2 - .03); G(nose * 1.7, .022, 0, yF - gh / 2 - .03, mats.chrome); }
  else if (s.grille === 'bar') { G(nose * .7, .14, 0, gy + .1); for (const d of [-.045, 0, .045]) G(nose * .66, .014, 0, gy + .1 + d, mats.chrome); }
  else if (s.grille === 'slot') { G(nose * .8, .11, 0, yF - .11); G(nose * 1.2, .08, 0, gy - .04); }
  else if (s.grille === 'oval') { chassis.add(ball(nose * .46, .11, .03, mats.trim, 0, gy + .1, face - .012)); }
  else if (s.grille === 'mouth') { G(nose * .95, .15, 0, gy + .02); for (const x of [-1, 1]) G(nose * .24, .1, x * nose * .74, gy); }
  else G(nose * 1.1, .07, 0, gy - .04);
  chassis.add(box(nose * 1.7, .05, .12, s.chrome ? mats.chrome : mats.trim, 0, s.g + .12, front - .08));
  chassis.add(box(.5, .11, .02, mats.white, 0, s.g + (s.grille === 'full' ? .2 : .3), front + .016));

  // tail lights
  const ty = yR - .1;
  if (s.tails === 'bar') { chassis.add(box(tailW * 1.8, .09, .04, mats.trim, 0, ty, back + .002)); chassis.add(box(tailW * 1.72, .055, .045, mats.tail, 0, ty, back - .004)); }
  for (const x of [-1, 1]) {
    if (s.tails === 'round2') for (const k of [.74, .42]) chassis.add(disc(.095, .035, mats.trim, x * tailW * k, ty, back + .004), disc(.072, .05, mats.tail, x * tailW * k, ty, back));
    else if (s.tails === 'round1') chassis.add(disc(.1, .04, rimIt, x * tailW * .72, ty, back + .004), disc(.078, .055, mats.tail, x * tailW * .72, ty, back));
    else if (s.tails === 'rect') chassis.add(box(tailW * .5, .13, .05, mats.tail, x * tailW * .62, ty, back + .004));
    else if (s.tails === 'slim') { const b = box(tailW * .7, .045, .05, mats.tail, x * tailW * .55, ty + .02, back); b.rotation.z = -x * .05; chassis.add(b); }
    else if (s.tails === 'tall') { const top = (s.body === 'estate' || s.body === '4x4' || s.body === 'hatch') ? .28 : 0; chassis.add(box(.1, .28 + top, .06, mats.tail, x * tailW * .9, ty + top / 2 - .04, back + .012)); }
    else if (s.tails === 'tri') for (const k of [.8, .66, .52]) chassis.add(box(.075, .17, .045, mats.tail, x * tailW * k, ty, back));
    if (!s.noPipes && !s.centrePipes) for (const k of s.quad ? [.62, .42] : [.55]) { if (x < 0 && !s.quad) continue; const p = disc(.058, .14, mats.chrome, x * tailW * k, s.g + .18, rear + .02); chassis.add(p, disc(.04, .15, mats.trim, x * tailW * k, s.g + .18, rear + .015)); }
  }
  if (s.centrePipes) for (const x of [-.09, .09]) for (const y of [-.07, .07]) chassis.add(disc(.058, .16, mats.chrome, x, ty + y - .08, rear), disc(.04, .17, mats.trim, x, ty + y - .08, rear - .002));
  chassis.add(box(tailW * 1.6, .14, .1, mats.trim, 0, s.g + .14, rear + .05));
  chassis.add(box(.52, .115, .02, mats.plate, 0, s.tails === 'bar' ? ty - .19 : ty - .06, rear - .014));

  // spoilers and wings
  const tz = rear + .2, ydeck = Y(tz) + crown;
  const plank = (w, t, d, y, z, m = mats.paint, tilt = 0) => { const b = box(w, t, d, m, 0, y, z); b.rotation.x = tilt; chassis.add(b); };
  if (s.wing === 'lip') plank(tailW * 1.6, .05, .12, Y(rear + .08) + crown * .4 + .025, rear + .08, mats.paint, .25);
  if (s.wing === 'duck') plank(tailW * 1.75, .06, .26, Y(rear + .14) + crown * .5 + .05, rear + .13, mats.paint, .38);
  if (s.wing === 'whale') { plank(tailW * 1.6, .07, .46, ydeck + .14, rear + .28, mats.trim, .14); plank(tailW * 1.45, .11, .34, ydeck + .06, rear + .34, mats.paint); }
  if (s.wing === 'gt') { plank(half * 1.75, .045, .3, ydeck + .3, rear + .18, mats.trim, .12); for (const x of [-1, 1]) chassis.add(rod([x * half * .45, ydeck - .04, rear + .32], [x * half * .45, ydeck + .3, rear + .2], .025, mats.trim), box(.025, .14, .34, mats.trim, x * half * .875, ydeck + .3, rear + .18)); }
  if (s.wing === 'big') { plank(tailW * 1.75, .05, .28, ydeck + .2, rear + .2, mats.paint, .14); for (const x of [-1, 1]) chassis.add(box(.07, .22, .22, mats.paint, x * tailW * .72, ydeck + .08, rear + .22)); }
  if (s.wing === 'loop' || s.wing === 'f40') {
    const y = ydeck + (s.wing === 'f40' ? .25 : .19);
    plank(tailW * 1.95, .065, .26, y, rear + .14, mats.paint, .06);
    for (const x of [-1, 1]) chassis.add(box(.1, y - ydeck + .08, .34, mats.paint, x * tailW * .94, (y + ydeck) / 2 - .03, rear + .2));
  }
  if (s.wing === 'f50') {
    const y = ydeck + .27, zc = rear + .16;
    chassis.add(sheet((u, v) => { const k = (u - .5) * 2; return [k * tailW * 1.04, y + .05 * (1 - k * k) - (v - .5) * .06, zc + (v - .5) * .34 + k * k * .06]; }, mats.paint, 14, 4));
    chassis.add(sheet((u, v) => { const k = (u - .5) * 2; return [k * tailW * 1.04, y - .035 + .05 * (1 - k * k) - (v - .5) * .06, zc + (v - .5) * .34 + k * k * .06]; }, mats.paint, 14, 4));
    for (const x of [-1, 1]) chassis.add(sheet((u, v) => [x * tailW * 1.03, ydeck - .08 + u * (y - ydeck + .1), zc - .16 + v * (.34 + (1 - u) * .42)], mats.paint, 4, 4));
  }
  if ((s.body === 'hatch' && !s.wing && s.year !== 0 && !s.beetle) || s.wing === 'roof') plank(W(q(s.re)) * 1.2, .035, .2, s.h - .02, q(s.re) - .05);
  if (s.fins) chassis.add(sheet((u, v) => { const z = q(s.re) + (rear + .1 - q(s.re)) * v; return [0, Y(z) + crown + u * (s.h - Y(z) - .05) * (1 - v * .7), z]; }, mats.paint, 3, 10));

  // sides
  const sideAt = (z, h) => W(z) * .992 + .012;
  for (const x of [-1, 1]) {
    const flat = (z0, z1, y0, y1, m, slant = 0) => chassis.add(sheet((u, v) => { const z = z0 + (z1 - z0) * v + slant * u; return [x * sideAt(z), y0 + (y1 - y0) * u, z]; }, m, 3, 8));
    const zr = q(s.ra) + arch + .06;
    if (s.side === 'intake') { flat(zr + .52, zr, s.g + .3, Y(zr) - .16, mats.trim, -.08); }
    if (s.side === 'ducts') { flat(zr + .42, zr - .02, Y(zr) - .24, Y(zr) - .07, mats.trim); flat(zr + .34, zr, s.g + .24, s.g + .42, mats.trim); }
    if (s.side === 'strakes') for (let k = 0; k < 5; k++) { flat(zr + .82 - k * .02, zr - .06, s.g + .26 + k * .09, s.g + .29 + k * .09, mats.trim); flat(zr + .82 - k * .02, zr - .06, s.g + .3 + k * .09, s.g + .34 + k * .09, mats.paint); }
    if (s.side === 'gill') { const zf = q(s.fa) - arch - .08; flat(zf, zf - .09, s.g + .38, Y(zf) - .2, mats.trim, -.1); }
    if (s.side === 'blade') { const z = q(s.rb - .22); flat(z + .24, z - .04, s.g + .24, Y(z) - .02, mats.trim, -.12); }
    if (s.side === 'cline') { const z = q(.55); chassis.add(sheet((u, v) => { const a = -1.25 + v * 2.5, zz = z - Math.cos(a) * .55 + .3, y = s.g + .26 + (s.h - s.g - .42) * v; return [x * (sideAt(zz) - .02 - v * v * .2), y, zz + (u - .5) * .09]; }, mats.white, 2, 16)); }
    const mz = q(s.cw) - .24, mx = x * (W(mz) + .08), my = Y(mz) + .1;
    if (!s.van || true) chassis.add(box(.17, .09, .11, s.contrast ? mats.white : mats.paint, mx, my, mz), box(.12, .035, .05, mats.trim, mx - x * .1, my - .045, mz + .02));
    for (const a of axles) if (!robin || a === axles[1]) chassis.add(box(.06, s.r * 1.5, arch * 1.9, mats.trim, x * (W(a) - .4), s.r + .08, a));
    for (const a of axles) if ((s.arches || (s.body === '4x4' && !s.contrast)) && !(robin && a === axles[0])) chassis.add(wingArc(arch + .025, .1, s.arches && s.body !== '4x4' ? mats.paint : mats.trim, x * (W(a) + .02), s.r, a, .05, Math.PI - .05));
    if (s.body === 'estate' || (s.body === '4x4' && !s.pickup)) chassis.add(rod([x * half * .62 * s.roof, s.h + .07, q(s.rf) - .2], [x * half * .62 * s.roof, s.h + .06, q(s.re) + .15], .022, mats.trim));
  }
  if (s.spare) chassis.add(disc(s.r * .95, .2, mats.rubber, 0, s.tail - .18, rear - .1), disc(s.r * .55, .22, mats.rim, 0, s.tail - .18, rear - .1));
  if (s.gwagon) for (const x of [-1, 1]) chassis.add(box(.16, .07, .2, mats.head, x * half * .72, s.bon + .04, front - .45));

  const track = half - .14;
  if (robin) { addWheel(root, wheels, mats, 0, s.r, axles[0], true, s.rim, .22); }
  else for (const x of [-1, 1]) addWheel(root, wheels, mats, x * (W(axles[0]) - .12), s.r, axles[0], true, s.rim);
  for (const x of [-1, 1]) addWheel(root, wheels, mats, x * Math.min(track + .03, W(axles[1]) - .12), s.r, axles[1], false, s.rim);
}

// ---------- Seven, Morgan and three-wheelers: separate wings, wheels out in the open ----------
function sevenCar(s, mats, root, chassis, wheels, car) {
  const morgan = s.type === 'morgan', trike = s.type === 'trike';
  const r = .3, L = morgan ? 3.9 : 3.3, front = L / 2, rear = -L / 2, fz = front - .42, rz = rear + .46;
  const tx = morgan ? .74 : trike ? .72 : .72;
  const table = [[front - .22, .66, .24], [front - .5, .72, .28], [.3, .82, .42], [-.45, .84, morgan ? .6 : .55], [rz, .8, trike ? .36 : morgan ? .56 : .56], [rear, .66, trike ? .16 : .48]];
  const sections = [];
  for (let i = 0; i <= 60; i++) {
    const z = table[0][0] - (table[0][0] - rear) * i / 60, top = lerpTable(table, z, 1), w = lerpTable(table, z, 2);
    sections.push({ z, pts: [[0, .18], [w * .8, .18], [w, .28], [w, .45], [w, .6], [w * .96, top - .05], [w * .84, top], [w * .45, top + .035], [0, top + .05]] });
  }
  chassis.add(new THREE.Mesh(loft(sections), [mats.paint, mats.paint]));
  // nose grille
  const nz = table[0][0];
  chassis.add(ball(.19, morgan ? .24 : .15, .03, mats.chrome, 0, .45, nz), ball(.165, morgan ? .215 : .125, .035, mats.trim, 0, .45, nz + .006));
  for (let i = -3; i <= 3; i++) chassis.add(box(.012, morgan ? .36 : .2, .02, mats.chrome, i * .042, .45, nz + .036));
  if (trike) { chassis.add(box(.42, .3, .34, mats.disc, 0, .42, nz + .08)); for (const x of [-1, 1]) chassis.add(rod([x * .12, .42, nz + .12], [x * .34, .66, nz + .12], .085, mats.chrome)); }
  // cockpit, screen, seats, roll bar
  chassis.add(box(morgan ? .96 : .86, .04, .82, mats.trim, 0, .895, -.62));
  for (const x of [-.24, .24]) chassis.add(box(.28, .26, .12, mats.trim, x, .98, -.98));
  const wy = .83, w = morgan ? .5 : .44;
  if (!trike) {
    chassis.add(sheet((u, v) => [(u - .5) * 2 * w, wy + v * .26, -.12 - v * .09], mats.glass, 2, 2));
    for (const x of [-1, 1]) chassis.add(rod([x * w, wy, -.12], [x * w, wy + .26, -.21], .022, mats.chrome));
    chassis.add(rod([-w, wy + .26, -.21], [w, wy + .26, -.21], .018, mats.chrome));
  }
  if (!morgan) {
    for (const x of trike ? [-.24, .24] : [-.4, .4]) chassis.add(rod([x, .8, -1.1], [x, 1.26, -1.12], .03, trike ? mats.chrome : mats.trim));
    if (!trike) chassis.add(rod([-.4, 1.26, -1.12], [.4, 1.26, -1.12], .03, mats.trim));
  }
  chassis.add(rod([.02, .9, -.55], [.26, 1.0, -.38], .02, mats.trim));
  const wheelTorus = new THREE.Mesh(new THREE.TorusGeometry(.14, .022, 8, 20), mats.trim); wheelTorus.position.set(.26, 1.0, -.36); wheelTorus.rotation.x = -.4; chassis.add(wheelTorus);
  // side exhaust
  if (!morgan && !trike) { chassis.add(rod([.47, .36, .7], [.62, .3, .35], .045, mats.chrome), rod([.62, .3, .35], [.66, .3, -1.0], .07, mats.chrome), rod([.66, .3, -.1], [.66, .3, -.95], .082, mats.disc)); }
  for (const x of [-1, 1]) {
    // headlights out on their own
    chassis.add(rod([x * .26, .6, fz + .08], [x * .42, .72, fz + .14], .022, mats.trim));
    chassis.add(ball(.11, .11, .13, mats.chrome, x * .45, .75, fz + .14), disc(.092, .03, mats.head, x * .45, .75, fz + .27));
    chassis.add(disc(.04, .06, mats.tail, x * .5, .62, rear - .01));
    if (morgan) {   // long flowing wings and running boards
      chassis.add(wingArc(r + .07, .32, mats.paint, x * (tx + .01), r, fz, .1, 2.75));
      chassis.add(sheet((u, v) => [x * (.45 + u * .42), .3 - Math.sin(v * Math.PI) * .03, fz - .34 + (rz + .42 - fz + .34) * v], mats.paint, 4, 8));
      chassis.add(wingArc(r + .07, .34, mats.paint, x * (tx + .01), r, rz, .35, 3.05));
    } else if (!trike) {
      chassis.add(wingArc(r + .07, .29, mats.paint, x * tx, r, fz, .55, 2.6), rod([x * (tx - .12), r + .1, fz], [x * (tx - .1), r * 2 + .06, fz], .02, mats.trim));
      chassis.add(wingArc(r + .055, .34, mats.paint, x * (tx - .02), r, rz, -.05, Math.PI + .05));
    }
    chassis.add(rod([x * .26, .34, fz + .06], [x * tx, r, fz], .022, mats.trim), rod([x * .3, .5, fz - .1], [x * tx, r + .05, fz], .022, mats.trim), rod([x * .26, .3, fz - .28], [x * tx, r, fz], .022, mats.trim));
    addWheel(root, wheels, mats, x * tx, r, fz, true, morgan || trike ? 'wire' : 'multi', trike ? .16 : .24);
  }
  if (trike) addWheel(root, wheels, mats, 0, r, rz, false, 'wire', .22);
  else for (const x of [-1, 1]) addWheel(root, wheels, mats, x * tx, r, rz, false, morgan ? 'wire' : 'multi', .28);
  chassis.add(box(.46, .1, .02, mats.plate, 0, .42, rear - .02));
}

// ---------- tube-framed and single-seat cars ----------
function skeletonCar(s, mats, root, chassis, wheels) {
  const atom = s.type === 'atom', r = .3, fz = 1.25, rz = -1.15, tx = .82;
  if (atom) {
    for (const x of [-1, 1]) {
      const rail = [[x * .16, .42, 1.75], [x * .5, .62, .8], [x * .55, 1.12, -.55], [x * .5, .95, -1.05], [x * .45, .55, -1.55]];
      for (let i = 1; i < rail.length; i++) chassis.add(rod(rail[i - 1], rail[i], .048, mats.paint));
      const low = [[x * .16, .24, 1.75], [x * .55, .24, .8], [x * .62, .24, -.8], [x * .45, .3, -1.55]];
      for (let i = 1; i < low.length; i++) chassis.add(rod(low[i - 1], low[i], .048, mats.paint));
      for (const [a, b] of [[0, 0], [1, 1], [2, 2], [4, 3]]) chassis.add(rod(rail[a], low[b], .036, mats.paint));
      chassis.add(rod(rail[1], low[2], .03, mats.paint));
    }
    chassis.add(rod([-.55, 1.12, -.55], [.55, 1.12, -.55], .045, mats.paint));
    chassis.add(box(.44, .16, .9, mats.paint, 0, .42, 1.3), box(.9, .06, 1.7, mats.trim, 0, .22, 0), box(.7, .42, .55, mats.disc, 0, .55, -1.05), box(.34, .2, .36, mats.paint, 0, .98, -1.0));
  } else {
    const table = [[1.95, .34, .12], [1.2, .52, .28], [.35, .7, .42], [-.6, .82, .56], [-1.2, .8, .46], [-1.75, .55, .28]];
    const sections = [];
    for (let i = 0; i <= 50; i++) { const z = 1.95 - 3.7 * i / 50, top = lerpTable(table, z, 1), w = lerpTable(table, z, 2); sections.push({ z, pts: [[0, .14], [w * .8, .14], [w, .2], [w, .3], [w, .4], [w * .95, top - .08], [w * .7, top], [w * .35, top + .03], [0, top + .04]] }); }
    chassis.add(new THREE.Mesh(loft(sections), [mats.paint, mats.paint]));
    chassis.add(box(.48, .05, .72, mats.trim, 0, .815, -.25), box(1.7, .05, .34, mats.paint, 0, .18, 1.86), box(1.5, .05, .28, mats.trim, 0, .96, -1.78));
    for (const x of [-1, 1]) chassis.add(box(.04, .2, .38, mats.paint, x * .85, .22, 1.86), rod([x * .25, .5, -1.65], [x * .25, .96, -1.78], .025, mats.trim), box(.36, .28, 1.2, mats.paint, x * .5, .34, -.35), ball(.05, .025, .09, mats.head, x * .2, .5, 1.45));
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(.22, .04, 8, 20, Math.PI), mats.trim); hoop.position.set(0, .86, -.7); chassis.add(hoop);
  }
  chassis.add(box(.24, .5, .14, mats.trim, atom ? -.22 : 0, .72, -.55));
  if (atom) chassis.add(box(.24, .5, .14, mats.trim, .22, .72, -.55));
  for (const x of [-1, 1]) {
    if (atom) chassis.add(ball(.09, .07, .09, mats.head, x * .36, .66, 1.15), disc(.05, .05, mats.tail, x * .4, .62, -1.6));
    else chassis.add(disc(.05, .05, mats.tail, x * .14, .5, -1.76));
    for (const [z, y] of [[fz, .34], [rz, .45]]) chassis.add(rod([x * .2, y, z + .2], [x * tx, r, z], .022, mats.trim), rod([x * .2, y, z - .2], [x * tx, r, z], .022, mats.trim), rod([x * .2, y + .16, z], [x * tx, r + .08, z], .022, mats.trim));
    chassis.add(wingArc(r + .04, .2, atom ? mats.trim : mats.paint, x * tx, r, fz, .9, 2.3), wingArc(r + .045, .26, atom ? mats.trim : mats.paint, x * tx, r, rz, .8, 2.4));
    addWheel(root, wheels, mats, x * tx, r, fz, true, 'multi', .24);
    addWheel(root, wheels, mats, x * tx, r, rz, false, 'multi', .3);
  }
}

export function makeCar(car, colour = nationColour(car)) {
  const s = specFor(car);
  const root = new THREE.Group(), chassis = new THREE.Group(), wheels = [], mats = materials(colour);
  if (s.type === 'seven' || s.type === 'morgan' || s.type === 'trike') sevenCar(s, mats, root, chassis, wheels, car);
  else if (s.type === 'atom' || s.type === 'mono') skeletonCar(s, mats, root, chassis, wheels);
  else closedCar(s, mats, root, chassis, wheels);
  root.add(chassis);
  root.traverse(o => { o.castShadow = true; });
  return { root, chassis, wheels, mats, spec: s };
}

export function disposeCar(model) {
  model.root.traverse(o => o.geometry?.dispose());
  Object.values(model.mats).forEach(m => m.dispose());
}
