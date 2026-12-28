// PISTONWAVE blueprints: one line per car.
// model | profile length width height wheelbase(cm) headlamps grille tail-lamps exhausts [details]
export const BLUEPRINTS = {
'BMW': `
2002 Turbo|sedA 422 162 141 250 a K 1 1 D2 wl A S G
M1|wedgeR 436 182 114 256 i K 3 2 si vl engine
M3 E30 Sport Evolution|sedA 435 168 137 256 b K X 2 D2 wb A B
M3 E36|cpeN 443 171 134 270 f KE 3 4 D2 wl
M3 E46|cpeN 449 178 137 273 f KE 5 4 D2 vp sg
M3 CSL E46|cpeN 449 178 136 273 f KE 5 4 D2 wd sg
M5 E39|sedS 478 180 144 283 f KE 3 4
1M Coupe E82|cpeN 438 180 142 266 f KE 5 4 D2 wd A
528i Touring E39|estM 481 180 144 283 f KE 3 2 RL
Z3 1.9|rdM 402 169 129 245 e K 3 2 sg
M5 E34|sedA 472 175 139 276 b K 3 4
840Ci|cpeF 478 185 134 268 i K 3 2 D2
M5 E60|sedM 486 185 147 289 g KW 5 4
M4 F82|cpeN 467 187 138 281 g KW 5 4 D2 wl vp sg
Z8 E52|rdC 440 183 132 251 g KW 6 2 sg
M2 Competition F87|cpeN 446 185 141 269 f KW 5 4 D2 wl A
3.0 CSL|cpeN 466 173 137 263 b K 3 2 D2 wg A S G
M635 CSi|cpeN 476 173 135 263 b K 3 2 D2 wl
M3 E46 GTR Homologation|cpeN 449 178 136 273 f KE 5 4 D2 wg vt
M5 F10|sedM 491 189 146 296 g KW 5 4
M5 Competition F90|sedM 496 190 147 298 g KW 5 4 C
M8 Competition Gran Coupe|sedF 508 194 140 303 h KW 6 4
i4 M50|sedF 478 185 145 286 h KT 6 0
M2 CS|cpeN 446 187 140 269 f KW 5 4 D2 wd vs A
M3 Competition G80|sedM 479 190 144 286 g KT 6 4 C vp
M4 CSL|cpeF 479 189 138 286 h KT 5 4 D2 wd vt C
M5 CS F90|sedM 498 190 146 298 g KW 5 4
850 CSi|cpeF 478 185 134 268 i K 3 4 D2
Z8|rdC 440 183 132 251 g KW 6 2 sg
Z4 M Roadster E89|rdM 424 179 129 250 g KW 5 4 sg
X5 M Competition F95|suvM 494 202 175 297 g KW 5 4 K
XM Label Red|suvM 511 200 176 311 q KT 6 4 K
M3 Competition Touring G81|estM 479 190 144 286 g KT 6 4 RL vp
2 Series 220i Active Tourer|hatM 439 182 158 267 h KT 6 2
`,
'Mercedes-Benz': `
300SL Gullwing|longGT 452 179 130 240 a MS 3 2 vp sg G
AMG Hammer 6.0|sedA 474 174 141 280 d ME X 2 B
190E 2.5-16 Evo II|sedA 456 172 134 266 d ME X 2 wb A K
500E W124|sedA 476 180 141 280 d ME X 2 A B
CLK GTR|proto 486 195 116 267 k MS 1 2 si wg vt engine
C63 AMG Black Series W204|cpeN 477 188 139 276 g MS 6 4 D2 wd vt A
SLS AMG Black Series|longGT 464 194 126 268 g MP 6 4 wg vt sg
AMG GT R|longGT 455 201 128 263 g MP 6 4 wg sg
230E W124|sedA 474 174 143 280 d ME X 1 B
SLK 230 Kompressor|rdM 399 171 129 240 e MS 3 2 vp
C36 AMG W202|sedS 449 172 141 269 e ME X 2
560SEC W126|cpeN 494 183 141 285 d ME X 2 D2 K G
S55 AMG W220|sedS 516 186 144 309 e MS 3 4
C63 S AMG Coupe W205|cpeF 475 188 140 284 g MP 6 4 D2 wl vp
350SL R107|rdC 439 179 130 246 d MS X 2 G
CLK 55 AMG|cpeN 457 172 137 269 u MS 3 4 D2
SL 55 AMG R230|rdM 454 183 130 256 e MS 3 4 sg
E55 AMG W210|sedS 482 180 144 283 u MS 3 4
C55 AMG W203|sedS 453 173 141 272 e MS 3 4
G55 AMG W463|suvB 466 181 193 285 a MS 7 2 A Z RL
E63 AMG Estate W212|estM 490 190 150 287 g MS 6 4 RL
S65 AMG W222|sedL 528 190 149 317 g MS 4 4
AMG GT Black Series|longGT 458 196 128 263 g MP 6 4 wg vt sg
A45 AMG W176|hatM 436 178 142 270 g MS 6 4 wr vs
A45 S AMG W177|hatM 445 185 141 273 h MP 6 4 wg
GLE 63 S AMG|suvC 494 201 172 299 g MP 6 4 K
SL 500 R129|rdM 447 181 130 251 d MS X 2 sg
SLK 32 AMG R170|rdM 401 171 128 240 e MS 3 2 vp
CLA 45 AMG S|sedF 469 186 140 273 h MP 6 4 wd
S600 W220 V12|sedS 516 186 144 309 e ME 3 4 G
EQS 53 AMG 4MATIC+|sedF 522 193 151 321 h N 4 0
Sprinter 311 CDI|van 592 193 260 355 c ME 7 1 BL B
CLA 200|sedF 469 183 144 273 h MS 6 2
`,
'Audi': `
Quattro 10V|cpeH 440 172 134 252 c FO 4 2 D2 wl A B
Sport Quattro S1|cpeN 416 186 134 220 c FO 4 2 D2 wl vl A
RS2 Avant|estA 451 169 139 261 e FO 3 2 RL A
RS4 B5|estM 452 180 139 261 e F 3 2 RL A
RS6 C5|sedS 486 185 143 276 e F 3 2 A
R8 V10 Plus|midS 444 194 124 265 g F 6 4 sb engine wd
RS3 8V Sportback|hatM 433 180 141 263 g F 6 2 wr
A6 4.2 Quattro C5|sedS 480 181 145 276 e F 3 2
S4 B5|sedS 448 173 141 261 e F 3 4
RS4 B7 Avant|estM 459 182 141 265 g F 3 2 RL A
S2 Coupe|cpeH 440 172 138 255 h FO 4 2 D2
RS6 C5 Plus|sedS 486 185 143 276 e F 3 2 A
RS6 C8 Avant|estM 500 195 146 293 h F 4 2 RL A K
Sport Quattro|cpeN 416 180 134 220 c FO 4 2 D2 vl A wl
RS4 B5 Avant|estM 452 180 139 261 e F 3 2 RL A
RS6 C5 Avant|estM 486 185 143 276 e F 3 2 RL A
RS6 C8 Avant 630|estM 500 195 146 293 h F 4 2 RL A K
R8 4.2 FSI V8|midS 443 190 125 265 g F 6 4 sb engine
TT RS 8S Coupe|cpeF 419 183 134 250 g F 6 2 D2 wb
RS3 Sedan 8Y|sedM 454 185 141 263 g F 6 2 wl
e-tron GT RS|sedF 499 196 139 290 h F 4 0
RS Q8|suvC 501 200 169 300 g F 4 2 K
A1 1.4 TFSI|hatM 395 174 142 247 g F 3 1 D2 C
A3 1.6 TDI|hatM 429 177 142 258 g F 3 1
80 Quattro 2.0|sedS 448 169 140 255 c FO 4 1
Q3 Sportback 35 TFSI|suvC 450 184 157 268 g F 6 0 K
`,
'Volkswagen': `
Beetle 1300|beetle 408 155 150 240 a N 1 2 G
Golf GTI Mk1|hatA 382 163 139 240 a S 3 1 D2 B
Golf GTI Mk2 16V|hatA 399 168 140 248 b S 3 2 D2 A K
Corrado VR6|cpeH 405 167 132 247 c S 3 2 D2 wl
Golf R32 Mk4|hatS 415 174 143 251 e S O 2 D2 wr
Phaeton W12|sedS 506 190 145 288 e S 3 4 G
Golf R Mk7|hatM 428 179 144 263 g S 6 4 D2 wr
Golf GTI Mk6 Edition 35|hatM 421 178 144 258 g S 3 2 D2 wr
Golf VR6 Mk3|hatS 402 171 141 247 e S 3 2 D2
Scirocco R|cpeH 426 182 139 258 g S 6 2 D2 wr
Golf Mk1 GTI 1.6|hatA 382 163 139 240 a S 3 1 D2 B
Golf Mk2 GTI 16v|hatA 399 168 140 248 b S 3 2 D2 K
Golf Mk4 R32|hatS 415 174 143 251 e S O 2 D2 wr
Golf GTI TCR|hatM 427 180 143 263 g S 6 2 wr si
Scirocco R 2.0 TSI|cpeH 426 182 139 258 g S 6 2 D2 wr
Polo GTI 1.8T|hatS 390 165 145 246 u S 3 1 D2
Polo GTI 2.0 TSI|hatM 407 175 143 255 h S 6 2
Up! GTI|hatT 360 164 148 242 h S 7 1 D2 S C
Corrado VR6 2.9|cpeH 405 167 132 247 c S 3 2 D2 wl
Beetle 1.8T|beetle 408 173 150 251 u N O 2
Touareg R 4.2 V8|suvM 475 193 170 285 e S 3 4 K
T-Roc R|suvC 423 182 156 259 q S 6 4 K C
Touareg V10 TDI|suvM 475 193 173 285 e S 3 2 K
ID.3 Pro S|hatM 426 181 157 277 h N 6 0 C
Lupo 1.0|hatT 353 164 146 232 u S O 1 D2
Polo 1.0 TSI Trendline|hatM 405 175 146 255 g S 3 1
Passat B8 2.0 BiTDI|estM 477 183 150 279 g S 6 2 RL
`,
'Porsche': `
911 Carrera 2.7 RS|p911 415 165 132 227 j I 4 2 wd S G
930 Turbo 3.3|p911 429 178 131 227 j I 4 2 wh A B
959|p911 426 184 128 227 j I 4 2 wo A si vl
968 Club Sport|cpeF 432 174 126 240 i I 3 2 D2 wl
911 GT3 996|p911 443 177 127 235 e I 3 2 wg
911 GT2 996|p911 445 183 128 235 e Q 3 2 wg vt
Carrera GT|midS 461 192 117 273 r I 6 2 si engine vl wd
918 Spyder|midS 464 194 117 273 r I 4 2 si engine wd
911 GT3 RS 991.2|p911 456 188 130 245 j Q 4 c wg vt sn
928 GT|cpeF 452 189 128 250 r I 3 2 D2
911 Turbo 993|p911 426 180 129 227 j I 4 4 wh A
Cayman R 987|cayman 435 180 128 241 k I 3 c si wd
911 GT3 RS 997.1|p911 446 185 128 236 j I 3 c wg
911 SC 3.0 Targa|p911 429 165 132 227 j I 4 2 B
914 2.0|rdW 398 165 123 245 i I 3 1 B
924 2.0|cpeH 421 169 127 240 i I X 1 D2
944 Turbo|cpeH 423 174 128 240 i I X 2 D2 wd A
944 S2 Cabriolet|rdM 423 174 128 240 i I X 2 A
928 GTS|cpeF 452 189 128 250 r I 4 2 D2 wd
911 SC Targa 3.0|p911 429 165 132 227 j I 4 1 B
911 RS America 964|p911 425 165 131 227 j I 4 2 wd
911 GT3 RS 997|p911 446 185 128 236 j I 3 c wg
911 Speedster 964|rdM 425 165 122 227 j I 4 2
Cayman S 987|cayman 434 180 131 242 k I 3 c si
Cayman GT4 981|cayman 444 182 127 248 k Q 3 c si wg
911 GT2 RS 991|p911 455 188 130 245 j Q 4 2 wg vt sn
911 R 991|p911 449 185 129 246 j I 4 c S
718 Cayman GT4 RS|cayman 446 182 126 248 g Q 4 2 si wg vn
911 GT3 992|p911 457 185 128 246 j Q 4 c wg vt
Cayenne Turbo S|suvM 479 193 170 286 e I 3 4 K
Taycan Turbo S|sedF 496 197 138 290 m I 4 0
Taycan GTS Sport Turismo|estM 496 197 141 290 m I 4 0 RL K
911 Turbo S 992|p911 454 190 130 245 j Q 4 4 wd si
`,
'Ferrari': `
250 GTO|longGT 433 160 121 240 r O 1 4 wd v3 sg
288 GTO|midC 429 191 112 245 i O 2 4 si A wd
F40|wedgeR 436 197 112 245 i W 2 c si wf vn engine
F50|midS 448 199 112 258 r O 2 4 si w5 vf engine
Enzo|proto 470 204 115 265 k Q 2 4 si vt wd engine
458 Speciale|midS 457 195 120 265 m Q 2 c si engine wd
LaFerrari|proto 470 199 112 265 m Q 2 c si vt wd engine
F12tdf|longGT 466 196 127 272 g Q 2 4 sg wd
Testarossa|wedgeR 449 198 113 255 i W T 4 st engine
F355 Berlinetta|midC 425 190 117 245 i W 2 4 si wl engine
328 GTB|midC 429 173 113 235 i O 2 4 si
SF90 Stradale|midS 471 197 119 265 m Q 6 2 si engine wd
308 GTB|midC 423 172 112 234 i W 2 4 si B
328 GTS|midC 429 173 113 235 i O 2 4 si
348 tb|midC 423 189 117 245 i W T 4 st engine
360 Modena|midS 448 192 121 260 e W 2 4 si engine
360 Challenge Stradale|midS 448 192 120 260 e Q 2 4 si S engine
456M GT|longGT 476 192 130 260 i O 2 4
F430 Scuderia|midS 451 192 120 260 e Q 2 4 si S engine wl
488 Pista|midS 461 198 121 265 g Q 2 4 si S engine wd
F8 Tributo|midS 461 198 121 265 g Q 2 4 si engine wl
F8 Spider|rdW 461 198 121 265 g Q 2 4 si engine
Roma|longGT 466 197 130 267 h MP 9 4
812 GTS|rdM 466 197 128 272 g Q 2 4 sg
Monza SP2|rdM 466 200 116 272 h Q 4 4 NS
296 GTB|midS 457 196 119 260 h Q 4 c si engine
Purosangue|suvC 497 203 159 302 q Q 2 4 K
Daytona SP3|proto 469 205 114 265 h Q T 2 si engine S
Portofino M|rdM 459 194 132 267 g Q 2 4
`,
'Lamborghini': `
Miura SV|midC 439 178 105 250 r W 3 4 si vl engine S
Countach LP400|wedge 414 189 107 245 i N 3 4 sd engine
Diablo SV|wedge 446 204 111 265 i Q 9 4 sd wg vt
Murciélago LP670-4 SV|wedge 470 206 114 267 g Q 9 c si wg engine
Sesto Elemento|wedge 458 205 114 260 m Q 9 c si engine vl
Aventador SVJ|wedge 494 210 114 270 m Q 9 c si wg engine
Huracán Performante|wedge 451 192 117 262 m Q 9 4 si wg engine
Countach 25th Anniversary|wedge 414 200 107 250 i N 3 4 st sd wg
Gallardo Superleggera|midS 430 190 116 256 g Q 3 4 si wg engine
LM002|pick 490 200 185 300 l J 3 2 A Z
Urraco P250|wedge 425 176 111 245 i N 3 4 engine vl
Jalpa 3500|wedgeR 433 188 114 245 i N 3 4 sd engine
Diablo VT|wedge 446 204 111 265 i Q 9 4 sd engine
Murciélago LP640|wedge 461 206 114 267 g Q 9 c si engine
Gallardo LP570-4 Superleggera|midS 439 190 117 256 g Q 9 4 si wg engine
Aventador LP750-4 SV|wedge 484 203 114 270 m Q 9 c si wg engine
Huracán STO|wedge 455 195 122 262 m Q 9 c si wg fin engine
Urus Performante|suvC 514 202 160 300 m Q 9 4 K wd
Sián FKP 37|wedge 498 210 113 270 m Q 9 c si engine wd
Centenario LP770-4|wedge 492 206 114 270 m Q 9 c si wg engine
Revuelto LP1015-4|wedge 495 203 116 278 m Q 9 c si engine wd
Urus 4.0 V8|suvC 511 202 164 300 m Q 9 4 K
`,
'Maserati': `
Ghibli SS|longGT 459 179 116 255 i O 3 4 G
Bora|wedgeR 434 173 113 260 i W 1 4 engine G
Merak SS|wedgeR 434 177 113 260 i W 1 4 engine G
MC12|proto 514 210 121 280 k O 1 4 si wg vs engine
Quattroporte V|sedS 505 190 144 306 e O 3 4 sg
GranTurismo MC Stradale|longGT 493 192 134 294 g O 6 4 D2 vt sg wd
Shamal|cpeN 410 185 130 240 c MS 3 4 D2 A wl
GranTurismo S|cpeF 488 185 135 294 g O 6 4 D2 sg
Biturbo Spyder|rdC 404 171 131 240 c ME 3 2
Ghibli Trofeo V8|sedM 497 195 146 300 g O 6 4 sg
MC20|midS 467 197 122 270 n O 6 2 si engine
GranTurismo Modena|longGT 496 196 135 293 g O 6 4 D2 sg
`,
'Alfa Romeo': `
Giulia Sprint GTA|cpeN 408 158 132 235 a A 1 1 D2 G
33 Stradale|midC 397 171 99 235 r A 1 4 si engine
Montreal|cpeF 422 167 121 235 b A 1 2 D2 vn sg
75 Twin Spark|sedA 433 166 140 251 c A X 2 K B
SZ Zagato|cpeH 406 173 130 251 l A 4 2 D2 wl
8C Competizione|longGT 438 189 134 265 e A 2 4
4C|midS 399 186 118 238 r A 1 2 si engine
Giulia Quadrifoglio|sedM 464 187 143 282 g A 6 4 vt sg
156 GTA|sedS 443 176 141 260 e A 3 2 sg
147 GTA|hatS 421 176 144 255 e A 3 2 D2 A
GTV 3.0 V6 Cup|cpeH 429 175 132 254 l A 4 2 D2 wg
155 V6 Ti|sedA 444 173 144 254 c A 3 2 A
Spider 3.2 V6|rdW 430 178 132 253 l A 4 2
Spider 105 1600|rdC 425 163 129 225 a A 1 1 G
GTV 2.0 Twin Spark|cpeH 429 175 132 254 l A 4 1 D2
GTV V6 3.0|cpeH 429 175 132 254 l A 4 2 D2 wl
147 GTA 3.2 V6|hatS 421 176 144 255 e A 3 2 D2 A
156 GTA 3.2 V6|sedS 443 176 141 260 e A 3 2 sg
Brera 3.2 V6 Q4|cpeH 441 183 137 253 m A 6 4 D2
33 1.7 16v|hatA 408 161 135 247 c A X 1 B
MiTo QV 1.4 Turbo|hatM 406 172 144 251 u A 6 2 D2
Giulietta QV|hatM 435 180 146 263 e A 6 2 wr
75 Turbo|sedA 433 166 135 251 c A X 1 wl K B
GTV6 2.5|cpeH 426 166 133 240 l A 3 2 D2 vp
Giulia GTA|sedM 464 192 141 282 g A 6 c vt wg sg
Tonale PHEV Q4|suvM 453 184 160 264 h A 6 0 K
`,
'McLaren': `
F1|midS 429 182 114 272 r I 2 4 si engine vs
F1 LM|midS 437 182 112 272 r I 2 4 si wg vs
SLR|longGT 466 191 126 270 k MS 3 4 sg vt
MP4-12C|midS 451 191 120 267 m I B 2 si engine
P1|proto 459 195 119 267 n Q B c si wg vl
720S|midS 454 193 120 267 n I B 2 si engine wd
Senna|proto 474 196 120 267 n Q B c si wg engine
650S Spider|rdW 451 191 120 267 m I B 2 si engine
600LT|midS 460 193 119 267 n I B 2 si wg engine
765LT|midS 460 193 119 267 n Q B c si wg engine
Artura|midS 454 198 119 264 n I B c si engine
570S Coupe|midS 453 195 120 267 n I B 2 si engine
570S Track Pack|midS 453 195 119 267 n I B 2 si wd engine
600LT Spider|rdW 460 193 119 267 n I B 2 si wg
720S Coupe|midS 454 193 120 267 n I B 2 si engine
720S Performance|midS 454 193 120 267 n I B 2 si engine wd
Senna GTR|proto 500 201 120 267 n Q B 2 si wg fin
Elva|rdW 461 194 108 267 n Q B c si NS
P1 GTR|proto 459 195 116 267 n Q B c si wg
GT|midS 468 193 121 267 n I B 2 si engine
`,
'Aston Martin': `
DB4 GT Zagato|longGT 427 166 127 236 r AS 1 2 vs G
DB5|longGT 457 168 134 249 a AS 1 2 vs sg G
V8 Vantage|muscle 466 183 133 261 a AS 3 2 D2 vp wd
Vanquish V12|longGT 467 192 132 269 e AS 3 2 sg
V12 Vantage|longGT 438 187 124 260 e AS 6 2 vl sg
One-77|longGT 460 201 122 279 t AS 6 4 sg vt
Vulcan|proto 480 206 119 279 t AS B 2 si wg
Valkyrie|proto 450 193 107 275 h AS B c si engine
DB11 AMR|longGT 475 195 129 281 t AS 6 2 sg vt
Vantage V550|muscle 475 194 133 261 e AS 2 4 D2 vp A
DB6 Volante|rdC 462 168 136 258 a AS 1 2 vs sg G
V8 Vantage (AM V8)|muscle 466 183 133 261 a AS 3 2 D2 vp wd
DB9|longGT 470 188 128 274 e AS 6 2 sg
DBS V12|longGT 472 191 128 274 e AS 6 2 sg vt
V12 Vantage S|longGT 439 187 125 260 e AS 6 2 sg vl
Vanquish S|longGT 473 191 129 274 e AS 6 2 sg wd
Rapide AMR|sedF 502 193 136 299 e AS 6 4 sg
Vantage AMR|longGT 447 194 127 270 h AS 4 4 sg
Valkyrie AMR Pro|proto 500 200 106 275 h AS B c si wg fin
DBX707|suvM 504 200 168 306 t AS 4 4 K
DB12|longGT 473 198 130 281 t AS 6 4 sg
Vantage V8|longGT 447 194 127 270 h AS 4 2 sg
`,
'Jaguar': `
E-Type Series 1|longGT 438 164 122 244 r O 1 2 vp G
XJR-15|proto 480 190 110 278 r O 2 2 si wg
XJ220|midS 493 222 115 264 i W 2 4 si wd engine
XKR|longGT 476 183 130 259 e O 3 2 vl sg
XKR-S|longGT 479 189 131 275 g W 6 4 sg wd
F-Type SVR|longGT 448 192 131 262 m Q 6 4 wg sg D2
XJ8 X308|sedL 502 180 134 287 b MS 3 2 G
S-Type R|sedS 488 182 142 291 b O 3 2
XJ6 X300|sedL 502 180 134 287 b ME 3 2 G
XJR X308|sedL 502 180 132 287 b MS 3 2
XJ-S V12|cpeN 476 179 126 259 d ME 3 2 D2 G
F-Type R Coupe|longGT 447 192 131 262 m Q 6 4 D2 sg
XF 5.0 V8 Portfolio|sedF 496 188 146 291 g MS 6 2
E-Type Series 1 3.8|rdC 445 166 122 244 r O 1 2 vp G
E-Type Series 3 V12|rdC 468 168 123 267 r C 3 4 G
XJ-S HE 5.3 V12|cpeN 476 179 126 259 d ME 3 2 D2 G
XJR 4.0 Supercharged|sedL 486 180 132 287 b MS 3 2
XKR 4.0 Coupe|longGT 476 183 130 259 e O 3 2 vl D2
XFR 5.0 V8|sedF 496 188 146 291 g MS 6 4 vt
F-Type SVR Convertible|rdM 448 192 131 262 m Q 6 4 wg sg
XE SV Project 8|sedM 471 195 142 284 g Q 6 4 wg vt A
F-Pace S 3.0 V6|suvC 473 194 167 287 g MS 6 4 K
S-Type R 4.2 V8|sedS 488 182 142 291 b O 3 2
XJ6 Series 3 4.2|sedL 496 177 137 287 l ME 3 2 G
F-Type P575|longGT 447 192 131 262 h Q 6 4 sg D2
`,
'Land Rover': `
Series I 80|pick 340 155 188 203 a J 1 1 Z B NS
Range Rover Classic|suvB 447 178 178 254 a J 7 2 D2 C B
Defender 90|suvB 399 179 197 236 a J 1 1 D2 A Z C B
Range Rover Sport SVR|suvR 488 207 178 292 h R 6 4 C K vs
Defender 110 V8|suvM 502 201 197 302 u J 7 4 Z K C
Range Rover P38 4.6 HSE|suvR 471 185 182 275 d J 7 2 C B
Discovery 1 V8|suvB 452 181 192 254 c J 7 2 D2 Z B RL
Defender 90 Td5|suvB 388 179 197 236 a J 1 1 D2 A Z C B
Range Rover Sport Supercharged|suvR 479 193 178 275 e R 3 4 C K vs
Defender 90 2.5 TDi|suvB 388 179 197 236 a J 1 1 D2 A Z C B
Discovery 1 3.9 V8|suvB 452 181 192 254 c J 7 2 D2 Z B RL
Range Rover Sport SVR (L461)|suvR 495 205 182 300 h R 6 4 C K
Range Rover 4.4 V8|suvR 495 192 186 288 s R 7 2 C K sg
Freelander 2 TD4|suvM 450 191 174 266 e R 7 1 K RL
Range Rover Velar SVAutobiography|suvC 480 203 166 287 h R 6 4 C K
Discovery 3 TDV6|suvB 484 191 188 288 s R 7 1 K RL
Range Rover Sport 2.7 TDV6|suvR 479 193 178 275 e R 3 2 C K
Defender 90 D240|suvM 432 201 197 259 u J 7 2 D2 Z K C
`,
'Lotus': `
Esprit Turbo|wedge 419 186 111 244 i N 3 2 sd wl
Esprit V8|wedgeR 437 188 115 244 i W 2 2 sd wg engine
Elise S1|rdW 373 170 120 230 e W 2 2 si
Exige S2|midC 379 173 116 230 k W 2 c si wg vt engine
Evora 400|midS 440 185 123 258 k Q 2 2 si wl engine
Emira V6|midS 441 190 123 258 m Q 6 2 si engine
Elise 111R|rdW 379 172 112 230 k W 2 c si
Exige V6 Cup|midC 405 180 115 237 k Q 2 c si wg vt engine
2-Eleven|rdW 379 172 110 230 k Q 2 c si wg NS
Exige S V6|midC 405 180 115 237 k Q 2 c si wg vt engine
Evora GT430|midS 439 185 123 258 k Q 2 2 si wg engine
Emira V6 First Edition|midS 441 190 123 258 m Q 6 2 si engine
Exige Sport 410|midC 408 180 113 237 k Q 2 c si wg engine
Evija|proto 446 200 112 270 h Q 4 0 si engine
Esprit Turbo SE|wedgeR 433 186 115 244 i W 3 2 sd wg engine
`,
'Ford': `
GT40 Mk II|midS 416 179 103 241 r O 1 4 si vt S engine
Capri RS3100|cpeF 427 170 130 256 l C 3 2 D2 wd B S
Sierra RS Cosworth|hatM 446 173 138 261 h W 3 2 D2 wb vt A K
Mustang Boss 302|muscle 466 182 128 274 l FU 8 2 D2 vs S G wl
Escort RS Cosworth|hatS 421 174 140 255 e W 3 2 D2 wb vt A
Focus RS Mk1|hatS 418 177 144 262 e Q 7 1 D2 wr A
Focus RS Mk2|hatM 440 184 148 264 t Q 3 2 D2 wg vl A
GT|midS 464 195 113 271 k W 1 c si vt S engine
Shelby GT350R|muscle 482 193 137 272 t HX 8 4 D2 wg vp S
Mustang Mach 1|muscle 481 182 128 274 l FU 8 2 D2 vs S G
Capri 2.8i Special|cpeH 437 170 132 256 l S 3 2 D2 wl B
Puma Racing|cpeH 398 171 131 245 e W 3 1 D2 A
Mondeo ST200|estM 468 175 145 270 e Q 7 2 RL
Focus RS500|hatM 440 184 147 264 t Q 3 2 D2 wg vl A
Mustang Shelby GT500|muscle 482 195 137 272 h Q 8 4 D2 wg vl S
Escort Mk1 Twin Cam|sedA 397 157 135 240 a S O 1 D2 G
Sierra Cosworth RS|hatM 446 173 138 261 h W 3 2 D2 wb vt A K
Sierra RS500 Cosworth|hatM 446 173 138 261 h W 3 2 D2 wb vt A K
RS200|midC 400 176 132 253 c W 3 2 D2 wg vs A engine
Focus RS Mk3|hatM 439 182 147 265 t HX 3 2 wg A
Fiesta ST Mk7|hatM 398 172 145 249 t HX 7 2 D2 wr
Fiesta ST Mk8|hatM 407 174 147 249 u HX 3 2 D2 wr
Puma 1.7|cpeH 398 167 131 245 e N 3 1 D2
Focus ST170|hatS 415 170 143 261 e Q 7 2 D2
Ka 1.3|hatT 362 164 141 245 e W 3 1 D2 B
Fiesta 1.25 3dr|hatT 392 168 143 249 e W 7 1 D2
GT40 Mk1|midS 402 178 103 241 r O 1 4 si vt engine
GT (Mk2)|proto 476 200 106 271 g Q 1 c si wg engine
Mustang Shelby GT500 S550|muscle 482 195 137 272 h Q 8 4 D2 wg vl S
Cortina Mk1 GT|sedA 427 159 144 249 a S 1 1 D2 G
Fiesta 1.0 EcoBoost|hatM 395 172 148 249 t HX 7 1
Focus ST Estate|estM 467 185 148 270 g HX 6 2 RL
Escort 1.3 LX|hatS 414 170 140 252 e S O 1
Transit Connect 1.8 TDCi|van 428 180 181 266 e W 7 1 BL B
Mustang Boss 429|muscle 475 182 128 274 l FU 8 2 D2 vs G
Puma ST|suvC 423 181 154 259 u HX 6 2 K wr
Galaxy 2.0 EcoBlue AWD|van 485 192 175 285 g HX 7 2 RL
`,
'Chevrolet': `
Corvette C2 Sting Ray|longGT 445 177 126 249 i N 1 2 vp sg G
Camaro Z/28|muscle 472 188 130 274 l FU 3 2 D2 S vs G wl
SS 396 Chevelle|muscle 500 193 134 285 l FU 3 2 D2 vs G
Corvette C4 ZR-1|cpeF 454 188 118 244 i N 2 4 D2 sg
Corvette C5 Z06|longGT 456 187 121 265 i N 2 4 sg
Corvette C7 Z06|longGT 449 193 123 271 t Q 9 c sg wd vs
Camaro ZL1 1LE|muscle 478 190 135 281 h HX 6 4 D2 wg vt
Corvette C8 Z06|midS 468 202 123 272 m Q 9 4 si wg engine
Corvette C6 Z06|longGT 446 193 124 269 e W 2 c sg vs wl
Corvette C6 ZR1|longGT 448 193 124 269 e W 2 c sg vp wd
Corvette C4 Z51|cpeF 448 180 119 244 i N 2 2 D2 sg
Corvette C3 ZR1|longGT 463 175 121 249 i FU 2 4 vp sg G
Corvette C8 Stingray|midS 463 193 123 272 m Q 9 4 si engine
Camaro SS 6.2 V8|muscle 484 192 136 285 e FU 3 2 D2 vp
Camaro ZL1|muscle 484 192 135 285 e FU 3 4 D2 wg vp
Camaro Z28|cpeF 491 188 130 257 e W 3 2 D2 wl
El Camino SS 454|pick 525 196 139 295 l FU 7 2 D2 vs G S
Nova SS 396|muscle 481 184 134 282 l FU 3 2 D2 G
Monte Carlo SS|cpeN 508 182 139 274 p MP X 2 D2
Chevelle SS454 LS6|muscle 501 193 134 285 l FU 3 2 D2 vs S G
`,
'Dodge': `
Charger R/T 440|muscle 528 195 135 297 l FU 4 2 D2 G
Challenger R/T Hemi|muscle 485 194 130 279 l FU 4 2 D2 vs G S
Viper RT/10|rdC 445 192 112 244 e W 3 2 sg vl
Viper GTS|longGT 449 192 119 244 e W 3 2 sg vl vs S
Viper SRT-10 ACR|longGT 446 191 121 251 k W 3 c sg vl wg
Viper ACR|longGT 446 194 125 251 m Q 9 c sg vl wg S
Challenger Hellcat Redeye|muscle 502 200 141 295 l FU 4 4 D2 vs A
Demon|muscle 502 200 145 295 l FU 4 4 D2 vs A
Neon SRT-4|sedS 443 171 141 267 e MP 3 c wb vs
Challenger SRT 392|muscle 502 192 145 295 l FU 4 4 D2 vs
Charger 500 440 Magnum|muscle 528 195 135 297 l FU 4 2 D2 G
Viper SRT10 ACR|longGT 446 191 121 251 k W 3 c sg vl wg
Challenger SRT Hellcat|muscle 502 192 145 295 l FU 4 4 D2 vt
Challenger SRT Demon|muscle 502 200 145 295 l FU 4 4 D2 vs A
Charger SRT Hellcat|sedM 510 190 148 305 g FU 4 4 vt wl
Challenger R/T Scat Pack|muscle 502 192 145 295 l FU 4 4 D2 vs
Durango SRT Hellcat|suvM 510 193 180 304 g MP 4 4 vt K RL
Charger SRT8|sedM 508 191 148 305 g MP 4 4 vs wl
Challenger SRT Jailbreak|muscle 502 200 141 295 l FU 4 4 D2 vs A
Charger Daytona 440|muscle 575 195 135 297 i N 4 2 D2 wg
`,
'Toyota': `
2000GT|longGT 418 160 116 233 r O 2 2 G
AE86 Corolla GT|cpeH 420 163 134 240 i S 3 1 D2 C B
MR2 SW20 Turbo|midC 418 170 124 240 i N 3 2 si wb engine
Supra Mk4 RZ|cpeF 451 181 127 255 e Q 2 1 D2 wo
Celica GT-Four ST205|cpeH 442 175 130 254 l W 2 2 D2 wb vs vl
GT86|cpeN 424 178 128 257 t TY 6 2 D2 sg
GR Supra A90|cpeF 438 186 129 247 t Q 6 2 D2 wd sn
GR Yaris|hatM 400 181 146 256 t Q 3 2 D2 A wr C
MR2 Mk1 AW11 SC|midC 395 167 124 232 i N X 2 si wl engine
Soarer 2.5 GT|cpeF 486 179 134 269 e W 4 2 D2
GR86 ZN8|cpeN 427 178 131 258 e TY 6 2 D2 wd sg
GR Corolla Circuit Edition|hatM 441 185 146 264 t Q 6 c A vl wr C
MR2 Roadster ZZW30|rdW 389 170 124 245 e N 2 2 si
GR Yaris RZ|hatM 400 181 146 256 t Q 3 2 D2 A wr C
GR Corolla Circuit|hatM 441 185 146 264 t Q 6 c A vl wr C
Celica GT-Four ST185|cpeH 443 175 130 253 i W 4 2 D2 wb vs vl
MR2 Mk1 AW11|midC 395 167 124 232 i N X 1 si wl engine
MR2 Mk2 Turbo SW20|midC 418 170 124 240 i N 3 2 si wb engine
MR2 Mk3 ZZW30|rdW 389 170 124 245 e N 2 1 si
AE86 Trueno GT-Apex|cpeH 418 163 134 240 i S 3 1 D2 C B
AE86 Levin GT-Apex|cpeH 420 163 134 240 c S 3 1 D2 C B
GR86|cpeN 427 178 131 258 e TY 6 2 D2 wd sg
Starlet Turbo S|hatA 370 159 138 230 c S 3 1 D2 vs
Land Cruiser 100 4.7 V8|suvM 489 194 186 285 e MP 7 1 RL K
Corolla E120 1.4 VVT-i|sedS 439 171 148 260 e TY 3 1 rub
Yaris 1.0|hatT 379 170 153 246 e W 7 1
Hilux Mk7 2.5 D-4D|pick 526 176 169 309 e S 7 1 B
Supra Mk3 3.0i Turbo|cpeF 462 175 130 260 i S X 2 D2 wl
Supra GR A90 3.0 MT|cpeF 438 186 129 247 t Q 6 2 D2 wd sn
bZ4X AWD|suvM 469 186 165 285 h N 4 0 K
Prius 1.8 Hybrid|sedF 457 176 147 270 m TY 7 0
Aygo 1.0|hatT 341 162 146 234 e W 7 1
Supra GR A90 2.0|cpeF 438 186 129 247 t Q 6 2 D2 wd sn
Corolla Verso 1.8|van 436 177 162 275 e TY 7 1 RL
C-HR 1.8 Hybrid|suvC 436 180 156 264 t TY 6 0 K C
`,
'Nissan': `
Skyline 2000GT-R Hakosuka|cpeN 433 167 137 257 l C 2 2 D2 A wl G
240Z|cpeF 414 163 129 230 r S 3 2 D2 G
Skyline GT-R R32 V-Spec|cpeN 455 176 134 262 c S 2 1 D2 wb A
Skyline GT-R R34 V-Spec II|cpeN 460 179 136 267 t E 2 1 D2 wb vt A
Silvia S15 Spec-R|cpeN 445 170 129 253 e W 3 1 D2 wb
350Z|cpeF 431 182 132 265 k Q 6 2 D2 sg
GT-R Nismo R35|cpeF 468 190 137 278 m Q 2 4 D2 wg vt sg
300ZX Twin Turbo Z32|cpeF 431 179 125 245 h N 3 2 D2 wl
Skyline GT-R R33 V-Spec|cpeN 468 178 136 272 e W 2 1 D2 wb A
Silvia S13 Turbo|cpeF 447 169 129 248 h N 4 1 D2 wl
Skyline R32 GT-R|cpeN 455 176 134 262 c S 2 1 D2 wb A
Skyline R33 GT-R V-Spec|cpeN 468 178 136 272 e W 2 1 D2 wb A
Skyline R34 GT-R V-Spec|cpeN 460 179 136 267 t E 2 1 D2 wb vt A
Skyline R34 GT-R V-Spec II Nur|cpeN 460 179 136 267 t E 2 1 D2 wb vt A
350Z Roadster|rdM 431 182 132 265 k Q 6 2 sg
370Z Nismo|cpeF 441 187 132 255 m Q C 2 D2 wd
Silvia S14 Kouki|cpeN 450 173 129 253 e W 3 1 D2 wl
Silvia S13 Turbo CA18DET|cpeF 447 169 129 248 h N 4 1 D2 wl
Pulsar GTI-R|hatS 398 169 140 243 c W 3 1 D2 wb vp
Stagea 260RS Autech|estM 480 176 150 272 c S 2 1 RL A
GT-R R35 Black Edition|cpeF 465 190 137 278 m Q 2 4 D2 wb vt sg
Nissan 200SX S14a|cpeN 450 173 129 253 e W 3 1 D2
Juke Nismo RS|suvC 417 177 157 253 q Q C 1 K wr
Micra K12 1.2|hatT 372 166 154 243 u W 7 1
GT-R R35 Track Edition|cpeF 465 190 137 278 m Q 2 4 D2 wb vt sg
GT-R NISMO|cpeF 469 190 137 278 m Q 2 4 D2 wg vt sg
Primera 1.8 SE|sedS 452 172 141 260 e W 3 1
`,
'Subaru': `
SVX|cpeF 462 177 130 261 e N 4 2 D2 wl
Impreza 22B STI|cpeN 436 177 139 252 e E 3 1 D2 wb vs A
Impreza WRX STI Blobeye|sedS 441 174 143 254 u E 3 1 wb vs
Impreza WRX STI Spec C|sedM 458 180 147 262 t E 6 4 wb vs A
Impreza WRX STI Hatch|hatM 441 180 147 262 t E 6 4 wr vs A
BRZ tS|cpeN 424 178 128 257 t E 6 2 D2 sg wb
Legacy RS Turbo|sedA 451 169 140 258 c S X 1 vs
Impreza WRX Wagon GF8|estM 437 169 144 252 e E 7 1 RL vs
Impreza WRX STI S204|sedS 447 174 143 254 t E 3 1 wb vs
WRX STI Final Edition|sedM 460 180 148 265 t E 6 4 wb vs A
Impreza P1|cpeN 435 169 138 252 e E 3 1 D2 wb vs
Impreza WRX P1|cpeN 435 169 138 252 e E 3 1 D2 wb vs
Impreza WRX RA STI|sedS 434 169 141 252 e E 3 1 wb vs
BRZ S|cpeN 424 178 128 257 t TY 6 2 D2 sg
Legacy B4 3.0R|sedS 464 173 143 267 t E 3 2
Forester XT 2.0|suvB 445 174 169 253 d E 7 1 RL K vs
Alcyone SVX 3.3|cpeF 462 177 130 261 e N 4 2 D2
Impreza WRX UK300|sedS 434 169 141 252 u E 3 1 wb vs
Vivio RX-R|hatT 330 140 138 231 u N 3 1 D2 vs
Impreza WRX STI (GH)|hatM 441 180 147 262 t E 6 4 wr vs A
BRZ S (ZD8)|cpeN 427 178 131 258 t HX 6 2 D2 wd sg
Impreza WRX STI GD Spec C|sedS 447 174 143 254 t E 3 1 wb vs
`,
'Volvo': `
850 R Wagon|estA 471 176 142 266 d ME F 2 RL K
240 Turbo|sedA 479 171 143 264 d ME 7 1 wl B
850 T5-R|sedA 466 176 140 266 d ME 7 2 wl K
S60 R AWD|sedS 460 180 143 272 e S 7 2
V70 R AWD|estM 471 180 146 276 e S F 2 RL
C30 T5|hatS 427 178 145 264 e S F 2 D2
480 Turbo|cpeH 426 171 132 250 i S 3 1 D2 K
940 Turbo|sedA 487 176 141 277 d ME 7 1 K
122S Amazon|sedS 445 162 151 260 a C F 1 G
C70 T5 Convertible|rdM 472 182 143 266 e S 7 2
XC90 T8 Recharge|suvM 495 192 177 298 h ME F 0 RL K
V60 Polestar|estM 464 187 148 278 g S F 2 RL
C40 Recharge|suvC 444 187 160 270 h N F 0 K C
`,
'Lancia': `
Beta Coupe 2000|cpeN 399 165 129 235 l C 3 2 D2 G
Delta HF Integrale Evo|hatA 390 177 137 248 l LA 3 2 D2 vl vp A wr K
Thema 8.32|sedA 459 175 143 266 c LA 3 4 B
Stratos HF Stradale|wedgeR 371 175 111 218 i N 2 4 wo engine vl
Fulvia Coupe 1.6 HF|cpeN 397 157 133 233 l LA 3 1 D2 G
Montecarlo Coupe|wedgeR 381 170 119 230 p LA 3 1 engine K
Rally 037 Stradale|midC 392 185 125 244 l LA 2 2 wg vl si A engine
Delta S4 Stradale|hatA 400 180 150 244 l LA 3 2 D2 wg vl si A wr
Delta HF Integrale 16V|hatA 390 170 138 248 l LA 3 1 D2 vp A K
Delta HF Integrale Evo II|hatA 390 177 137 248 l LA 3 1 D2 vl vp A wr K
Stratos HF|wedgeR 371 175 111 218 i N 2 4 wo engine vl
037 Stradale|midC 392 185 125 244 l LA 2 2 wg vl si A engine
Delta Integrale 8v|hatA 390 170 138 248 l LA 3 1 D2 vl A K
Delta HF Integrale Evo I|hatA 390 177 137 248 l LA 3 2 D2 vl vp A wr K
Thema 2.0 Turbo|sedA 459 175 143 266 c LA 3 2 K
`,
'Opel': `
Kadett GSi 16V|hatS 400 166 140 252 c N 3 1 D2 wr K
`,
'Rover': `
SD1 V8 Vitesse|cpeH 474 177 135 281 c N 4 2 wd B
75 V6|sedS 475 178 143 275 u ME 3 2 G
25 1.4|hatS 399 169 142 251 e ME 7 1
`,
'MG': `
Maestro Turbo|hatA 405 168 143 251 c N 3 1 wr K
MGB GT V8|cpeF 401 152 129 231 a C 3 2 D2 G
`,
'Reliant': `
Robin|hatA 333 142 138 216 a N 3 1 D2 K
`,
'Robin Reliant': `
Robin 750cc|hatA 333 142 138 216 a N 3 1 D2 K
`,
'Renault': `
Clio Williams|hatS 371 164 138 247 e S 3 1 D2 vp K
5 GT Turbo|hatA 359 159 137 241 c S 7 1 D2 A wr K
5 Turbo|hatA 366 175 132 243 c S 3 2 D2 si vl A wr K
5 Turbo 2|hatA 366 175 132 243 c S 3 2 D2 si vl A wr K
Clio 16v|hatS 371 164 138 247 e S 3 1 D2 vp K
Clio V6 Phase 1|hatS 380 181 136 251 e W 3 2 D2 si A wr
Clio 197|hatM 399 177 148 259 e W 3 2 D2 wr sg A
Clio 200 Cup|hatM 401 177 147 258 e Q 3 2 D2 wr sg
Clio RS 220 Trophy|hatM 409 173 143 259 g W 6 2 wr
Megane RS Trophy|hatS 423 178 144 262 e W 7 c D2 wr
Megane RS 250|hatM 430 185 143 264 t W 6 c D2 wr
Megane RS 280 Trophy|hatM 436 187 144 267 t W 6 c wr A
Twingo 1.2|hatT 343 163 142 235 u N 7 1 D2 rub
Twingo GT|hatT 359 165 154 249 u N 7 2 C S
8 Gordini|sedA 399 149 141 227 a N 1 1 S G
19 16v|hatS 416 169 141 254 c S 3 1 D2 wl vs
Laguna 2.0 16v|hatS 451 175 143 267 e S 3 1 rub
Laguna Sport 3.0 V6|estM 470 177 145 275 e W 7 2 RL
Megane RS 265|hatM 430 185 143 264 t W 6 c D2 wr
Clio RS Line 1.3|hatM 405 180 144 258 h HX 6 2
Laguna 3.0 V6|sedF 470 181 145 276 e W 3 2
Megane 1.6 RXT|hatS 413 170 142 258 e S 7 1 rub
Zoe ZE50 R135|hatM 409 179 156 259 t N 7 0
`,
'Peugeot': `
106 Rallye S2|hatS 368 161 136 239 e W 3 1 D2 S K
405 Mi16|sedA 441 171 140 267 c PE X 1 wl K
406 Coupe V6|cpeN 462 178 135 270 h W 3 2 D2
205 GTI 1.6|hatA 371 159 135 242 c S X 1 D2 wr A K
205 GTI 1.9|hatA 371 159 135 242 c S X 1 D2 wr A K
106 Rallye S1|hatS 356 160 136 238 c S 3 1 D2 S A K
106 XSi 1.4|hatS 356 160 137 238 c S 3 1 D2 A K
306 GTI-6|hatS 403 169 138 258 e W 3 1 D2 wr K
306 Rallye|hatS 399 169 138 258 e W 3 1 D2 K
206 GTI 180|hatS 384 167 142 244 e PE 3 1 D2 wr vs
206 1.1 Independence|hatS 384 165 143 244 e PE 3 1 D2 rub
308 GTI 270|hatM 425 180 144 262 g PE 6 2
406 Coupe 3.0 V6|cpeN 462 178 135 270 h W 3 2 D2
208 GTI by Peugeot Sport|hatM 397 174 145 254 e PE 3 2 D2 A wr
504 V6 Coupe|cpeN 436 170 136 255 l C 3 2 D2 G
205 1.1 XA|hatA 371 156 137 242 c S 3 1 D2 K B
309 GTI 16|hatA 405 163 138 247 c PE 3 1 D2 wr K
308 GTI 250|hatM 425 180 144 262 g PE 6 2
307 CC 2.0|rdM 435 176 142 261 e PE 7 1
107 1.0|hatT 343 163 147 234 u N 7 1
e-208 EV|hatM 406 175 143 254 q PE 6 0 K
`,
'Citroen': `
Saxo VTS|hatS 372 162 135 239 e N 7 1 D2 K
XM V6|sedF 471 179 139 285 h N 3 2
2CV|cv2 383 148 160 240 a S 1 1 ST
Xantia Activa V6|sedF 452 176 140 274 e N 3 2
C1 1.0|hatT 343 163 147 234 e N 7 1
Saxo VTS 1.6|hatS 372 162 135 239 e N 7 1 D2 K
AX GT 1.4|hatA 350 156 136 228 c N 7 1 D2 K wr
Xsara VTS 2.0|hatS 419 170 138 254 e S 7 1 D2 wr
BX GTi 16v|hatA 423 168 136 265 c N 3 1 K
C3 Aircross 1.2 PureTech|suvM 415 176 164 260 q S 7 1 K C
C4 1.6 HDi|hatS 426 177 146 261 e S 7 1
Xsara Picasso 1.6|van 428 175 164 276 e S 7 1 RL
`,
'Vauxhall': `
VX220 Turbo|rdW 379 171 112 233 k W 2 c si
Astra GTE 16V Mk2|hatA 400 166 139 252 c N 3 1 D2 wr K
Astra Coupe Turbo|cpeN 427 171 139 261 e S 3 2 D2
Omega 3.0 V6|sedS 489 178 145 273 e S 3 2
Astra Mk1 GTE|hatA 400 164 138 252 c N 3 1 D2 wr K B
Astra Mk2 GTE 16v|hatA 400 166 139 252 c N 3 1 D2 wr K
Nova SR 1.6|hatA 362 153 137 234 c N 3 1 D2 A K
Corsa B 1.6 GSi|hatS 374 161 141 244 e N 7 1 D2 wr
Corsa C 1.0 Twinport|hatS 382 165 144 249 e S 7 1 rub
Corsa D VXR|hatM 404 171 147 251 t HX 3 c D2 wr
Cavalier GSi 2000|sedA 443 170 140 260 c N 3 1 wl K
Calibra 4x4 Turbo|cpeF 449 169 132 260 h N 3 2 D2
Astra Mk4 GSi Turbo|hatS 411 171 142 261 e S 7 1 D2 wr
Astra Mk5 VXR|hatM 429 175 141 261 t HX 7 c D2 wr
Monaro CV8|cpeN 479 184 140 279 e W 3 2 D2 vp
VXR8 LS2|sedM 489 185 147 292 t HX 6 4 wl vt
Vectra B GSi 2.5 V6|sedS 450 171 142 264 e S 3 2 wl
Astra Mk6 VXR|hatM 447 184 148 270 t HX 6 2 D2 wr
Omega 3.0 MV6|sedS 489 178 145 273 e S 3 2
Corsa A 1.2 Merit|hatA 362 153 137 234 c S 3 1 D2 B
`,
'Mazda': `
MX-5 NB|rdM 395 168 123 227 e W 3 1
RX-7 FB Series 2|cpeF 429 167 126 242 i N 3 1 D2 B
MX-5 NA Eunos Roadster|rdM 395 168 123 227 i W O 1
RX-7 FC Turbo II|cpeF 431 169 127 243 i N 3 2 D2 wl vs
RX-7 FD3S Type R|cpeF 429 176 123 243 i Q 4 1 D2 wd
323 Familia GT-R|hatS 404 169 139 245 h W 3 1 D2 wr vs
RX-8 231|cpeN 443 177 134 270 k Q 2 2 sg A
Mazda6 MPS|sedS 477 178 143 268 t MZ 3 2 wl vp
MX-5 ND 2.0|rdM 392 174 123 231 h MZ 2 2
MX-5 ND RF 2.0|rdM 392 174 124 231 h MZ 2 2
Eunos Cosmo 20B|cpeF 482 180 131 275 e N 3 2 D2
Mazdaspeed MX-5|rdM 395 168 122 227 e Q 3 1 wl
3 MPS|hatM 449 177 146 264 t MZ 7 2 vs wr
RX-7 FB|cpeF 429 167 126 242 i N 3 1 D2 B
RX-7 FD Twin Turbo|cpeF 429 176 123 243 i Q 4 1 D2 wl
RX-8 231ps|cpeN 443 177 134 270 k Q 2 2 sg A
MX-5 NA 1.6|rdM 395 168 123 227 i W O 1
MX-5 NB Turbo|rdM 395 168 123 227 e W 3 1 wl
MX-5 NC 2.0|rdM 400 172 125 233 e W 3 2
323 GTX AWD Turbo|hatA 411 165 139 240 c N 3 1 D2 vp wr
3 MPS 2.3 Turbo|hatM 449 177 146 264 t MZ 7 2 vs wr
6 MPS 2.3 Turbo|estM 477 178 145 268 t MZ 7 2 RL
CX-5 2.5 AWD|suvM 455 184 168 270 t MZ 6 2 K
323 1.3 LX|hatS 404 168 138 250 c S 3 1 D2 B
MX-5 ND 1.5|rdM 392 174 123 231 h MZ 2 1
`,
'Triumph': `
TR7 V8|wedgeR 418 168 127 216 i N 3 2 B
`,
'AMC': `
Pacer|hatS 435 196 134 254 a ME 3 1 D2 G
AMX 390|muscle 450 182 132 247 l FU 3 2 D2 vp G S
`,
'Cadillac': `
Eldorado Convertible|rdC 569 203 137 320 l T F 2 G
CTS-V 5.7 V8|sedM 483 179 145 288 o MP F 2
CTS-V 6.2 Supercharged|sedM 505 183 145 291 o MP F 4 vl wl
CT5-V Blackwing|sedF 494 188 144 295 o MP F 4 wl vt
`,
'Saab': `
9000 Aero|sedF 479 178 142 267 c SP 4 2 wb K
9-5 Aero|sedS 481 179 145 270 e TY 3 2
9-3 Viggen|hatS 463 171 143 261 c TY 4 2 wb
99 Turbo|hatA 444 169 144 247 c TY 3 1 wl B
900 Turbo 16S|hatA 469 169 142 252 c TY 4 1 wb B
900 Turbo Cabriolet|rdC 468 169 140 252 c TY 4 1 wb B
9000 Aero 2.3T|sedF 479 178 142 267 c TY 4 2 wb K
9-5 Aero 2.3T|sedS 483 179 145 270 e TY 3 2
9-3 Aero 2.8T V6|sedM 464 176 144 268 e TY 3 2 wl
9000 CS 2.3T|sedF 479 178 142 267 c TY 4 1 K
96 V4|beetle 417 158 147 249 a TY 7 1 G
900 GLS Turbo|hatA 474 169 142 252 c TY 4 1 B
`,
'Bentley': `
Continental T|cpeN 522 188 146 296 b B 3 2 D2 A G
Continental GT W12|cpeF 481 192 139 275 u B 3 2 D2 G
Continental GT Speed|cpeF 481 194 139 275 u B O 2 D2 G
Flying Spur W12|sedL 530 198 148 306 u B 3 2 G
Mulsanne Speed|sedL 558 193 152 327 u T 3 2 G
Bentayga W12|suvM 514 200 174 299 u B 3 4 G K
Turbo R|sedL 527 189 149 306 p B X 2 G
Azure|rdC 534 188 146 306 b B 3 2 G
Continental Supersports|cpeF 481 192 138 275 u B 3 2 D2 vt
Continental GT V8 S|cpeF 481 194 139 275 u B O 2 D2 G
Flying Spur Speed|sedL 532 199 148 319 u B 6 4 G
`,
'Honda': `
Prelude Mk4 VTEC|cpeN 444 177 129 255 e W 4 2 D2 wl
S2000 AP1|rdM 413 175 127 240 g W 2 2
Accord Type R CH1|sedS 460 172 138 267 h MS 3 2 wb
Legend V6|sedS 498 181 144 291 e ME 4 2 G
NSX NA1|midC 443 181 117 253 i W 4 2 si wo engine
NSX NC1|midS 447 194 121 263 m Q 6 4 si wd engine
Civic Type R EK9|hatS 418 169 136 262 e S 7 1 D2 wr
Civic Type R EP3|hatS 414 170 143 257 t HX 7 1 D2 wr
Civic Type R FN2|hatM 427 179 145 263 t HX B 2 D2 wb
Civic Type R FK2|hatM 439 188 147 260 t HX C 4 wg A vp K
Civic Type R FK8|hatM 456 188 143 270 t HX C c wg A vs K
Integra Type R DC2|cpeH 438 169 132 257 p N 4 1 D2 wb
Integra Type R DC5|cpeH 439 173 139 257 t W 3 1 D2 wb
CRX Si EF8|cpeH 377 167 127 230 c N 4 1 D2 wl vp
Beat PP1|rdM 330 140 118 228 e N 3 1 si
S2000 AP2 GT|rdM 413 175 127 240 g W 2 2
NSX NA1 3.0|midC 440 181 117 253 i W 4 2 si wo engine
CR-X Si|cpeH 377 167 127 230 c N 4 1 D2
Legend 3.5 V6|sedM 492 185 145 280 t MS 6 2
Jazz 1.2 DSi|hatT 383 168 153 245 e S 7 1
S660|rdW 340 148 118 229 t HX 7 c si
Civic Type R FL5|hatM 459 189 140 273 h HX 6 c wg vl A
Accord 2.2 i-DTEC|estM 475 184 147 270 t S 7 2 RL
Civic 1.4 LS|hatS 419 170 138 262 e S 7 1 rub
CR-V 2.2 i-DTEC|suvM 457 182 168 263 t HX 7 1 K RL
`,
'Mini': `
Cooper Mk1|mini 305 141 135 204 a FO 1 1 D2 C G
Cooper S Mk1|mini 305 141 135 204 a FO 1 2 D2 C G
1275GT|mini 317 141 135 214 a MP 1 1 D2 S G
Cooper S R53|hatT 366 169 141 247 u O 3 c D2 C vs wr K
Cooper S R53 JCW|hatT 366 169 141 247 u O 3 c D2 C vs wr S K
Cooper S R56 JCW|hatT 373 168 141 247 u O 3 c D2 C vs wr S K
Cooper S F56 JCW|hatT 387 173 141 250 u O C c D2 C vs wr K
GP F56|hatT 387 176 141 250 u O C c D2 C vs wg A
Cooper D R50|hatT 363 169 141 247 u O 3 1 D2 C K
`,
'Lexus': `
LS400|sedS 500 183 142 282 e ME 3 2 G
IS-F 5.0 V8|sedM 466 182 142 273 t MS 3 4 vp
LFA|longGT 451 190 122 261 t SP 6 c si wl vl
RC-F Track Edition|cpeF 471 185 139 273 t SP 6 4 D2 wg vp
`,
'Smart': `
Roadster|rdM 343 162 119 236 u N 3 1 C
`,
'Skoda': `
Octavia vRS Mk1|hatS 451 173 143 251 e SK 3 1 wr
Octavia RS Mk2 2.0 TFSI|estM 457 177 145 258 e SK 7 1 RL
Octavia RS Mk3 2.0 TSI|estM 469 181 143 268 g SK C 2 RL
Fabia vRS 1.4 TSI|hatS 400 164 148 245 e SK 7 2 wr C
Kodiaq RS 2.0 BiTDI|suvM 470 188 168 279 g SK C 2 RL K
Fabia 1.2 HTP|hatT 396 165 145 246 e SK 7 1 rub
Octavia vRS iV|estM 470 183 145 268 h SK C 0 RL
Estelle 130L|sedA 420 161 140 240 a N 3 1 K
Superb 2.0 TSI 4x4|sedF 486 186 147 284 g SK C 2
`,
'SEAT': `
Leon Cupra R Mk1|hatS 420 176 143 251 e TY 1 2 D2 wr
Ibiza Cupra 1.8T 156|hatS 396 164 141 246 e TY 1 1 D2 wr
Leon Cupra R 300|hatM 428 182 143 263 h HX 6 2 wr A
Leon Cupra R ST 310 AWD|estM 455 182 143 263 h HX 6 4 RL
Ibiza 1.0 Reference|hatS 397 170 144 246 e TY 1 1 rub
Arona FR 1.0 TSI|suvM 414 178 155 257 q HX 7 0 C K
Ateca Cupra|suvM 438 184 161 263 h HX 6 4 K RL
Supercopa Mk3|cpeH 420 190 135 250 e TY 1 1 D2 wg A vt
Arosa 1.0|hatT 355 164 146 232 u TY 7 1 D2 rub
600 D|beetle 329 138 134 200 a N 1 1 G
`,
'Seat': `
Leon 1.8 TSI FR|hatM 426 182 145 263 h HX 6 2 wr
`,
'Mitsubishi': `
Galant VR-4|sedA 456 169 141 260 c W X 2 wb vp
Eclipse 1G GSX Turbo|cpeH 434 169 131 247 i W 4 1 D2 wl vp
3000GT VR-4 GTO|cpeF 456 184 129 247 i Q 4 4 D2 wo vt si
Lancer Evolution I|sedA 431 169 139 250 c E 3 1 wl vt
Lancer Evolution III|sedS 431 169 142 251 e E 3 1 wb vt
Lancer Evolution V|sedS 435 177 141 251 h E 3 1 wb vt A
Lancer Evolution VII GSR|sedS 445 177 145 262 e E 1 1 wb vt A
Lancer Evolution IX MR FQ-300|sedS 449 177 145 262 e E 1 1 wb vt vs A
Lancer Evolution X FQ-400|sedM 450 181 148 265 t TY 6 2 wb vt A
Starion Turbo EX|cpeH 443 174 132 243 i N X 1 D2 wl vs A
FTO GPX MIVEC|cpeF 437 173 130 250 e N O 2 D2 wl
Lancer Evolution VIII MR FQ-360|sedS 449 177 145 262 e E 1 1 wb vt vs A
Lancer Evo IV|sedS 433 169 141 251 e E 3 1 wb vt
Lancer Evo VI Tommi Makinen|sedS 435 177 141 251 h E 3 1 wb vt A
Lancer Evo VII|sedS 445 177 145 262 e E 1 1 wb vt A
Lancer Evo IX FQ400|sedS 449 177 145 262 e E 1 1 wb vt vs A
GTO Twin Turbo 3.0 V6|cpeF 460 184 129 247 e Q 4 4 D2 wo vt si
Eclipse GSX Turbo|cpeH 439 169 131 247 i W 4 1 D2 wl vp
FTO GPX 2.0 V6|cpeF 437 173 130 250 e N O 2 D2 wl
Carisma 1.6|hatS 448 171 141 255 e W 7 1 rub
3000GT VR-4|cpeF 460 184 129 247 e Q 4 4 D2 wo vt si
Space Star 1.0|hatT 381 167 151 245 h TY 7 1
`,
'Koenigsegg': `
CC8S|proto 419 199 107 266 r Q 2 c si engine
CCR|proto 429 199 107 266 r Q 2 c si engine wd
CCX|proto 429 199 112 266 r Q 2 c si engine wd vt
Agera|proto 429 200 112 266 g Q 4 c si wg engine
Agera RS|proto 429 205 112 266 g Q 4 c si wg engine vt
One:1|proto 450 206 115 266 g Q 4 c si wg fin
Regera|proto 456 205 111 266 h Q 4 c si wd engine
Jesko|proto 461 203 121 270 h Q 4 c si wg fin engine
Gemera|midS 497 199 129 300 h Q 4 c si engine
CC850|proto 436 202 113 270 r Q 2 c si engine
Agera R|proto 429 200 112 266 g Q 4 c si wg engine
`,
'Pagani': `
Zonda C12|proto 434 205 115 273 r I 1 c si wg engine
Zonda S 7.3|proto 439 206 115 273 r I 1 c si wg engine vs
Zonda F Clubsport|proto 444 206 114 273 r I 1 c si wg vs engine
Zonda Cinque Roadster|rdW 489 201 114 279 r Q 1 c si wg vs
Huayra|proto 461 204 117 279 r Q 1 c si engine wd vt
Huayra BC|proto 476 207 117 279 r Q 1 c si wg vt
Huayra Roadster BC|rdW 476 207 117 279 r Q 1 c si wg vt
Utopia|proto 468 207 117 279 u Q 1 c si engine wd
`,
'TVR': `
350i|wedge 402 173 119 238 p N 3 2 NS
V8S|rdC 396 171 122 229 e W 3 2 vl
Griffith 500|rdC 389 195 121 229 e W 2 2 vl
Chimaera 400|rdC 402 187 122 250 e W 2 2 vl
Cerbera Speed Six|cpeF 428 186 122 257 e W 2 2 D2 vl vs
Tuscan Speed Six|cpeF 424 181 120 236 k W 2 2 D2 vl sg
Tamora|rdM 393 172 120 236 k W 2 2 sg
T350|cpeF 394 172 122 236 k W 2 2 D2 sg vl
Sagaris|cpeF 406 185 118 236 k Q 2 2 D2 wd sg vl
Griffith|longGT 431 185 124 260 h Q 6 2 sg wl
Sagaris 4.0|cpeF 406 185 118 236 k Q 2 2 D2 wd sg vl
Chimaera 4.0|rdC 402 187 122 250 e W 2 2 vl
`,
'Datsun': `
Fairlady 2000 SP311|rdC 391 150 130 228 a C 3 1 G
240Z S30|cpeF 414 163 129 230 r S 3 1 D2 G
260Z S30|cpeF 414 163 129 230 r S 3 1 D2 G vp
280Z S30|cpeF 442 163 129 230 r S 3 1 D2 B vp
280ZX Turbo Z31|cpeF 444 169 130 232 i N 4 1 D2 wl vs
510 Bluebird SSS|sedA 412 156 140 242 p C 1 1 D2 G
1200 Coupe|cpeF 383 150 134 230 a S 1 1 D2 G
200SX S110 Turbo|cpeH 443 168 131 240 p N 3 1 D2 wl B
`,
'Hyundai': `
i30 N Performance|hatM 434 180 145 265 h HX 6 2 wr
i30 N Project C|hatM 434 180 141 265 h HX 6 2 wr vl
i20 N|hatM 408 178 144 258 m HX 9 1 wg C
Veloster N|hatM 427 181 139 265 h HX 6 2 D2 wg C
Elantra N|sedF 468 183 141 272 t HX 9 2 wl
Ioniq 5 N|suvM 472 194 159 300 h N 4 0 wg K
i10 1.0|hatT 367 168 148 243 u HX 7 1
Genesis Coupe 3.8 V6|cpeN 463 187 139 282 t HX 6 2 D2 wl
Kona N|suvM 422 180 156 260 q HX 6 2 K wg
i30 Fastback N|sedF 446 180 142 265 h HX 6 2 wl
Tucson 1.6 CRDI|suvM 450 187 165 268 q HX B 1 K RL
i40 1.7 CRDi Blue|estM 477 182 147 277 t HX 6 1 RL
`,
'Kia': `
Stinger GT 3.3 V6|sedF 483 187 140 291 t TG B 4 sg vt wl
Stinger GT-S AWD|sedF 483 187 140 291 h TG B 4 sg vt wl
ProCeed GT|estM 461 180 142 265 h TG B 2 RL
EV6 GT|suvC 470 189 155 290 h N B 0 wd K
Picanto 1.0|hatT 353 160 148 237 e TG 7 1 rub
Ceed GT|hatM 433 180 143 265 h TG 6 2 wr
Stinger 2.0T|sedF 483 187 140 291 t TG B 2 sg vt
Niro EV|suvM 442 183 157 272 m TG 7 0 K C
Rio 1.1 CRDi|hatM 405 172 146 257 e TG 7 1
`,
'Fiat': `
Uno Turbo|hatA 365 156 142 236 c N 3 1 D2 wr K
131 Abarth|sedA 418 164 138 249 l C 3 2 D2 A vp wl
Barchetta 1.8|rdM 392 164 127 228 e N O 1
Stilo Abarth 2.4|hatS 418 178 143 260 e N 7 2 D2 wr
124 Spider Abarth|rdM 405 174 123 231 e HX 6 4 vp
X1/9 1500|wedgeR 397 157 117 220 i N 3 2 engine B
Punto HGT|hatS 380 166 148 246 e N 7 1 D2 wr
Grande Punto Abarth|hatM 404 172 148 251 e TY 7 2 D2 wr
500 Abarth 135|hatT 366 163 149 230 u TY O 2 D2 wr
Seicento 1.1|hatT 332 151 144 220 c N 7 1 D2 rub
`,
'Suzuki': `
Swift Sport|hatS 377 169 151 239 t HX 7 2 D2 wr
Swift Sport (AZ31)|hatM 389 174 150 245 t HX 6 2 wr C
Cappuccino EA11R|rdM 330 140 119 206 u N 3 1 vt
Jimny JB74|suvB 365 165 173 225 a J 1 1 D2 A Z K
Ignis Sport|hatS 362 163 150 236 e N 7 1 D2 A wr
Alto 0.6|hatT 320 140 141 234 c N 3 1 D2 B
SJ410|suvB 343 146 169 203 a J 1 1 D2 Z B
Vitara 1.6|suvB 412 170 169 248 d J 1 1 D2 Z B
Swift 1.2 SZ2|hatM 385 170 151 243 t HX 7 1 rub
`,
'Rolls-Royce': `
Silver Shadow II|sedL 519 180 152 304 l T 3 2 G
Corniche Convertible|rdC 517 184 149 304 l T 3 2 G
Phantom VII|sedL 583 199 163 357 h T 7 2 G
Ghost|sedL 540 195 155 330 g T 3 2 G
Wraith|cpeF 527 195 151 311 g T 7 2 D2 G
Cullinan|suvR 534 216 184 330 g T 7 2 G
Spectre|cpeF 545 208 156 321 q T 7 0 D2 G
Phantom Extended|sedL 599 202 164 377 h T 7 2 G
Ghost Black Badge|sedL 555 198 157 330 h T 7 2
`,
'Bugatti': `
EB110 GT|wedgeR 440 194 112 255 e H 4 4 si engine
Veyron 16.4|midS 446 200 121 271 e H 4 c sc engine wd
Veyron Super Sport|midS 446 200 119 271 e H 4 c sc engine vn
Chiron|midS 454 204 121 271 h H 4 c sc engine wd
Chiron Super Sport 300+|midS 479 204 119 271 h H 4 c sc engine vn S
Divo|proto 464 202 121 271 m H 4 c sc wg fin
Bolide|proto 476 200 100 275 m H 4 c si wg fin
Tourbillon|proto 467 205 119 274 h H 4 c sc wd engine
`,
'Daewoo': `
Matiz 0.8|hatT 350 150 149 234 u N 7 1
`,
'Daihatsu': `
Charade 1.0|hatT 375 162 150 239 e N 7 1
`,
'Lada': `
Niva 1600|suvB 374 168 164 220 a J 1 1 D2 B
1200 S|sedA 410 161 144 242 p ME 3 1 G
`,
'Austin': `
Allegro 1.1|sedS 385 161 140 244 a S 1 1 G
`,
'Pontiac': `
Firebird Trans Am|cpeF 500 189 132 257 i N 4 2 D2 wb sg
GTO Judge 400|muscle 482 193 132 284 l FU 4 2 D2 wb vs G S
Firebird Formula|cpeF 497 184 132 257 i N 4 2 D2 wl vs
Firebird 400 Ram Air III|muscle 485 186 126 274 l MP 4 2 D2 vs G
Trans Am Super Duty 455|muscle 498 186 128 274 l MP 4 2 D2 vs A wd S
GTO LS1|cpeN 482 184 140 279 e TY 3 2 D2 vs
`,
'Plymouth': `
Barracuda 440|muscle 489 190 130 274 a FU 3 2 D2 vp G
Hemi Cuda 426|muscle 474 190 129 274 l FU 4 2 D2 vs S G
`,
'De Tomaso': `
Pantera GTS|wedgeR 427 183 110 252 i N 2 4 sd engine A K
`,
'Alpine': `
A110 1600S|cpeF 385 152 113 210 l N 3 2 D2 engine
A110 Premiere Edition|cayman 418 180 125 242 l I 9 c D2
A110 S|cayman 418 180 125 242 l I 9 c D2
`,
'Infiniti': `
G37 S Coupe|cpeF 465 182 139 285 t MS 6 2 D2
Q50 Red Sport 400|sedM 480 182 144 285 t MS 6 2
`,
'Tesla': `
Model S P100D|sedF 498 196 144 296 g N 6 0
Model S Plaid|sedF 502 199 143 296 h N 6 0 wl
Model 3 Performance|sedF 469 185 143 288 t N B 0 wl
Model X Plaid|suvC 505 200 168 297 h N 6 0
`,
'Rimac': `
Nevera|midS 475 199 121 274 h Q 4 0 si engine
`,
'Polestar': `
Polestar 1|cpeN 459 196 135 274 h N F 0 D2
Polestar 2 Performance|sedF 461 186 148 274 h N F 0 C
`,
'SSC': `
Tuatara|proto 463 207 107 267 h Q 4 c si fin engine
`,
'Hennessey': `
Venom GT|proto 466 196 113 280 k Q 2 c si wg engine
Venom F5|proto 467 197 113 280 h Q 4 c si engine wd fin
Venom F5 Roadster|rdW 467 197 113 280 h Q 4 c si engine
`,
'Bristol': `
Fighter T|cpeF 442 180 134 275 r O 3 2 D2 vs sg
`,
'Noble': `
M12 GTO-3R|midS 409 188 115 244 r W 2 4 si wg engine
`,
'VinFast': `
VF 8 Plus|suvM 475 193 167 295 q N 4 0 K
`,
'BYD': `
Atto 3|suvM 446 188 162 272 h N 4 0 K
`
};
