// Which recognisable details each model gets: make | model pattern | parts | from year | to year
// Written from memory of the real cars; first matching line wins.
const TEXT = String.raw`
Volvo|Amazon|oval chromebumpers steels
Volvo|P1800|oval fins
Volvo|480|popups sidestripeblk
Volvo|C30|towers diffuser
Volvo|C70|towers pipesovals
Volvo|C40|hammer towers noGrille
Volvo|XC90|hammer towers
Volvo|V90|hammer towers glassroof
Volvo|V60|hammer towers pipesovals
Volvo|V50|towers roofspoiler
Volvo|XC70|towers lowerclad roofbox
Volvo|V70 R|towers bigwing mesh
Volvo|V70|towers roofspoiler chromestrip
Volvo|S60|towers lip
Volvo|850 R|squarebig towers mesh splitter
Volvo|850|towers rubstrip
Volvo|T5-R|towers blackwheels splitter
Volvo|940 Turbo|uprightbars towers lip
Volvo|9[46]0|uprightbars towers roofbox
Volvo|740|squarebig uprightbars blocktail
Volvo|240 Turbo|blackbonnet fogpair turbofan
Volvo|24[0-5]|squarebig fatbumpers towers
Volvo|.|towers uprightbars
Mercedes-Benz|300SL Gullwing|star sidescoop wingvent
Mercedes-Benz|AMG Hammer|star tailpanel blackwheels
Mercedes-Benz|190E 2.5-16|star bigwing splitter mesh
Mercedes-Benz|500E|star pipesovals deepdish
Mercedes-Benz|CLK GTR|star bigwing snorkelroof splitter
Mercedes-Benz|SLS|star gills pipesovals
Mercedes-Benz|AMG GT Black|star bigwing canards blackbonnet
Mercedes-Benz|AMG GT|star powerdome ducktail pipesquad
Mercedes-Benz|Black Series W204|star powerdome canards pipesquad
Mercedes-Benz|W123|star chromebumpers tailpanel
Mercedes-Benz|W124|star tailpanel rubstrip
Mercedes-Benz|230E|star tailpanel rubstrip
Mercedes-Benz|W210|star halo chromestrip
Mercedes-Benz|E55|star halo pipesovals
Mercedes-Benz|SLK 32|star powerdome twinbulge
Mercedes-Benz|SLK|star twinbulge
Mercedes-Benz|C36|star lip mesh
Mercedes-Benz|C55|star eyebrow pipesquad
Mercedes-Benz|CLK 55|star pipesquad lip
Mercedes-Benz|560SEC|star chromestrip deepdish
Mercedes-Benz|S55|star pipesovals chromestrip
Mercedes-Benz|S600|star chromestrip deepdish
Mercedes-Benz|S65|star tailbar deepdish
Mercedes-Benz|350SL|star chromebumpers tailpanel
Mercedes-Benz|SL 500 R129|star gills tailpanel
Mercedes-Benz|SL 55|star gills pipesquad
Mercedes-Benz|G55|star sparedoor sidepipes steps
Mercedes-Benz|A45|star canards roofspoiler yellowcal
Mercedes-Benz|CLA|star slimeyes diffuser
Mercedes-Benz|C63 S|star powerdome pipesquad
Mercedes-Benz|E63|star pipesquad splitter
Mercedes-Benz|GLE|star pipesquad steps
Mercedes-Benz|EQS|star tailbar turbofan
Mercedes-Benz|Sprinter|star blocktail steels rubstrip
Mercedes-Benz|.|star chromestrip
BMW|2002|kidney round2 offstripe
BMW|3\.0 CSL|kidney bigwing rally
BMW|M1$|kidney louvrerear popups
BMW|M635|kidney round4 splitter
BMW|M3 E30|kidney round4 bigwing splitter
BMW|E30|kidney round4 mesh
BMW|M3 E46 GTR|kidney bigwing powerdome
BMW|CSL E46|kidney ducktail powerdome blackroof
BMW|M3 E46|kidney powerdome gills pipesquad
BMW|M3 E36|kidney lip mesh
BMW|E36|kidney rubstrip
BMW|E46|kidney halo
BMW|M5 E39|kidney halo pipesquad
BMW|E39|kidney halo chromestrip
BMW|M5 E34|kidney round4 turbofan
BMW|840Ci|kidneywide popups
BMW|850 CSi|kidneywide popups pipesquad
BMW|Z8|kidneywide wingvent rollhoops
BMW|Z3|kidney wingvent rollhoops
BMW|Z4|kidney powerdome rollhoops pipesquad
BMW|E61|kidney halo wingvent pipesquad
BMW|M5 E60|kidney eyebrow wingvent pipesquad
BMW|1M|kidney halo canards pipesquad
BMW|M5 CS|kidneywide powerdome gold
BMW|M5 F|kidneywide wingvent pipesquad
BMW|M8|kidneywide blackroof pipesquad
BMW|M2 CS|kidney nostrils blackroof pipesquad
BMW|M2|kidney gills pipesquad
BMW|M4 CSL|kidneytall ducktail stripes2blk
BMW|M4 F82|kidney blackroof gills pipesquad
BMW|G8[01]|kidneytall pipesquad splitter
BMW|i4|kidneytall slimeyes turbofan
BMW|XM|kidneytall pipesquad blackroof
BMW|X5|kidneywide pipesquad steps
BMW|2 Series|kidneywide roofspoiler
BMW|.|kidney halo
Audi|Sport Quattro|singleframe louvres blocktail whitewheels
Audi|Quattro 10V|square4 tailpanel rally
Audi|S2 Coupe|tailpanel pipesovals
Audi|RS2|slimbar tailpanel yellowcal
Audi|100 Avant|slimbar tailpanel
Audi|S6 Plus|slimbar mesh tailpanel
Audi|80 Quattro|slimbar rubstrip
Audi|A6 Allroad|singleframe lowerclad roofbox
Audi|R8|singleframe sideblade gills
Audi|TT RS|singleframe bigwing pipesovals
Audi|e-tron|singleframe tailbar turbofan noGrille
Audi|RS6 C8|singleframe tailbar pipesovals blackwheels
Audi|RS Q8|singleframe tailbar pipesovals
Audi|RS3|singleframe pipesovals redcal
Audi|RS|singleframe pipesovals canards
Audi|S4|singleframe pipesquad
Audi|Q3|singleframe tailbar
Audi|A1|singleframe blackroof
Audi|.|singleframe roofspoiler
Volkswagen|Beetle 1300|round2 chromebumpers steels
Volkswagen|Beetle 1\.8|round2 roofspoiler
Volkswagen|Golf( GTI| Mk1 GTI| GTI Mk1)$|round2 threebar sidestripeblk
Volkswagen|Golf GTI Mk1|round2 threebar sidestripeblk
Volkswagen|Golf Mk1|round2 threebar sidestripeblk
Volkswagen|Golf (GTI )?Mk2|round4big rubstrip redcal
Volkswagen|VR6 Mk3|round4big dial
Volkswagen|Corrado|slimbar lip mesh
Volkswagen|R32|slimbar pipescentre redcal
Volkswagen|Golf R|slimbar pipesquad roofspoiler
Volkswagen|TCR|threebar splitter sidestripe
Volkswagen|Edition 35|threebar pipesovals roofspoiler
Volkswagen|Scirocco|widemouth roofspoiler
Volkswagen|Polo GTI|threebar roofspoiler redcal
Volkswagen|Up!|threebar sidestripeblk blackroof
Volkswagen|Polo|slimbar roofspoiler
Volkswagen|Lupo|slimbar steels
Volkswagen|Phaeton|slimbar chromestrip pipesovals
Volkswagen|Touareg|threebar roofbox steps
Volkswagen|T-Roc|slimbar blackroof pipesovals
Volkswagen|ID\.3|noGrille blackroof turbofan
Volkswagen|.|slimbar chromestrip
Porsche|2\.7 RS|round2 ducktail sidestripe
Porsche|930|whaletail fatbumpers deepdish
Porsche|Speedster|tonneau whaletail
Porsche|Targa|targa round2
Porsche|959|hoopwing tailbar turbofan
Porsche|RS America|whaletail sidestripeblk
Porsche|GT3 RS|bigwing naca louvres canards
Porsche|GT2|bigwing naca splitter
Porsche|GT3|bigwing pipescentre louvrerear
Porsche|911 R|stripes2 ducktail pipescentre
Porsche|993|hoopwing tailbar
Porsche|Turbo S 992|hoopwing tailbar pipesovals
Porsche|Carrera GT|rollhoops louvrerear pipesovals
Porsche|918|rollhoops pipeshigh tailbar
Porsche|GT4|bigwing pipescentre sidescoop
Porsche|Cayman|ducktail sidescoop pipescentre
Porsche|924|popups sidestripeblk
Porsche|914|popups targa
Porsche|944|popups tailpanel dial
Porsche|968|popups lip mesh
Porsche|928|popups tailpanel dial
Porsche|Cayenne|tailbar pipesquad steps
Porsche|Taycan Turbo S|matrixlow tailbar turbofan
Porsche|Taycan|matrixlow tailbar roofspoiler
Porsche|.|tailbar ducktail
Ferrari|250 GTO|eggcrate nostrils wires ducktail
Ferrari|288|eggcrate popups ringtail louvrerear
Ferrari|F40|popups ringtail louvrerear pipestrio
Ferrari|F50|sidescoop nostrils pipesquad rollhoops
Ferrari|Enzo|nostrils ringtail sidescoop
Ferrari|LaFerrari|nostrils sidescoop blackroof
Ferrari|Daytona|strakes slimeyes tailbar
Ferrari|Monza|tonneau tailbar sidescoop
Ferrari|Testarossa|strakes popups tailpanel
Ferrari|308|popups sidescoop ringtail
Ferrari|328|popups sidescoop ringtail louvrerear
Ferrari|348|popups strakes tailpanel
Ferrari|F355|popups louvrerear ringtail
Ferrari|360|eggcrate sidescoop round2tail
Ferrari|F430|sidescoop ringtail stripe1
Ferrari|458 Speciale|stripes2 pipeshigh sidescoop
Ferrari|488|sidescoop ducktail stripe1
Ferrari|F8|sidescoop louvrerear ringtail
Ferrari|SF90|slimeyes pipeshigh tailbar
Ferrari|296|sidescoop pipescentre slimeyes
Ferrari|F12|gills canards ringtail
Ferrari|812|gills ringtail louvres
Ferrari|456|popups ringtail wingvent
Ferrari|Roma|slimeyes tailbar
Ferrari|Portofino|eggcrate ringtail
Ferrari|Purosangue|slimeyes pipesquad blackroof
Ferrari|.|eggcrate ringtail
Lamborghini|Miura|louvrerear popups sidescoop
Lamborghini|LP400|popups sidescoop scissor dial
Lamborghini|Countach|popups sidescoop strakes bigwing
Lamborghini|LM002|powerdome sparedoor knobbly bullbar
Lamborghini|Urraco|popups louvrerear
Lamborghini|Jalpa|popups louvrerear blackroof
Lamborghini|Diablo|popups scissor bigwing
Lamborghini|SV.*Murc|scissor bigwing sidescoop
Lamborghini|Murci|scissor sidescoop pipescentre
Lamborghini|Gallardo|sidescoop pipesquad lip
Lamborghini|SVJ|claws bigwing pipeshigh scissor
Lamborghini|Aventador|ytail scissor pipescentre
Lamborghini|STO|ytail snorkelroof bigwing
Lamborghini|Hurac|ytail sidescoop pipesquad
Lamborghini|Urus|ytail pipesquad blackroof
Lamborghini|Revuelto|ytail pipeshigh scissor
Lamborghini|.|ytail sidescoop hexmouth
Maserati|Ghibli SS|trident popups wingvent
Maserati|Bora|trident popups louvrerear
Maserati|Merak|trident popups buttress
Maserati|MC12|trident snorkelroof bigwing
Maserati|MC20|trident sidescoop pipescentre
Maserati|.|trident gills pipesovals
Alfa Romeo|GTA$|scudetto round4big stripe1
Alfa Romeo|Sprint GTA|scudetto round4big stripe1
Alfa Romeo|33 Stradale|scudetto round2 sidescoop
Alfa Romeo|Montreal|scudetto naca gills round4
Alfa Romeo|SZ|scudetto round4 lip
Alfa Romeo|8C|scudetto ringtail pipesovals powerdome
Alfa Romeo|4C|scudetto louvrerear sidescoop
Alfa Romeo|Giulia Quad|scudetto louvres pipesquad
Alfa Romeo|Spider 105|scudetto round2 chromebumpers
Alfa Romeo|Brera|scudetto halo glassroof
Alfa Romeo|GTV6|scudetto powerdome round4
Alfa Romeo|GTV|scudetto quadpods twinbulge
Alfa Romeo|75|scudetto tailpanel lip
Alfa Romeo|155|scudetto bigwing splitter
Alfa Romeo|Tonale|scudetto claws tailbar
Alfa Romeo|.|scudetto dial
McLaren|F1 LM|snorkelroof bigwing splitter pipesquad
McLaren|F1|snorkelroof ringtail sidescoop
McLaren|SLR|star sidepipes gills
McLaren|P1|sidescoop bigwing pipescentre eyebrow
McLaren|Senna|bigwing snorkelroof canards
McLaren|Elva|tonneau sidescoop pipeshigh
McLaren|765|eyebrow sidescoop pipesquad ducktail
McLaren|600LT|eyebrow sidescoop pipeshigh
McLaren|Artura|eyebrow sidescoop pipeshigh tailbar
McLaren|GT$|eyebrow sidescoop tailbar
McLaren|.|eyebrow sidescoop diffuser
Aston Martin|DB[456]|shield wingvent wires
Aston Martin|DB4 GT|shield wingvent wires nostrils
Aston Martin|One-77|shield gills sideblade
Aston Martin|Vulcan|shield bigwing sidepipes
Aston Martin|Valkyrie|shield sidescoop snorkelroof
Aston Martin|DBX|shield pipesovals roofspoiler
Aston Martin|V8 Vantage \(AM|shield powerdome fogpair
Aston Martin|.|shield wingvent ctail
Jaguar|E-Type|oval wires powerdome chromebumpers
Jaguar|XJR-15|popups bigwing snorkelroof
Jaguar|XJ220|sidescoop popups tailpanel
Jaguar|XJ6|round4 uprightbars chromebumpers
Jaguar|XJ8|round4 oval chromestrip
Jaguar|XJR|round4 mesh louvres
Jaguar|XJ-S|buttress squarebig chromestrip
Jaguar|S-Type|oval round4 chromestrip
Jaguar|F-Type|oval pipesquad powerdome
Jaguar|XKR|oval louvres pipesovals
Jaguar|Project 8|oval bigwing louvres
Jaguar|XFR|oval louvres pipesquad
Jaguar|F-Pace|oval roofspoiler
Jaguar|.|oval chromestrip
Land Rover|Series I|slots7 round2 sparebonnet steels
Land Rover|Range Rover Classic|slimbar sparedoor whiteroof
Land Rover|Defender 90 D240|whiteroof sparedoor snorkel round2
Land Rover|Defender|sparedoor round2 roofbox snorkel
Land Rover|P38|slimbar roofbox steps
Land Rover|Discovery 1|sparedoor bullbar roofbox
Land Rover|Discovery|slimbar roofbox steps
Land Rover|Freelander|sparedoor lowerclad
Land Rover|Velar|slimeyes blackroof turbofan
Land Rover|.|blackroof gills pipesovals
Lotus|Seven|wires round2
Lotus|Esprit Turbo|popups louvrerear blackwheels
Lotus|Esprit|popups sidescoop lip
Lotus|2-Eleven|rollhoops bigwing splitter
Lotus|Evija|slimeyes sidescoop tailbar
Lotus|Emira|sidescoop claws diffuser
Lotus|Exige|snorkelroof bigwing sidescoop
Lotus|Evora|sidescoop diffuser pipescentre
Lotus|Elise|sidescoop rollhoops round2tail
Lotus|.|sidescoop diffuser
Ford|GT40|gulf sidescoop wires nostrils
Ford|GT \(Mk2\)|buttress stripes2 pipeshigh ringtail
Ford|^GT$|stripes2 sidescoop round2tail|2000
Ford|Capri|round4 powerdome blackwheels
Ford|RS500|hoopwing blackbonnet spots
Ford|RS Cosworth|bigwing louvres mudflaps
Ford|Sierra|bigwing louvres whitewheels
Ford|RS200|snorkelroof spots rally mudflaps
Ford|Escort RS|bigwing louvres whitewheels
Ford|Escort Mk1|round2 offstripe steels fogpair
Ford|Escort 1\.3|squarebig rubstrip
Ford|Cortina|round2 sidestripeblk steels
Ford|Boss 429|scoop sidestripeblk clawtail
Ford|Boss 302 S|clawtail stripes2blk splitter
Ford|Boss 302|clawtail blackbonnet sidestripeblk
Ford|Mach 1|clawtail blackbonnet ducktail
Ford|Shelby GT350|clawtail stripes2 naca
Ford|GT500|clawtail stripes2 nostrils bigwing
Ford|Focus RS Mk1|bigwing fogpair mesh
Ford|Focus RS500|bigwing blackwheels louvres
Ford|Focus RS|bigwing hexmouth pipesovals
Ford|Focus ST170|oval fogpair
Ford|Focus ST|hexmouth roofspoiler pipescentre
Ford|Fiesta ST|hexmouth roofspoiler redcal
Ford|Fiesta|hexmouth roofspoiler
Ford|Puma Racing|oval bigwing mesh
Ford|Puma ST|hexmouth roofspoiler blackroof
Ford|Puma|oval eyebrow
Ford|Ka|oval fatbumpers
Ford|Mondeo|oval mesh lip
Ford|Galaxy|hexmouth roofbox
Ford|Transit|threebar rubstrip steels
Ford|.|oval chromestrip
Chevrolet|C2|popups louvrerear sidepipes
Chevrolet|C3|popups powerdome ringtail
Chevrolet|C4|popups gills squarebig
Chevrolet|C5|popups ringtail nostrils
Chevrolet|C6 ZR1|slimeyes powerdome gills ringtail
Chevrolet|C6|gills ringtail splitter
Chevrolet|C7|ytail pipestrio louvres
Chevrolet|C8 Z06|sidescoop pipescentre bigwing
Chevrolet|C8|sidescoop pipesquad slimeyes
Chevrolet|Z/28$|stripes2 scoop round2tail
Chevrolet|Chevelle|stripes2 powerdome round4
Chevrolet|Camaro Z28|bigwing louvres splitter
Chevrolet|Camaro ZL1|blackbonnet ringtail splitter
Chevrolet|Camaro|powerdome stripes2blk
Chevrolet|El Camino|stakebed stripes2 powerdome
Chevrolet|Nova|scoop sidestripe
Chevrolet|Monte|round4 whiteroof chromebumpers
Chevrolet|.|stripes2 scoop
Dodge|Charger Daytona|bigwing sidestripe scoop
Dodge|Charger 500|crosshair buttress tailbar
Dodge|Charger R/T|slimbar buttress round2tail sidestripeblk
Dodge|Challenger R/T Hemi|shaker round4 sidestripeblk
Dodge|Viper RT|sidepipes crosshair stripes2
Dodge|Viper GTS|doublebubble stripes2 crosshair
Dodge|ACR|bigwing canards sidepipes crosshair
Dodge|Viper|sidepipes crosshair gills
Dodge|Demon|scoop blackbonnet tailbar
Dodge|Hellcat|louvres ringtail scoop
Dodge|Redeye|nostrils tailbar round4
Dodge|Challenger|nostrils tailbar stripes2blk
Dodge|Durango|crosshair scoop roofbox
Dodge|Neon|crosshair scoop bigwing
Dodge|.|crosshair tailbar
Toyota|2000GT|popups fogpair wires
Toyota|AE86|popups two_tone_silver sidestripeblk
Toyota|Levin|squarebig two_tone_silver
Toyota|MR2.*(AW11|Mk1)|popups sidescoop lip
Toyota|MR2.*(ZZW30|Mk3)|rollhoops sidescoop
Toyota|MR2 Roadster|rollhoops sidescoop
Toyota|MR2|popups sidescoop bigwing
Toyota|Supra Mk3|popups blackroof lip
Toyota|Supra Mk4|hoopwing ringtail fogpair
Toyota|Supra|doublebubble sidescoop ducktail
Toyota|ST185|popups louvres whitewheels rally
Toyota|ST205|quadpods bigwing nostrils
Toyota|GR Yaris|hexmouth blackroof roofspoiler mesh
Toyota|GR Corolla|hexmouth pipestrio roofspoiler
Toyota|GR86|ducktail wingvent pipesovals
Toyota|GT86|wingvent diffuser pipesovals
Toyota|Starlet|scoop sidestripe
Toyota|Soarer|slimbar tailpanel
Toyota|Land Cruiser|threebar sparedoor bullbar snorkel
Toyota|Hilux|stakebed knobbly snorkel
Toyota|Camry|slimbar chromestrip
Toyota|bZ4X|noGrille blackroof slimeyes
Toyota|Prius|matrixlow lip turbofan
Toyota|C-HR|matrixlow blackroof
Toyota|.|oval roofspoiler
Nissan|Hakosuka|ringtail round4 lip fatbumpers
Nissan|240Z|round2 wires ducktail
Nissan|R32|ringtail bigwing slimbar
Nissan|R33|ringtail bigwing powerdome
Nissan|R34|ringtail bigwing diffuser nostrils
Nissan|R35|ringtail pipesquad gills
Nissan|GT-R NISMO|ringtail bigwing canards
Nissan|S15|slimeyes bigwing
Nissan|S14|eyebrow lip
Nissan|S13|popups tailpanel
Nissan|200SX|slimeyes tailpanel
Nissan|300ZX|slimbar targa tailpanel
Nissan|350Z Roadster|rollhoops ctail
Nissan|350Z|ctail powerdome pipesovals
Nissan|370Z|ytail ducktail pipesovals
Nissan|Pulsar|scoop nostrils spots
Nissan|Stagea|ringtail roofbox
Nissan|Juke|quadpods roofspoiler
Nissan|Micra|bugeye steels
Nissan|.|splitnose chromestrip
Subaru|SVX|slimbar glassroof blackroof
Subaru|22B|scoop bigwing gold fogpair
Subaru|Blobeye|scoop bigwing gold
Subaru|UK300|scoop bigwing gold spots
Subaru|P1|scoop bigwing splitter gold
Subaru|S204|scoop bigwing mesh
Subaru|Hatch|scoop roofspoiler pipesquad
Subaru|GH|scoop roofspoiler gold
Subaru|Final|scoop bigwing pipesquad gold
Subaru|Wagon|scoop roofbox gold
Subaru|Impreza|scoop bigwing gold mudflaps
Subaru|BRZ|wingvent ducktail pipesovals
Subaru|Legacy RS|scoop fogpair rally
Subaru|Forester|scoop roofbox lowerclad
Subaru|Outback|lowerclad roofbox fogpair
Subaru|Vivio|bugeye scoop
Subaru|.|scoop fogpair
Lancia|Beta|uprightbars round4 louvrerear
Lancia|Delta S4|naca bigwing round4
Lancia|Delta|round4 louvres rally whitewheels roofspoiler
Lancia|Thema 8|uprightbars lip chromestrip
Lancia|Thema|uprightbars chromestrip
Lancia|Stratos|popups hoopwing rally louvrerear
Lancia|Fulvia|round4big chromebumpers
Lancia|Montecarlo|popups buttress
Lancia|037|snorkelroof bigwing rally louvrerear
Lancia|.|uprightbars round4
Opel|Kadett|slimbar roofspoiler sidestripeblk
Rover|SD1|slimbar ducktail sidestripeblk
Rover|75|uprightbars chromestrip
Rover|.|uprightbars roofspoiler
MG|Maestro|squarebig sidestripeblk dial
MG|MGB|oval chromebumpers wires
Reliant|.|whiteroof steels
Robin Reliant|.|whiteroof steels
Renault|Williams|gold powerdome fogpair
Renault|5 GT Turbo|fatbumpers sidestripeblk scoop
Renault|5 Turbo|fatbumpers sidescoop louvrerear
Renault|Clio V6|sidescoop roofspoiler pipescentre
Renault|Clio 16v|twinbulge fogpair
Renault|Clio|roofspoiler diffuser mesh
Renault|Megane RS|pipescentre roofspoiler splitter
Renault|Megane|oval rubstrip
Renault|Twingo GT|sidestripe roofspoiler
Renault|Twingo|bugeye glassroof
Renault|8 Gordini|stripes2 round2 steels
Renault|19|lip rubstrip
Renault|Laguna Sport|splitnose pipesovals
Renault|Laguna|splitnose rubstrip
Renault|Zoe|noGrille blackroof
Renault|.|splitnose rubstrip
Peugeot|Rallye S|whitewheels rally sidestripeblk
Peugeot|106 Rallye|whitewheels rally
Peugeot|205 GTI|rubstrip fogpair dial
Peugeot|205|fatbumpers steels
Peugeot|309|rubstrip lip dial
Peugeot|405|tailpanel mesh
Peugeot|406|eyebrow ringtail
Peugeot|504|round4 chromebumpers
Peugeot|306 Rallye|blackwheels fogpair roofspoiler
Peugeot|306|roofspoiler fogpair mesh
Peugeot|206 GTI|claws roofspoiler
Peugeot|206|eyebrow rubstrip
Peugeot|307|glassroof eyebrow
Peugeot|308 GTI|claws pipesovals redcal
Peugeot|208|claws blackroof roofspoiler
Peugeot|e-208|claws noGrille blackroof
Peugeot|107|bugeye steels
Peugeot|.|fogpair rubstrip
Citroen|2CV|round2 bugeye steels whiteroof
Citroen|Saxo|roofspoiler fogpair rubstrip
Citroen|AX|fatbumpers sidestripe
Citroen|XM|slimbar lip glassroof
Citroen|Xantia|slimbar lip mesh
Citroen|BX|slimbar roofspoiler rubstrip
Citroen|Xsara Picasso|glassroof rubstrip
Citroen|Xsara|roofspoiler mesh
Citroen|C3 Aircross|matrixlow blackroof lowerclad
Citroen|C1|bugeye blackroof
Citroen|C4|matrixlow rubstrip
Citroen|.|slimbar rubstrip
Vauxhall|VX220|sidescoop rollhoops
Vauxhall|Nova|fatbumpers sidestripe
Vauxhall|Corsa A|squarebig rubstrip
Vauxhall|Corsa D|hexmouth roofspoiler pipescentre
Vauxhall|Corsa B|roofspoiler fogpair
Vauxhall|Corsa|oval steels
Vauxhall|Monaro|nostrils pipesquad
Vauxhall|VXR8|louvres bigwing pipesquad
Vauxhall|Calibra|slimeyes lip mesh
Vauxhall|Cavalier|lip rubstrip mesh
Vauxhall|Astra Mk1|squarebig sidestripeblk rostyle
Vauxhall|Mk2|squarebig rubstrip roofspoiler
Vauxhall|Turbo|louvres roofspoiler
Vauxhall|VXR|hexmouth roofspoiler pipesovals
Vauxhall|Omega|slimbar chromestrip
Vauxhall|Vectra|slimbar lip
Vauxhall|.|oval roofspoiler
Mazda|NA|popups oval ducktail
Mazda|MX-5 NB Turbo|oval bugeye rollhoops mesh
Mazda|MX-5 NB|oval rollhoops
Mazda|MX-5 NC|oval rollhoops pipesovals
Mazda|MX-5 ND RF|buttress slimeyes
Mazda|MX-5 ND|slimeyes rollhoops ctail
Mazda|Mazdaspeed|oval scoop rollhoops
Mazda|MX-5|popups rollhoops
Mazda|FD|popups doublebubble hoopwing
Mazda|RX-7|popups louvrerear tailpanel
Mazda|RX-8|gills twinbulge widemouth
Mazda|323 GTX|popups louvres rally
Mazda|GT-R|scoop spots bigwing
Mazda|MPS|scoop widemouth roofspoiler
Mazda|Cosmo|slimbar tailpanel
Mazda|.|widemouth roofspoiler
Triumph|.|popups sidestripeblk blackwheels
AMC|Pacer|glassroof chromebumpers slimbar
AMC|.|stripes2 scoop
Cadillac|Eldorado|fins chromebumpers eggcrate
Cadillac|.|crosshair towers pipesquad
Saab|9-3 Viggen|splitnose lip turbofan
Saab|99|splitnose louvres turbofan
Saab|900 Turbo Cab|splitnose dial rollhoops
Saab|900|splitnose dial ducktail
Saab|96|oval chromebumpers steels
Saab|.|splitnose tailbar dial
Bentley|Turbo R|uprightbars round4 chromestrip
Bentley|Continental T|shield round4 louvres
Bentley|Bentayga|star round4big pipesovals
Bentley|.|shield round4big pipesovals chromestrip
Honda|NSX NA|popups tailbar sidescoop
Honda|NSX NC|claws sidescoop blackroof
Honda|S2000|wingvent rollhoops pipesovals
Honda|S660|rollhoops slimeyes
Honda|Beat|rollhoops sidescoop
Honda|Type R FL5|hexmouth bigwing pipestrio
Honda|FK8|hexmouth bigwing pipestrio canards
Honda|FK2|hexmouth bigwing gills pipesquad
Honda|FN2|slimbar lip pipesovals noGrille
Honda|EP3|slimeyes roofspoiler whitewheels
Honda|EK9|bigwing redcal whitewheels
Honda|Integra Type R DC5|slimeyes bigwing
Honda|Integra|quadpods bigwing whitewheels
Honda|CR|popups blackroof
Honda|Prelude|slimbar tailpanel
Honda|Legend|slimbar chromestrip
Honda|Accord Type R|bigwing mesh
Honda|.|slimbar roofspoiler
Mini|R53 JCW|scoop whiteroof stripes2
Mini|R53|scoop whiteroof round2
Mini|R56|scoop blackroof round2 pipescentre
Mini|GP|bigwing scoop round2
Mini|F56|round2 stripes2 pipescentre
Mini|1275GT|stripe1 sidestripeblk rostyle
Mini|Cooper S Mk1|whiteroof round2 fogpair stripes2
Mini|Cooper D|round2 whiteroof
Mini|.|whiteroof round2 steels
Lexus|LFA|pipestrio sidescoop spindle
Lexus|IS-F|spindle louvres pipesquad
Lexus|RC|spindle ducktail pipesquad
Lexus|LS400|uprightbars chromestrip
Smart|.|rollhoops two_tone_silver round2
Skoda|Estelle|squarebig steels chromestrip
Skoda|vRS Mk1|shield roofspoiler redcal
Skoda|RS Mk|tiger pipesovals lip
Skoda|Fabia vRS|shield blackroof roofspoiler
Skoda|Kodiaq|shield pipesovals roofbox
Skoda|.|shield chromestrip
SEAT|600|round2 chromebumpers steels
SEAT|Arosa|bugeye steels
SEAT|Cupra R Mk1|splitter roofspoiler redcal
SEAT|Supercopa|bigwing splitter stripe1
SEAT|Cupra|hexmouth roofspoiler pipesquad
SEAT|.|hexmouth roofspoiler
Seat|.|hexmouth roofspoiler
Mitsubishi|Evolution (I|III)$|scoop fogpair bigwing
Mitsubishi|Evo IV|spots bigwing louvres
Mitsubishi|Tommi|bigwing stripes2 spots mudflaps
Mitsubishi|Evolution V$|bigwing louvres mudflaps
Mitsubishi|Evo VII$|bigwing louvres fogpair
Mitsubishi|Evo|bigwing louvres nostrils canards
Mitsubishi|3000|popups hoopwing sidescoop
Mitsubishi|GTO|popups hoopwing sidescoop
Mitsubishi|Galant|scoop spots rally
Mitsubishi|Eclipse|powerdome bigwing
Mitsubishi|Starion|popups blackroof louvres
Mitsubishi|FTO|sidescoop lip mesh
Mitsubishi|.|slimbar rubstrip
Koenigsegg|Gemera|sidescoop pipeshigh glassroof
Koenigsegg|Regera|sidescoop pipescentre ducktail
Koenigsegg|Jesko|bigwing snorkelroof pipescentre
Koenigsegg|One:1|bigwing snorkelroof canards
Koenigsegg|Agera RS|bigwing splitter sidescoop
Koenigsegg|.|sidescoop pipesquad rollhoops
Pagani|Zonda C12|quadpods pipescentre bigwing
Pagani|Cinque|snorkelroof pipescentre bigwing
Pagani|Zonda|snorkelroof pipescentre lip
Pagani|Huayra BC|pipescentre bigwing canards
Pagani|.|pipescentre sidescoop slimeyes
Caterham|.|wires stripe1
TVR|Sagaris|gills pipeshigh bigwing
TVR|350i|popups louvres lip
TVR|V8S|powerdome sidepipes fogpair
TVR|Griffith|sidepipes powerdome round2
TVR|Cerbera|louvres sidepipes
TVR|Tuscan|nostrils louvres round4
TVR|.|nostrils gills lip
Morgan|.|wires fogpair
Datsun|Z S30|round2 ducktail powerdome
Datsun|280ZX|targa squarebig gold
Datsun|510|round4 sidestripe steels
Datsun|1200|round2 sidestripeblk steels
Datsun|200SX|square4 lip
Datsun|.|round2 rollhoops chromebumpers
Hyundai|Ioniq|noGrille roofspoiler matrixlow tailbar
Hyundai|N$|hexmouth bigwing pipesovals redcal
Hyundai|Project C|hexmouth bigwing blackwheels
Hyundai|N Performance|hexmouth roofspoiler redcal
Hyundai|Genesis|hexmouth lip pipesovals
Hyundai|.|hexmouth rubstrip
Kia|EV6|noGrille tailbar slimeyes
Kia|Stinger|tiger louvres tailbar pipesquad
Kia|.|tiger rubstrip
Fiat|Uno|squarebig sidestripe roofspoiler
Fiat|131|round4 bigwing rally
Fiat|Barchetta|bugeye chromestrip
Fiat|Stilo|roofspoiler mesh
Fiat|124 Spider|blackbonnet pipesquad
Fiat|X1/9|popups targa
Fiat|500|round2 sidestripe whiteroof
Fiat|.|slimbar roofspoiler
Suzuki|Cappuccino|targa rollhoops
Suzuki|Jimny|slots7 sparedoor knobbly round2
Suzuki|SJ|slots7 sparedoor whiteroof
Suzuki|Vitara|sparedoor lowerclad
Suzuki|Swift Sport|blackroof roofspoiler pipesovals
Suzuki|Ignis Sport|whitewheels scoop
Suzuki|.|bugeye rubstrip
Rolls-Royce|.|pantheon round4big chromestrip
Bugatti|EB110|horseshoe sidescoop louvrerear
Bugatti|Bolide|horseshoe bigwing snorkelroof
Bugatti|Tourbillon|horseshoe pipeshigh tailbar
Bugatti|.|horseshoe cline tailbar
Daewoo|.|bugeye rubstrip
Daihatsu|.|squarebig rubstrip
Lada|Niva|round2 sparedoor knobbly roofbox
Lada|.|squarebig chromebumpers steels
Austin|.|slimbar chromebumpers rostyle
Pontiac|GTO LS1|splitnose nostrils
Pontiac|GTO Judge|splitnose sidestripe ducktail scoop
Pontiac|Super Duty|splitnose blackbonnet shaker gold
Pontiac|.|splitnose shaker louvres
Plymouth|Barracuda|eggcrate shaker sidestripeblk
Plymouth|.|round4 shaker sidestripeblk
De Tomaso|.|popups louvrerear sidescoop pipesquad
Alpine|1600|round4big fogpair louvrerear
Alpine|.|round4 cove pipescentre
Infiniti|.|shield pipesovals
Tesla|Model S Plaid|noGrille diffuser slimeyes
Tesla|Model X|noGrille glassroof roofspoiler
Tesla|Model 3|noGrille glassroof lip
Tesla|.|noGrille chromestrip
Rimac|.|noGrille sidescoop tailbar
Polestar|Polestar 1|hammer towers gold
Polestar|.|hammer tailbar gold
SSC|.|slimeyes sidescoop bigwing
Hennessey|.|snorkelroof pipescentre nostrils bigwing
Ariel|.|bigwing rollhoops
BAC|.|splitter canards
Bristol|.|louvres sidepipes gills
Noble|.|sidescoop bigwing ringtail
Radical|.|splitter canards
Westfield|.|round2 wires
VinFast|.|noGrille tailbar blackroof
BYD|.|noGrille tailbar roofspoiler
Dacia|.|lowerclad rubstrip
Morris|.|woodie oval steels
Jeep|Wrangler|slots7 sparedoor knobbly round2
Jeep|Cherokee|slots7 roofbox rubstrip
Isuzu|.|sparedoor bullbar roofbox
Hummer|H1|slots7 knobbly snorkel rooflights
Hummer|.|slots7 sparedoor bullbar
Ineos|.|sparedoor round2 roofbox snorkel
Bedford|.|squarebig steels
DeLorean|.|louvrerear squarebig turbofan
MG|Midget|oval chromebumpers wires
MG|MGF|bugeye sidescoop
MG|ZT|uprightbars bigwing pipesquad
MG|ZR|splitter roofspoiler mesh
Austin-Healey|.|oval wires sidestripe
Hillman|.|round2 chromestrip steels
Yugo|.|squarebig fatbumpers
Trabant|.|round2 whiteroof steels
Wartburg|.|oval whiteroof chromebumpers
Tatra|.|round4big louvrerear chromebumpers
GAZ|.|uprightbars round2 chromebumpers
Moskvich|.|eggcrate round2 chromebumpers
Chrysler|PT|eggcrate chromestrip
Chrysler|300C|eggcrate squarebig deepdish
Chrysler|Crossfire|twinbulge widemouth lip
Peel|.|round2 steels
Messerschmitt|.|bugeye steels
`;
export const RULES = TEXT.trim().split('\n').map(line => {
  const bits = line.split('|');
  // the pattern itself may contain "|", so take make from the front and the rest from the back
  const make = bits.shift();
  const nums = []; while (/^\d{4}$/.test(bits.at(-1))) nums.unshift(+bits.pop());
  const f = bits.pop().split(' '), re = new RegExp(bits.join('|'), 'i');
  return [make, re, { f, from: nums[0], to: nums[1] }];
});
