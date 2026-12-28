// A front and a back for each of the cheaper hatchbacks, saloons, coupés and the rest.
// Written from knowledge of each model's lamp and grille shapes; x is a fraction of half the car's width,
// y is metres down from the top of the nose (front) or the waist (back).
// [front lamp, grille, lower intake, badge, tail lamp]
//   lamp   shape x0 x1 height top [flags]   shapes: r rect, o oval, d round, dd twin round, a swept, t teardrop, s slim, z angular
//   grille kind width height top [c]        kinds: none, slot, bars, mesh, kid, merc, shield, vee, split
//   tail   shape x0 x1 height top [flags]   shapes: v upright, h wide, o rounds, t tall pillar, s slim band; flags a amber w white c clear
const T = {
'Mercedes-Benz': {
 '230E W124':['r .42 .9 .17 .03 c','merc .36 .2 .01 c',.5,'merc','h .42 .92 .17 .01 a ribs'],
 'SLK 230 Kompressor':['a .4 .9 .13 .03','slot .34 .09 .04 c',.6,'merc','h .5 .9 .14 .02 w']},
'BMW': {
 'Z3 1.9':['o .42 .86 .12 .05 c','kid .3 .09 .05 c',.5,'bmw','h .45 .9 .14 .03 a'],
 '325ti Compact':['o .4 .9 .12 .03','kid .3 .11 .03 c',.6,'bmw','o .5 .86 .17 .0 c']},
'Jaguar': {
 'XJ8 X308':['dd .36 .9 .15 .03 c','bars .3 .15 .05 c',.4,'jag','v .6 .92 .2 .02 a'],
 'S-Type R':['o .46 .86 .13 .04','mesh .26 .19 .02 c',.6,'jag','o .56 .9 .17 .03 w'],
 'XJ6 X300':['dd .36 .9 .14 .04 c','bars .3 .15 .05 c',.4,'jag','v .62 .92 .19 .02 a'],
 'XJR X308':['dd .36 .9 .15 .03','mesh .3 .15 .05',.5,'jag','v .6 .92 .2 .02 w'],
 'S-Type R 4.2 V8':['o .46 .86 .13 .04','mesh .27 .19 .02',.7,'jag','o .56 .9 .17 .03 w']},
'Audi': {
 'A6 4.2 Quattro C5':['z .4 .9 .12 .02','bars .34 .14 .03 c',.6,'audi','h .45 .93 .15 .02 w'],
 'S4 B5':['o .4 .9 .12 .02','bars .33 .13 .03',.7,'audi','h .48 .92 .16 .01 w'],
 'A3 1.6 TDI':['a .4 .9 .13 .02','mesh .34 .3 .02 c',.5,'audi','h .5 .93 .17 .01 w'],
 '80 Quattro 2.0':['r .45 .9 .13 .04 c','bars .42 .13 .04 c',.4,'audi','h .28 .92 .15 .02 a'],
 'TT 225 Quattro':['o .44 .86 .12 .04','bars .32 .11 .05',.7,'audi','o .52 .84 .15 .03']},
'MG': {
 'Maestro Turbo':['r .46 .9 .14 .04','slot .44 .08 .06',.6,'MG','v .58 .93 .22 .0 a w'],
 'Midget 1500':['d .56 .82 .18 .02 c','mesh .42 .13 .1 c',0,'MG','v .66 .86 .2 .04 a w'],
 'MGF 1.8i':['a .44 .86 .12 .05','none 0 0 0',.6,'MG','o .52 .86 .14 .04 a'],
 'ZR 160':['o .42 .86 .12 .03','mesh .3 .09 .05',.8,'MG','v .66 .92 .24 .0 c']},
'Reliant': {'Robin':['d .5 .76 .15 .06 c','slot .3 .06 .1',0,'R','v .66 .86 .17 .05 a w']},
'Robin Reliant': {'Robin 750cc':['r .42 .72 .12 .08 c','slot .32 .07 .09',0,'R','v .68 .88 .18 .05 a']},
'Citroen': {
 'Saxo VTS':['a .38 .88 .13 .03','slot .3 .06 .05',.6,'citroen','v .62 .93 .24 .0 a w'],
 'Saxo VTS 1.6':['a .38 .88 .13 .03','slot .3 .06 .05',.7,'citroen','v .62 .93 .24 .0 w'],
 'XM V6':['s .34 .92 .07 .04','slot .3 .06 .05',.5,'citroen','h .34 .93 .14 .03 a'],
 '2CV':['d .66 .92 .17 .02 c','bars .34 .22 .06 c',0,'citroen','v .7 .86 .11 .1 a'],
 'Xantia Activa V6':['s .38 .9 .09 .03','bars .34 .07 .05',.6,'citroen','h .48 .93 .15 .02 a'],
 'C1 1.0':['t .48 .88 .2 .0','none 0 0 0',.6,'citroen','v .72 .94 .34 .0 c'],
 'AX GT 1.4':['z .46 .9 .12 .04','slot .42 .07 .06',.5,'citroen','v .6 .92 .22 .02 a w'],
 'Xsara VTS 2.0':['a .38 .9 .13 .02','slot .34 .08 .04',.6,'citroen','h .52 .93 .16 .02 w'],
 'BX GTi 16v':['r .4 .9 .12 .04','slot .36 .07 .06',.6,'citroen','h .42 .92 .16 .02 a'],
 'C4 1.6 HDi':['t .42 .9 .16 .0','bars .36 .1 .04 c',.6,'citroen','v .72 .94 .34 .0 w']},
'Mazda': {
 'MX-5 NB':['a .46 .84 .11 .06','none 0 0 0',.8,'mazda','o .5 .86 .14 .04 a'],
 'RX-8 231':['t .46 .86 .15 .02','slot .24 .06 .12',.9,'mazda','o .56 .86 .18 .02 c'],
 '323 1.3 LX':['s .44 .9 .09 .05','slot .36 .06 .07',.4,'mazda','h .5 .92 .16 .03 a'],
 'MX-3 1.8 V6':['s .42 .84 .09 .06','none 0 0 0',.7,'mazda','h .1 .9 .12 .05 ']},
'Saab': {
 '9000 Aero':['z .4 .92 .13 .03 c','split .32 .1 .04 c',.6,'saab','h .28 .93 .15 .03 ribs'],
 '9000 CS 2.3T':['z .4 .92 .13 .03 c','split .32 .1 .04 c',.4,'saab','h .28 .93 .15 .03 a'],
 '9-5 Aero':['z .42 .9 .12 .02','split .34 .11 .03 c',.6,'saab','v .62 .93 .19 .02 w'],
 '9-5 Aero 2.3T':['z .42 .9 .12 .02','split .34 .11 .03 c',.7,'saab','v .62 .93 .19 .02 c'],
 '9-3 Viggen':['z .42 .9 .11 .03','split .34 .1 .04 c',.8,'saab','h .4 .93 .14 .03 w']},
'Honda': {
 'Prelude Mk4 VTEC':['s .44 .9 .09 .04','slot .2 .06 .05',.6,'honda','h .12 .92 .14 .04 a'],
 'Legend V6':['s .42 .9 .1 .04','bars .34 .1 .04 c',.4,'honda','h .2 .93 .16 .03 a'],
 'Jazz 1.2 DSi':['t .46 .9 .19 .0','slot .3 .06 .06 c',.5,'honda','t .76 .95 .42 -.06 a'],
 'Civic 1.4 LS':['r .44 .9 .11 .04','slot .3 .07 .05',.5,'honda','v .58 .93 .2 .02 a w'],
 'Acty Kei Van':['r .52 .86 .13 .16','slot .4 .07 .18',0,'honda','v .76 .94 .28 .1 a w']},
'Lexus': {'LS400':['r .42 .92 .13 .03 c','bars .34 .14 .03 c',.4,'L','h .36 .93 .18 .01 w']},
'Toyota': {
 'Soarer 2.5 GT':['s .38 .9 .09 .05','slot .26 .06 .07',.7,'toyota','h .1 .93 .14 .03 a'],
 'Starlet Turbo S':['r .46 .88 .14 .04 c','slot .4 .09 .06',.5,'toyota','v .66 .94 .28 .0 a w'],
 'Corolla E120 1.4 VVT-i':['z .42 .9 .15 .01','bars .32 .09 .04 c',.5,'toyota','t .74 .95 .34 -.03 w'],
 'Yaris 1.0':['t .46 .9 .17 .0','slot .28 .06 .05 c',.7,'toyota','v .72 .95 .36 .0 c'],
 'Aygo 1.0':['t .48 .88 .2 .0','slot .24 .05 .09',.6,'toyota','v .72 .94 .34 .0 c'],
 'RAV4 Mk1 3-Door':['r .48 .9 .13 .04','slot .42 .09 .05',.6,'toyota','v .7 .94 .26 .02 a w'],
 'Celica 1.8 VVT-i':['z .5 .86 .24 -.02','none 0 0 0',.9,'toyota','t .7 .92 .2 .02 c'],
 'Paseo 1.5':['o .42 .86 .11 .05','slot .2 .05 .1',.7,'toyota','h .46 .92 .14 .04 a'],
 'Previa 2.4':['s .46 .92 .1 .05','slot .38 .06 .08',.6,'toyota','s .0 .93 .12 .04 a']},
'Smart': {'Roadster':['o .5 .82 .12 .05','slot .26 .06 .14',.7,'smart','o .56 .86 .15 .04 a']},
'Land Rover': {
 'Range Rover P38 4.6 HSE':['r .46 .92 .15 .03 c','bars .44 .17 .02 c',.5,'ROVER','v .76 .95 .36 .0 a w'],
 'Discovery 1 V8':['r .48 .9 .15 .04','bars .46 .14 .04',.4,'ROVER','v .74 .93 .34 .03 a w'],
 'Discovery 1 3.9 V8':['r .48 .9 .15 .04','bars .46 .14 .04',.3,'ROVER','v .74 .93 .34 .03 a'],
 'Freelander 2 TD4':['z .46 .92 .15 .02','mesh .44 .13 .03 c',.6,'ROVER','v .76 .95 .32 .0 c']},
'Rover': {
 '75 V6':['dd .36 .88 .12 .04 c','vee .28 .15 .04 c',.5,'rover','h .46 .9 .16 .02 w'],
 '25 1.4':['a .4 .88 .12 .03','vee .28 .12 .04 c',.5,'rover','v .66 .93 .28 .0 a w']},
'Skoda': {
 'Octavia vRS Mk1':['r .42 .9 .14 .02','bars .3 .15 .02 c',.7,'skoda','v .6 .93 .24 .0 w'],
 'Fabia 1.2 HTP':['o .44 .88 .13 .03','bars .3 .12 .03 c',.4,'skoda','v .68 .94 .3 .0 a w'],
 'Estelle 130L':['dd .38 .9 .13 .05 c','slot .2 .06 .1 c',0,'skoda','h .46 .9 .14 .04 a']},
'Vauxhall': {
 'Astra Coupe Turbo':['a .38 .9 .13 .02','bars .32 .08 .04 c',.8,'vauxhall','v .62 .93 .18 .02 w'],
 'Astra Mk4 GSi Turbo':['a .38 .9 .13 .02','mesh .32 .08 .04',.8,'vauxhall','v .66 .93 .28 .0 c'],
 'Omega 3.0 V6':['o .4 .9 .12 .03','bars .34 .09 .04 c',.4,'vauxhall','h .42 .93 .16 .02 a'],
 'Omega 3.0 MV6':['o .4 .9 .12 .03','mesh .34 .09 .04',.7,'vauxhall','h .42 .93 .16 .02 w'],
 'Nova SR 1.6':['r .46 .9 .12 .04','slot .42 .08 .05',.5,'vauxhall','v .62 .92 .2 .02 a w'],
 'Corsa A 1.2 Merit':['r .48 .9 .12 .05','slot .44 .08 .06',.3,'vauxhall','v .66 .93 .24 .01 a w'],
 'Corsa B 1.6 GSi':['o .4 .86 .13 .03','slot .3 .07 .05',.8,'vauxhall','v .66 .93 .26 .0 a w'],
 'Corsa C 1.0 Twinport':['t .44 .9 .16 .0','bars .32 .08 .04 c',.4,'vauxhall','t .76 .95 .42 -.05 a w'],
 'Cavalier GSi 2000':['s .4 .9 .09 .04','slot .36 .06 .05',.7,'vauxhall','h .3 .93 .15 .02 a'],
 'Vectra B GSi 2.5 V6':['a .4 .9 .11 .03','bars .34 .07 .04 c',.7,'vauxhall','h .5 .93 .16 .02 w'],
 'Frontera Sport 2.2':['z .46 .9 .14 .03','bars .42 .12 .03 c',.4,'vauxhall','v .72 .94 .28 .02 a w']},
'Peugeot': {
 '406 Coupe V6':['s .34 .9 .09 .04','slot .24 .06 .06',.7,'peugeot','h .48 .93 .12 .03 '],
 '406 Coupe 3.0 V6':['s .34 .9 .09 .04','mesh .26 .06 .06',.7,'peugeot','h .48 .93 .12 .03 w'],
 '106 XSi 1.4':['z .44 .9 .12 .04','slot .38 .06 .06',.7,'peugeot','h .5 .93 .17 .02 a w'],
 '206 1.1 Independence':['a .42 .9 .15 .0','slot .26 .06 .05',.6,'peugeot','v .68 .94 .3 -.02 a w'],
 '205 1.1 XA':['r .46 .9 .12 .05','bars .42 .1 .06',.2,'peugeot','h .44 .93 .18 .02 a w'],
 '307 CC 2.0':['t .42 .9 .15 .0','slot .24 .06 .04 c',.9,'peugeot','h .54 .93 .17 .01 c'],
 '107 1.0':['t .48 .88 .2 .0','slot .24 .06 .1',.6,'peugeot','v .72 .94 .34 .0 c']},
'Dodge': {'Neon SRT-4':['o .44 .88 .15 .0','split .34 .09 .07 c',.9,'D','h .46 .92 .16 .02 w']},
'Mitsubishi': {
 'FTO GPX MIVEC':['s .42 .88 .09 .05','slot .18 .05 .08',.8,'mitsubishi','h .1 .92 .13 .04 a'],
 'Carisma 1.6':['o .42 .9 .12 .03','split .3 .08 .04',.4,'mitsubishi','v .62 .93 .2 .02 a w'],
 'Shogun 3.2 DI-D':['z .46 .92 .14 .03','bars .44 .14 .03 c',.5,'mitsubishi','v .76 .95 .34 .0 c']},
'Ford': {
 'Puma 1.7':['t .42 .86 .17 .0','slot .2 .05 .1',.7,'ford','v .66 .9 .19 .02 a w'],
 'Focus ST170':['z .42 .92 .14 .01','mesh .28 .08 .04',.8,'ford','t .76 .95 .42 -.06 w'],
 'Ka 1.3':['o .44 .84 .15 .02','none 0 0 0',.7,'ford','v .7 .9 .2 .03 a'],
 'Ka Mk1':['o .44 .84 .15 .02','none 0 0 0',.6,'ford','v .7 .9 .2 .03 a w'],
 'Fiesta 1.25 3dr':['t .46 .9 .15 .01','bars .3 .07 .05 c',.5,'ford','t .76 .95 .36 -.04 a w'],
 'Fiesta 1.0 EcoBoost':['a .44 .92 .16 -.01','slot .26 .06 .04',.9,'ford','t .7 .94 .26 .0 c'],
 'Mondeo ST200':['o .4 .88 .12 .03','mesh .3 .09 .04 c',.8,'ford','h .48 .92 .16 .02 a w'],
 'Escort 1.3 LX':['o .42 .86 .11 .04','slot .3 .07 .06 c',.4,'ford','h .5 .92 .17 .02 a w'],
 'P100 Pickup':['r .46 .9 .14 .04','bars .44 .11 .05',.3,'ford','v .74 .92 .2 .1 a']},
'Renault': {
 'Twingo 1.2':['o .46 .82 .14 .03','slot .26 .06 .08',.4,'renault','v .66 .9 .24 .02 a'],
 '19 16v':['r .42 .9 .11 .04','split .34 .07 .05',.7,'renault','h .3 .93 .16 .02 a'],
 'Laguna 2.0 16v':['a .38 .9 .11 .03','split .28 .08 .05',.4,'renault','h .46 .93 .15 .02 a w'],
 'Laguna 3.0 V6':['z .42 .92 .13 .01','split .32 .09 .04 c',.6,'renault','h .5 .94 .16 .01 c'],
 'Megane 1.6 RXT':['a .4 .88 .12 .02','split .28 .08 .05',.4,'renault','v .66 .93 .24 .01 a w']},
'Mini': {'Cooper D R50':['o .48 .84 .2 .0 c','bars .38 .14 .06 c',.6,'mini','v .66 .9 .26 .02 c']},
'Kia': {
 'Picanto 1.0':['o .46 .88 .15 .01','mesh .3 .08 .05 c',.4,'K','v .72 .94 .3 .0 w'],
 'Rio 1.1 CRDi':['z .4 .9 .13 .01','mesh .3 .07 .04 c',.6,'K','t .7 .94 .3 -.02 c']},
'Volvo': {'940 Turbo':['r .4 .92 .14 .03 c','vee .34 .15 .03 c',.5,'volvo','h .42 .93 .2 .0 a w']},
'Alfa Romeo': {'GTV 2.0 Twin Spark':['dd .4 .86 .08 .05','shield .14 .22 .02 c',.8,'alfa','s .0 .92 .09 .05 ']},
'Fiat': {
 'Stilo Abarth 2.4':['z .42 .9 .14 .01','bars .28 .09 .05',.8,'FIAT','v .72 .94 .36 .0 c'],
 'Punto HGT':['z .46 .9 .11 .03','none 0 0 0',.8,'FIAT','t .76 .95 .44 -.08 a w'],
 'Grande Punto Abarth':['t .44 .9 .17 -.01','mesh .26 .09 .06',.9,'FIAT','t .72 .95 .34 -.03 c'],
 'Seicento 1.1':['o .46 .86 .13 .02','slot .26 .06 .07',.5,'FIAT','v .72 .94 .3 .0 a w'],
 'Panda 750':['r .5 .88 .13 .04','slot .42 .1 .04 c',.2,'FIAT','v .72 .92 .26 .03 a w'],
 '126':['d .52 .8 .15 .05 c','none 0 0 0',.3,'FIAT','h .52 .88 .12 .06 a'],
 'Multipla 1.9 JTD':['o .5 .84 .12 .03 c','slot .34 .07 .08',.5,'FIAT','v .76 .94 .34 -.02 a w']},
'Suzuki': {
 'Swift Sport':['t .46 .9 .17 .0','mesh .34 .08 .08',.9,'S','v .7 .94 .28 .0 w'],
 'Swift 1.2 SZ2':['t .46 .9 .16 .0','slot .28 .06 .06',.5,'S','v .7 .94 .28 .0 c'],
 'Ignis Sport':['r .42 .9 .12 .03','mesh .34 .09 .04',.8,'S','v .7 .94 .28 .02 c'],
 'Alto 0.6':['r .46 .9 .11 .05','slot .34 .05 .07',.3,'S','h .5 .92 .15 .05 a w'],
 'SJ410':['d .46 .74 .16 .03 c','bars .34 .17 .03',0,'S','h .48 .86 .11 .2 a'],
 'SJ413 Samurai':['r .48 .8 .14 .03 c','bars .38 .15 .03 c',0,'S','h .48 .86 .11 .2 a w'],
 'Vitara 1.6':['r .46 .9 .12 .04','bars .4 .1 .04',.4,'S','h .56 .92 .13 .18 a'],
 'Carry Kei Truck':['r .5 .84 .13 .12','slot .34 .06 .15',0,'S','h .46 .86 .11 .14 a w']},
'SEAT': {
 'Ibiza Cupra 1.8T 156':['o .42 .88 .12 .03','mesh .28 .08 .05',.8,'SEAT','v .66 .93 .24 .01 w'],
 'Ibiza 1.0 Reference':['a .4 .9 .14 .01','split .28 .09 .04 c',.4,'SEAT','o .6 .92 .17 .02'],
 'Supercopa Mk3':['o .42 .88 .12 .03','mesh .32 .09 .04',.9,'SEAT','v .66 .93 .24 .01 '],
 'Arosa 1.0':['o .48 .86 .14 .02','slot .3 .07 .06',.3,'SEAT','v .7 .93 .28 .0 a w']},
'Nissan': {
 'Micra K12 1.2':['o .48 .84 .22 -.03','slot .26 .06 .1 c',.4,'NISSAN','v .72 .92 .3 -.02 c'],
 'Primera 1.8 SE':['o .42 .9 .12 .02','bars .28 .1 .03 c',.4,'NISSAN','h .42 .93 .16 .02 a w'],
 'Terrano II 2.7 TDi':['r .46 .9 .13 .04','bars .42 .12 .04 c',.3,'NISSAN','v .76 .95 .34 .02 a w'],
 'Cube 1.3':['r .52 .9 .14 .03','slot .46 .1 .04 c',.3,'NISSAN','v .72 .92 .3 .02 c']},
'Volkswagen': {
 'Polo GTI 1.8T':['dd .4 .88 .12 .03','mesh .34 .1 .03 c',.8,'vw','v .68 .93 .28 .0 w'],
 'Beetle 1.8T':['d .5 .82 .2 .0','none 0 0 0',.6,'vw','o .56 .84 .2 .02'],
 'New Beetle 2.0':['d .5 .82 .2 .0','none 0 0 0',.4,'vw','o .56 .84 .2 .02 a'],
 'Lupo 1.0':['d .5 .82 .17 .01 c','slot .24 .05 .07',.4,'vw','o .62 .86 .18 .03 a'],
 'Fox 1.2':['o .46 .88 .15 .01','slot .34 .06 .06',.4,'vw','v .7 .94 .32 .0 a w']},
'Daewoo': {'Matiz 0.8':['t .5 .86 .2 .0','slot .2 .06 .08',.5,'D','t .74 .93 .34 -.03 a w']},
'Daihatsu': {'Charade 1.0':['t .46 .9 .16 .0','mesh .3 .07 .05 c',.4,'D','v .72 .94 .3 .0 w']},
'Lada': {
 'Niva 1600':['d .5 .78 .16 .04 c','bars .9 .18 .03',0,'LADA','v .7 .9 .26 .04 a w'],
 '1200 S':['dd .38 .92 .13 .04 c','bars .34 .14 .04 c',0,'LADA','v .62 .92 .18 .02 a w']},
'Austin': {
 'Allegro 1.1':['r .46 .84 .14 .04 c','bars .4 .13 .05 c',0,'A','v .68 .9 .2 .04 a'],
 'Metro 1.3':['r .46 .88 .13 .04 c','slot .4 .08 .05',.3,'A','v .66 .92 .22 .02 a w'],
 'Maxi 1750':['d .58 .84 .16 .03 c','bars .52 .15 .03 c',0,'A','v .72 .92 .24 .03 a w'],
 'Princess 2200':['dd .4 .86 .12 .05 c','bars .34 .1 .06 c',0,'A','h .48 .9 .15 .03 a w']},
'Lancia': {'Thema 2.0 Turbo':['r .38 .92 .11 .04 c','bars .32 .11 .04 c',.5,'LANCIA','h .3 .93 .15 .02 a']},
'Hyundai': {'Santa Fe 2.2 CRDi':['a .42 .92 .16 .0','bars .34 .11 .04 c',.5,'H','v .74 .95 .28 .0 c']},
'Jeep': {'Cherokee XJ 4.0':['r .52 .86 .13 .03 c','v7 .46 .14 .02 c',0,'Jeep','v .78 .94 .34 .0 a w']},
'Isuzu': {'Trooper 3.0 DTi':['r .46 .92 .15 .03','bars .42 .14 .03 c',.4,'ISUZU','v .76 .95 .3 .06 a w']},
'Bedford': {'Rascal Van':['r .52 .86 .13 .12','slot .42 .07 .13',0,'B','v .76 .94 .26 .12 a w']},
'Triumph': {'Herald 1200':['d .6 .88 .17 .02 c','bars .54 .15 .03 c',0,'T','v .66 .86 .2 .03 a']},
'Hillman': {'Imp':['d .52 .8 .17 .03 c','none 0 0 0',0,'H','v .66 .9 .14 .05 a']},
'Yugo': {'45':['r .48 .9 .12 .04','slot .44 .09 .05',.2,'YUGO','h .5 .9 .14 .05 a w']},
'Trabant': {'601':['d .54 .84 .18 .03 c','bars .46 .1 .07 c',0,'S','v .72 .9 .2 .04 a']},
'Wartburg': {'353':['r .48 .88 .14 .03 c','bars .46 .14 .03 c',0,'W','v .72 .92 .22 .02 a']},
'Moskvich': {'412':['r .5 .86 .12 .05 c','bars .48 .13 .045 c',0,'M','v .7 .92 .2 .03 a w']},
'Chrysler': {
 'PT Cruiser 2.0':['o .48 .84 .2 .0','bars .24 .2 .02 c',.6,'C','t .76 .94 .3 .0 a w'],
 '300C 3.0 CRD':['r .44 .92 .15 .01','mesh .36 .2 -.01 c',.5,'C','v .74 .94 .24 .0 c'],
 'Crossfire 3.2':['o .48 .86 .13 .04','bars .26 .1 .06 c',.8,'C','s .28 .9 .08 .04 ']}
};

const RED = '#b80f18', AMB = '#ee8a12', WHT = '#dfe3e6';
const ring = (cx, cy, rx, ry, n = 22) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

function lampShapes(code, half) {
  const [shape, a, b, hh, tt, ...f] = code.split(' '), x0 = a * half, x1 = b * half, h = +hh, top = -+tt, bot = top - h, mx = (x0 + x1) / 2, my = (top + bot) / 2, w = x1 - x0;
  const o = { rim: f.includes('c') ? 'chrome' : 'black', proj: [[x0 + w * .34, my, h * .26], [x0 + w * .68, my, h * .29]] };
  if (shape === 'd') { const r = Math.min(w / 2, h / 2); return [{ p: ring(mx, my, r, r), rim: o.rim, ribs: true, proj: [[mx, my, r * .55]] }]; }
  if (shape === 'dd') { const r = Math.min(w / 4.1, h / 2); return [x0 + r, x1 - r].map(cx => ({ p: ring(cx, my, r, r), rim: o.rim, proj: [[cx, my, r * .62]] })); }
  if (shape === 'o') return [{ p: ring(mx, my, w / 2, h / 2), ...o }];
  if (shape === 'r') return [{ p: [[x0, top], [x1, top], [x1, bot], [x0, bot]], r: Math.min(.03, h / 4), ribs: f.includes('c'), ...o, proj: [[x0 + w * .3, my, h * .28], [x0 + w * .68, my, h * .28]] }];
  if (shape === 'a') return [{ p: [[x0, my - h * .25], [x0 + w * .45, top - h * .15], [x1, top + h * .2], [x1 - w * .05, my - h * .1], [x0 + w * .6, bot], [x0 + w * .1, bot + h * .1]], r: .03, ...o }];
  if (shape === 't') return [{ p: [[x0, bot + h * .25], [x0 + w * .25, my + h * .1], [x0 + w * .75, top + h * .2], [x1, top + h * .05], [x1 - w * .02, bot + h * .35], [x0 + w * .55, bot]], r: .04, ...o }];
  if (shape === 's') return [{ p: [[x0, top - h * .15], [x1, top], [x1, bot + h * .25], [x0, bot]], r: .015, ...o, proj: [[x0 + w * .35, my, h * .32], [x0 + w * .72, my, h * .32]] }];
  return [{ p: [[x0, my], [x0 + w * .2, top - h * .1], [x1, top + h * .15], [x1 - w * .08, bot + h * .2], [x0 + w * .35, bot]], r: .015, ...o }];
}
function grille(code, half) {
  const [kind, ww, hh, tt, c] = code.split(' '), w = ww * half, h = +hh, top = -+tt, bot = top - h, rim = c ? 'chrome' : 'black';
  const trap = k => [[0, top], [w, top], [w * k, bot], [0, bot]];
  if (kind === 'none') return { p: [[0, 0], [.001, 0], [.001, -.001]], base: 'paint' };
  if (kind === 'slot') return { p: [[0, top], [w, top], [w * .82, bot], [0, bot]], fill: 'h', n: 1, rim, frame: .012 };
  if (kind === 'bars') return { p: trap(.88), fill: 'h', n: 4, rim, frame: .018 };
  if (kind === 'mesh') return { p: trap(.82), fill: 'mesh', rim, frame: .018 };
  if (kind === 'v7') return { p: trap(.98), fill: 'v', n: 7, rim, frame: .016 };
  if (kind === 'kid') return { p: [[.018, top], [w * .62, top + .012], [w, top - h * .25], [w * .9, bot], [.05, bot], [.018, bot + h * .3]], fill: 'v', n: 7, rim: 'chrome', frame: .02, pair: 1 };
  if (kind === 'merc') return { p: trap(.9), fill: 'h', n: 5, rim: 'chrome', frame: .026, vbar: true };
  if (kind === 'shield') return { p: [[0, top], [w, top - h * .12], [w * .3, bot], [0, bot - .02]], fill: 'h', n: 6, rim: 'chrome', frame: .02 };
  if (kind === 'vee') return { p: [[0, top], [w, top], [w * .6, bot], [0, bot - .02]], fill: 'v', n: 6, rim: 'chrome', frame: .022, vbar: true };
  return { p: [[.035, top], [w, top], [w * .9, bot], [.035, bot]], fill: 'h', n: 2, rim, frame: .014, pair: 1 };     // split
}
function tails(code, half) {
  const [shape, a, b, hh, tt, ...f] = code.split(' '), x0 = a * half, x1 = b * half, h = +hh, top = -+tt, bot = top - h, mx = (x0 + x1) / 2, my = (top + bot) / 2, w = x1 - x0;
  const clear = f.includes('c'), bands = [];
  if (f.includes('a')) bands.push([AMB, top - h * .34, top - .005]);
  if (f.includes('w')) bands.push([WHT, bot + h * .02, bot + h * .3]);
  const o = { c: clear ? '#c9ced4' : RED, bands, ribs: f.includes('ribs') ? 5 : 0, r: .025 };
  if (clear) o.circles = [[mx, top - h * .28, Math.min(w, h) * .24, '#c4121a'], [mx, bot + h * .26, Math.min(w, h) * .2, '#e8e9ec']];
  if (shape === 'o') { const r = Math.min(w / 2, h / 2); return [{ ...o, p: ring(mx, my, r, r), bands: [], circles: [[mx, my, r * .66, f.includes('a') ? AMB : clear ? '#c4121a' : '#e01c25'], [mx, my, r * .3, f.includes('w') || clear ? WHT : '#8a0d14']] }]; }
  if (shape === 's') return [{ ...o, p: [[x0 || .001, top], [x1, top], [x1 - .02, bot], [x0 || .001, bot]], r: .02 }];
  if (shape === 't') return [{ ...o, p: [[x0 + w * .25, top], [x1, top - h * .06], [x1, bot], [x0, bot + h * .08]], r: .035 }];
  if (shape === 'v') return [{ ...o, p: [[x0 + w * .12, top], [x1, top], [x1, bot], [x0, bot]], r: .03 }];
  return [{ ...o, p: [[x0 || .001, top - h * .08], [x1, top], [x1 - w * .03, bot], [x0 || .001, bot + h * .1]], r: .03 }];
}

export function cheapFace(car, half) {
  const row = T[car.make]?.[car.model]; if (!row) return null;
  const [lamp, g, intake, badge, tail] = row, n = +intake;
  const gg = g.split(' '), badgeY = gg[0] === 'none' ? -.09 : -(+gg[3]) - gg[2] / 2;
  const front = {
    l: lampShapes(lamp, half), g: grille(g, half), b: [badge, badgeY, .048],
    i: n ? [[[0, -.3], [half * (.3 + n * .3), -.3], [half * (.24 + n * .24), -.3 - .06 - n * .08], [0, -.3 - .06 - n * .08]]] : [],
    m: n >= .7 ? [ring(half * .7, -.37, .07, .045)] : [], lip: n >= .8
  };
  return { front, rear: { t: tails(tail, half), b: [badge, -.05, .042] }, tailStrip: tail.startsWith('s .0') };
}
export const CHEAP_KEYS = () => Object.entries(T).flatMap(([m, o]) => Object.keys(o).map(k => `${m}|${k}`));
