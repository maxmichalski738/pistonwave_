// The daily expeditions. Seven worlds, each with its own road layout and hazards, and a bank of briefs.
// One brief a day, stepping through the worlds in turn, so the same place never comes up two days running.
const P = (...a) => a;                                   // road points as [x, z]
const KEYS = ['cityBoilKit','cityBoil','cityOk','wheelKit','wheel','ridgeOk','beltKit','belt','lakeOk','fordKit','ford','fordOk','slide','climbOk','darkKitCamp','darkKit','darkCamp','dark','end'];
const E = list => Object.fromEntries(KEYS.map((k, i) => [k, list[i]]));

const jungle = {
  id: 'jungle', name: 'The jungle', drive: 'left', weather: 'rain', bikes: true, stalls: true, palms: true, wildlife: true, crocs: true,
  traffic: [[0xf4f1e6, 0x1656c4], [0xd8342a, 0xf6e7b4], [0xf4f1e6, 0x1d6b4f]],
  roads: { head: P([-62, 24], [-50, 19], [-38, 22]), ridge: P([-31, 11], [-24, 1], [-13, 4]), lake: P([-30, 33], [-16, 39], [-3, 29], [-6, 13]), tail: P([0, 1], [11, -3], [20, 8], [30, 13], [36, -2], [45, -19], [56, -23]), phase: 0 },
  land: [0xb9a06a, 0x8f9c48, 0x7f8a42, 0x3c6a32], patch: [0xc2a558, 0x4f7a30], earth: 0xa6532f, verge: [0xb89a72, 0xaa8250], high: 0x8d8176,
  dirt: '#75503a', clay: '#83321a', waterColour: [0x1d5f6e, 0x63a7a0], grass: [0xc4ae62, 0x9ba43c, 0x4f8c2c], bush: [0x7d8a34, 0x3b7a30],
  forests: [[330, 30, 69, -44, 46, 'round', 0x34802f], [160, 30, 69, -44, 46, 'pine', 0x1f5a2e], [70, -38, 30, -44, 46, 'flat', 0x6f8a2c], [60, 6, 30, -20, 30, 'round', 0x34802f]],
  walls: [0xf2dfb2, 0xe8a05a, 0x8fcac4, 0xe58571, 0xf4efe0, 0xb9d06f, 0x8aa7e0], roofs: [0xb8392b, 0x7d8890, 0x2f7d8a, 0x9a5a32],
  places: { town: 'Kampala', ridge: 'The ridge', lake: 'The lake road', ford: 'The ford', climb: 'Red clay climb', final: 'Rainforest' },
  flags: ['KAMPALA', 'THE RIDGE', 'LAKE ROAD', 'THE FORD', 'RED CLIMB', 'THE END'],
  routes: { ridge: ['Ridge track', 'Short and rough. Wheels and undersides suffer.'], lake: ['Lake road', 'Long and smooth, with hours of heat. Reliability matters a lot.'] },
  steps: [['Kampala at rush hour.', 'Minibus taxis from every side and nowhere for the heat to go.'], ['Ridge or lake road?', 'Short and sharp, or long and hot.'], ['A river with no bridge,', 'after a week of rain.'], ['Red clay', 'and an afternoon storm.'], ['Rainforest at dusk,', 'on a track that barely exists.']],
  helper: ['Moses the mechanic', 'MOSES'], stranded: { city: 'in Kampala', route: 'on the way', ford: 'in the river', climb: 'on the clay', forest: 'in the forest' },
  ford: ['The river is up', 'Brown water, moving fast, and no bridge. What do you do?'], dusk: ['Ten miles of forest, and the light is going', 'The track ahead barely exists.'],
  ev: E(['Boiling over in the jam. Hose clip from your tool roll sorts it.', 'Boiling over in the jam. An hour on the verge with the bonnet up.', 'You clear Kampala, but one wing mirror now belongs to a minibus.',
    'A rock takes out a front wheel. You packed a spare.', 'A rock takes out a front wheel. With no spare, you have a long and ugly wait.', 'Over the ridge. That sounded expensive underneath.',
    'Fan belt snaps on the lake road. You have the tools.', 'Fan belt snaps in the midday sun. You wait, and wait.', 'The lake road. Long, hot and gloriously dull.',
    'Stuck in the middle of the river, you tie the tow rope to a tree and drag yourself out.', 'Stuck mid-river with water in the footwells.', 'Across the river behind a proper bow wave.',
    'The storm breaks. You slide backwards into the bank.', 'Sideways up the clay, and somehow still going up.',
    'A branch takes a headlight, and the tool roll fixes it.', 'Your headlights die, so you fix them with a torch in your teeth.', 'A hidden log cracks something underneath. You limp on.', 'Your headlights die and you find a tree with your bumper.', 'Branches down both sides, and then daylight. You made it.'])
};

const mountain = {
  id: 'mountain', name: 'The mountain', drive: 'right', weather: 'snow', stalls: false,
  traffic: [[0xf2f2ee, 0x2e5a7a], [0xc8a03a, 0x2a2e34], [0x2a3a4a, 0xa8322a]],
  // switchbacks: the road folds back and forth up one big peak to the summit
  roads: { head: P([-62, 34], [-48, 36], [-34, 30]), ridge: P([-18, 33], [6, 30], [-10, 16], [-26, 12]), lake: P([-30, 42], [-2, 43], [26, 38], [38, 24], [8, 18], [-28, 14]), tail: P([-32, 0], [-14, -6], [16, -2], [42, 2], [50, -12], [22, -18], [2, -24], [6, -36], [28, -35], [40, -26]), phase: 0 },
  peak: { x: 30, z: -26, r: 46, h: 24 }, noRiver: true,
  land: [0x7f9a4a, 0x6f8a46, 0x8a8478, 0xa9a49a], patch: [0x9a9060, 0x5a7a34], earth: 0x7a6252, verge: [0x9a917c, 0x8a8270], high: 0x746d68, snowline: 9,
  dirt: '#7d6a58', clay: '#6a5648', waterColour: [0x1b3a46, 0x52808a], grass: [0x8f9a4e, 0x7c8a46, 0x7a8a5a], bush: [0x6f7a3e, 0x4f6a48],
  forests: [[240, -68, -36, -44, 20, 'pine', 0x2a5638], [120, -44, -8, -44, -12, 'pine', 0x2f5a3a], [70, 44, 69, 10, 46, 'pine', 0x2a5638]],
  walls: [0xd8d2c4, 0x9a6a44, 0xf2efe8, 0xb7b1a5, 0x8a5a3a, 0xe8e4da, 0xaaa59a], roofs: [0x7a3428, 0x3f454e, 0xf4f7fa, 0x6a5248],
  places: { town: 'The village', ridge: 'Goat track', lake: 'The pass road', ford: 'The rockfall', climb: 'Black ice', final: 'The summit' },
  flags: ['THE VILLAGE', 'GOAT TRACK', 'PASS ROAD', 'ROCKFALL', 'BLACK ICE', 'SUMMIT'],
  routes: { ridge: ['Goat track', 'Straight up, loose and brutal. Ground clearance matters.'], lake: ['Pass road', 'Twice as far on hairpins. The engine never gets a rest.'] },
  steps: [['Out of the village,', 'with the engine cold and the whole street watching.'], ['Goat track or pass road?', 'Steep and loose, or long and twisting.'], ['A rockfall', 'across the only way through.'], ['Black ice', 'on the hairpins.'], ['The summit at dusk,', 'in thin air, with the brakes remembering everything.']],
  helper: ['Ueli with the snow tractor', 'UELI'], stranded: { city: 'in the village', route: 'on the way up', ford: 'in the rockfall', climb: 'on the ice', forest: 'below the summit' },
  ford: ['Half the mountain is in the road', 'Rocks the size of armchairs. What do you do?'], dusk: ['The last thousand feet, and the sun has gone', 'There is no barrier, there are no lights and the drop is enormous.'],
  ev: E(['Stalls in front of the bakery. Tool roll, one loose lead, fixed.', 'Refuses to start in front of the whole village. An hour of advice.', 'Out of the village to scattered applause.',
    'A sharp edge opens a tyre. Spare on, in the snow.', 'A sharp edge opens a tyre, and with no spare it is a very long walk.', 'Up the goat track. The goats were unimpressed.',
    'A coolant hose bursts on hairpin thirty, so you tape it up.', 'A coolant hose bursts on hairpin thirty. You wait for it to freeze shut.', 'Forty hairpins, one coach, no overtaking.',
    'Beached on a boulder. Tow rope round another, and drag.', 'Beached on a boulder with two wheels in the air.', 'Threaded through the rocks with an inch to spare.',
    'Black ice sends you into a slow, graceful spin towards the edge.', 'Sideways over the ice and, against reason, upwards.',
    'The wiper motor freezes, and the tool roll fixes it.', 'The headlights freeze, and you rewire them with numb fingers.', 'A drift hides a kerb. You limp the last mile.', 'You meet the only wall on the mountain.', 'No more road, no more up. The summit is yours.'])
};

const salt = {
  id: 'salt', name: 'The salt flat', drive: 'right', weather: 'dust', stalls: false, flat: true,
  traffic: [[0xf2efe8, 0xd8342a], [0x1656c4, 0xf2efe8], [0xf2b311, 0x2a2e34]],
  roads: { head: P([-64, -6], [-52, -4], [-40, -8]), ridge: P([-26, -26], [-4, -32], [6, -20]), lake: P([-32, 14], [-24, 34], [2, 38], [8, 16]), tail: P([10, 0], [24, -6], [38, 12], [50, 14], [58, -2], [62, -20]), phase: 0 },
  riverAt: -9, land: [0xece6da, 0xf4f0e6, 0xf2eee4, 0xe4dccb], patch: [0xffffff, 0xd8cfbd], earth: 0xc9bda6, verge: [0xd8d0bf, 0xd2c8b4], high: 0xb0805a, rim: true, bare: true,
  dirt: '#d9d2c2', clay: '#c4b69a', waterColour: [0x5a9aa0, 0xbfe0d8], grass: [0xc9bd98, 0xc9bd98, 0xc9bd98], bush: [0xb0a47a, 0xb0a47a],
  forests: [], walls: [0xd8d2c4, 0xc4683a, 0x8aa0a8, 0xe8d8a8, 0xb8b4aa, 0x9a5a3a, 0xf2efe8], roofs: [0xaab0b6, 0xc8ccd0, 0x9a3f22, 0x7d8890],
  places: { town: 'Base camp', ridge: 'Straight line', lake: 'The long way', ford: 'The brine', climb: 'Soft crust', final: 'The measured mile' },
  flags: ['BASE CAMP', 'STRAIGHT', 'LONG WAY', 'BRINE', 'SOFT CRUST', 'FINISH'],
  routes: { ridge: ['Straight line', 'Short, over the crust nobody has tested. Light cars do better.'], lake: ['Marked route', 'Much longer, flat out in the heat, so reliability matters a lot.'] },
  steps: [['Base camp,', 'where someone is already laughing at your car.'], ['Straight line or marked route?', 'Gamble on the crust, or cook the engine.'], ['A sheet of brine', 'nobody mentioned.'], ['Soft crust', 'over grey soup.'], ['The measured mile,', 'as the light turns pink.']],
  helper: ['Carlos with the recovery truck', 'CARLOS'], stranded: { city: 'at base camp', route: 'out on the flat', ford: 'in the brine', climb: 'through the crust', forest: 'short of the line' },
  ford: ['That is not a mirage', 'Ankle deep brine, very salty, very wide. What do you do?'], dusk: ['The measured mile', 'The sun is going and so is the grip.'],
  ev: E(['Flat battery at the start line. Tool roll, jump wires, away.', 'Flat battery at the start line. An hour of humiliation.', 'Away from base camp in a tall white plume.',
    'A buried pipe takes a tyre. Spare on, on a surface like a frying pan.', 'A buried pipe takes a tyre. There is no spare and no shade either.', 'You go straight across while the crust creaks the whole way.',
    'Fan belt melts at full throttle. You have a new one.', 'Fan belt melts at full throttle. You sit inside the only shadow: your own.', 'The long way. Eighty miles of nothing at all.',
    'Sunk in the brine. Rope to a marker post and heave.', 'Sunk to the hubs in brine, rusting audibly.', 'Through the brine in a wall of spray.',
    'The back end lets go on the crust and you pirouette.', 'Over the soft patch without daring to lift off.',
    'Salt in everything. Scraped out with a screwdriver.', 'Lights short out with salt. Fixed by phone torch.', 'Something drops off. You go back for most of it.', 'Full throttle into a marker drum in the dusk.', 'Through the timing lights. Somebody checks the number twice.'])
};

const city = {
  id: 'city', name: 'The city', drive: 'left', weather: 'rain', bikes: false, stalls: false, allTarmac: true, flat: true,
  traffic: [[0x141414, 0xf2b311], [0xd8342a, 0xf6e7b4], [0x2a3a4a, 0xf2efe8]],
  // a street grid: long straights and square corners
  roads: { head: P([-64, 30], [-48, 30], [-36, 30]), ridge: P([-30, 26], [-30, 8], [-24, 4], [-8, 4]), lake: P([-18, 32], [-13, 34], [-12, 38], [-7, 40], [-4, 36], [-4, 12], [-6, 6]), tail: P([0, 4], [12, 4], [18, 0], [18, -18], [22, -22], [38, -22], [42, -18], [42, 4], [46, 8], [56, 8], [60, 2], [60, -28]), phase: 0 },
  riverAt: 2, land: [0x8a8e94, 0x84888e, 0x8f9298, 0x858a92], patch: [0x9aa0a6, 0x787c82], earth: 0x6f7276, verge: [0xb8b6ae, 0xb0aea6], high: 0x8a8e94, grid: true, bare: true,
  dirt: '#5a5a5e', clay: '#4a4a4e', waterColour: [0x223a40, 0x4a6a6a], grass: [0x6a8a3a, 0x6a8a3a, 0x6a8a3a], bush: [0x4f6e38, 0x4f6e38],
  forests: [[26, -68, 69, -44, 46, 'round', 0x4a7a34]], blocks: 150, walls: [0xb8584a, 0xd8cdb6, 0x9aa8b4, 0xc99a6a, 0xe8e4da, 0x7a8894, 0x8f6a58], roofs: [0x3f454e, 0x555c66, 0x7a3428, 0x2f343c],
  places: { town: 'The depot', ridge: 'Back streets', lake: 'Ring road', ford: 'The flooded underpass', climb: 'Cobbled hill', final: 'Old town' },
  flags: ['DEPOT', 'BACK STREETS', 'RING ROAD', 'UNDERPASS', 'COBBLES', 'FINISH'],
  routes: { ridge: ['Back streets', 'Short, potholed and full of skips, so your wheels will suffer.'], lake: ['Ring road', 'Long and jammed, where engines overheat. Reliability matters a lot.'] },
  steps: [['Out of the depot', 'straight into the rush hour.'], ['Back streets or ring road?', 'Potholes, or standing traffic.'], ['A flooded underpass', 'and no time to go round.'], ['A cobbled hill', 'in the rain.'], ['The old town at dusk,', 'all one-way streets and bollards.']],
  helper: ['Bev with the tow truck', 'BEV'], stranded: { city: 'outside the depot', route: 'in traffic', ford: 'under the bridge', climb: 'on the cobbles', forest: 'in the old town' },
  ford: ['The underpass is a swimming pool', 'A bus is floating in it. What do you do?'], dusk: ['The old town closes its gates', 'Narrow lanes, and everyone is out for dinner.'],
  ev: E(['Overheats at the lights. Tool roll, one clip, gone.', 'Overheats at the lights. A queue forms and the horns start.', 'Into the traffic, indicator stuck on.',
    'A pothole takes a tyre. Spare on, in a bus lane.', 'A pothole takes a tyre. There is no spare, and a warden arrives first.', 'Through the back streets, one wheelie bin down.',
    'Alternator belt goes on the flyover. New one on.', 'Alternator belt goes on the flyover. You become the traffic report.', 'The ring road. You have seen that billboard three times.',
    'Stalled under water. Rope to a railing and out.', 'Stalled under water with a duck on the bonnet.', 'Through the underpass like a jet ski.',
    'On the wet cobbles you spin and face the way you came.', 'Up the cobbles with every panel buzzing.',
    'A bollard clips a lamp. Fixed on the pavement.', 'Lights fail in the lanes. Fixed by a chip shop window.', 'A kerb bends something. You crab onwards.', 'A bollard wins. Bollards always win.', 'Round the last corner and there they are, checking their watches.'])
};

const airfield = {
  id: 'airfield', name: 'The airfield', drive: 'left', weather: 'rain', stalls: false, allTarmac: true, flat: true,
  traffic: [[0xf2efe8, 0xd8342a], [0xf2b311, 0x2a2e34], [0x2f6f9a, 0xf2efe8]],
  // a test circuit: the full runway, a hairpin, a chicane and the long back straight
  roads: { head: P([-62, 32], [-44, 34], [-24, 34]), ridge: P([-4, 34], [2, 26], [-8, 22], [-22, 16]), lake: P([6, 36], [30, 36], [44, 26], [30, 16], [4, 14], [-22, 14]), tail: P([-42, 10], [-50, -4], [-38, -16], [-14, -12], [2, -26], [18, -14], [34, -30], [54, -28], [62, -12], [58, 6]), phase: 0 },
  noRiver: true, land: [0x6f9a46, 0x68923f, 0x709a44, 0x64903c], patch: [0x86aa54, 0x557a30], earth: 0x8a8478, verge: [0xb0aea6, 0xa8a69e], high: 0x6f9a46, bare: true, runway: true,
  dirt: '#4a4a4e', clay: '#3a3a3e', waterColour: [0x223a40, 0x4a6a6a], grass: [0x7a9a44, 0x6f9a40, 0x6a923c], bush: [0x4f6e38, 0x4f6e38],
  forests: [[120, 44, 69, 12, 46, 'round', 0x3f7030], [60, -68, -54, -44, 46, 'pine', 0x2a5638]], walls: [0xaab0b6, 0xc8ccd0, 0x6a7a68, 0xd8d2c4, 0x8a94a0, 0xf2efe8, 0x7a8894], roofs: [0x3f454e, 0x555c66, 0x2f5a3a, 0x7d8890],
  places: { town: 'The paddock', ridge: 'The infield', lake: 'The full lap', ford: 'The sprinklers', climb: 'The hairpins', final: 'The back straight' },
  flags: ['PADDOCK', 'INFIELD', 'FULL LAP', 'SPRINKLERS', 'HAIRPINS', 'FLAG'],
  routes: { ridge: ['Infield cut', 'Shorter, over kerbs and grass, which is hard on wheels.'], lake: ['Full lap', 'Longer, flat out all the way. Reliability counts for a lot.'] },
  steps: [['The paddock,', 'where the professionals are pretending not to look.'], ['Infield or full lap?', 'Kerbs, or a long stint flat out.'], ['The sprinklers', 'have been left on across the track.'], ['Hairpins', 'with cold tyres.'], ['The back straight,', 'floodlights on, everything you have.']],
  helper: ['Kev with the recovery Land Rover', 'KEV'], stranded: { city: 'in the paddock', route: 'on the infield', ford: 'at the sprinklers', climb: 'in the tyre wall', forest: 'on the back straight' },
  ford: ['The sprinklers are on', 'Half the circuit is a lake. What do you do?'], dusk: ['Final run', 'Floodlights, a damp track and one attempt left.'],
  ev: E(['The throttle cable slips on the line, and the tool roll sorts it.', 'Throttle cable slips on the line. Long, public delay.', 'Off the line with more noise than speed.',
    'A kerb takes a tyre. Spare on in record time.', 'A kerb takes a tyre. With no spare, you walk back with your helmet on.', 'Over the infield kerbs with all four wheels off the ground, briefly.',
    'Coolant boils on the long straight. You patch it.', 'Coolant boils on the long straight. A great white cloud, and a wait.', 'A full lap, tyres squealing for no real gain.',
    'Aquaplaned into the gravel. Rope out, drag it back.', 'Aquaplaned into the gravel and dug in to the axles.', 'Straight through the spray without lifting.',
    'Lost it at the hairpin in a long, smoky spin.', 'Round the hairpins on the door handles.',
    'Bonnet catch fails. Strapped down and go.', 'A light cluster drops. Taped back on.', 'Your brakes fade, so you use the grass instead.', 'Your brakes are gone, so you use the tyre wall instead.', 'Across the line, smoking, to genuine surprise.'])
};

const coast = {
  id: 'coast', name: 'The coast', drive: 'left', weather: 'rain', bikes: false, stalls: true,
  traffic: [[0xf2efe8, 0x2e5a7a], [0x8ab4c8, 0xf2efe8], [0xd8342a, 0xf2efe8]],
  // cliff road, then a long causeway over a wide tidal channel to an island
  roads: { head: P([-64, -26], [-50, -20], [-40, -28]), ridge: P([-30, -12], [-20, -8], [-12, 2]), lake: P([-34, -38], [-16, -34], [-18, -14], [-14, -2]), tail: P([-6, 4], [8, 6], [24, 8], [34, 18], [46, 20], [56, 8], [46, -6], [52, -20]), phase: 0 },
  riverAt: 5, riverHalf: 11, sea: true, land: [0x8aa84a, 0x93a84e, 0x9a9a58, 0x7f9a48], patch: [0xc8b878, 0x5a8a34], earth: 0xc9ae7a, verge: [0xc8b890, 0xbcae86], high: 0x9a9288,
  dirt: '#b89c6e', clay: '#8a7452', waterColour: [0x14507a, 0x52a8c0], grass: [0xaab45a, 0x8aa84a, 0x7a9a44], bush: [0x6f8a3a, 0x4f7a34],
  forests: [[80, -68, -34, 4, 46, 'round', 0x4a7a34], [60, 28, 69, -44, -26, 'pine', 0x2f5a3a]], walls: [0xf4f1e6, 0x8ab4c8, 0xe8a05a, 0xf2dfb2, 0xe58571, 0xd8e8e0, 0xf2efe8], roofs: [0x3f454e, 0x7a3428, 0x2f7d8a, 0x555c66],
  places: { town: 'The harbour', ridge: 'Cliff path', lake: 'The inland road', ford: 'The causeway', climb: 'Shingle hill', final: 'The island' },
  flags: ['HARBOUR', 'CLIFF PATH', 'INLAND', 'CAUSEWAY', 'SHINGLE', 'LIGHTHOUSE'],
  routes: { ridge: ['Cliff path', 'Short, narrow and rocky. Ground clearance matters.'], lake: ['Inland road', 'The long way round. Reliability counts for a lot.'] },
  steps: [['The harbour,', 'gulls, chips and a crowd.'], ['Cliff path or inland?', 'Rocks and a drop, or a long detour.'], ['The causeway', 'with the tide coming in.'], ['A shingle hill', 'that eats wheels.'], ['The island at dusk,', 'where the lighthouse is the only clue.']],
  helper: ['Morwenna with the tractor', 'MORWENNA'], stranded: { city: 'at the harbour', route: 'on the cliffs', ford: 'in the sea', climb: 'in the shingle', forest: 'on the island' },
  ford: ['The tide has not waited', 'The sea is over the causeway and rising. What do you do?'], dusk: ['Across the island in the dark', 'One track, no fences, a lot of sheep.'],
  ev: E(['A gull-related electrical fault. Your tool roll sorts it out.', 'A gull-related electrical fault. An hour, and your chips.', 'Out of the harbour past a slow clap from a fisherman.',
    'A rock slashes a tyre. Spare on, don\u2019t look down.', 'A rock slashes a tyre. With no spare, you wait for the coastguard\u2019s mate.', 'Along the cliffs with a wheel very near the edge.',
    'Water pump whines then gives up. You bodge it.', 'Water pump gives up. You watch the tide, helplessly.', 'Inland, behind a tractor, for an eternity.',
    'Stalled in the sea. Rope to the refuge post and haul.', 'Stalled in the sea, with a crab in the passenger footwell.', 'Across the causeway in an enormous sheet of spray.',
    'Shingle gives way and you slew down the hill.', 'Up the shingle, throwing half the beach behind you.',
    'Seawater in a headlamp. Drained and refitted.', 'The electrics drown, and you dry them with your own jumper.', 'A hidden rock. Something now drags.', 'You find a sheep, then a wall.', 'The lighthouse beam catches you as you pull up. Done.'])
};

const volcano = {
  id: 'volcano', name: 'The volcano', drive: 'right', weather: 'dust', stalls: false,
  traffic: [[0xd8d2c4, 0xb5542e], [0x2f6f9a, 0xf2e6c8], [0xf2b311, 0x2a2e34]],
  // a spiral: the road winds round and into the cone, ending on the crater rim
  roads: { head: P([-64, 8], [-50, 14], [-38, 8]), ridge: P([-28, -6], [-16, -10], [-6, -2]), lake: P([-30, 22], [-18, 32], [-4, 24], [-4, 10]), tail: P([4, -6], [14, -20], [30, -34], [50, -28], [58, -8], [52, 14], [34, 24], [18, 14], [16, -2], [26, -12]), phase: 0 },
  peak: { x: 34, z: -6, r: 42, h: 17, crater: 9 }, noRiver: true, lava: true, bare: true,
  land: [0x8a7a58, 0x6a5a4a, 0x453c38, 0x302a2a], patch: [0x7a6a4a, 0x241f20], earth: 0x3a2e2a, verge: [0x6a5a4a, 0x50443c], high: 0x2a2426,
  dirt: '#4a3c34', clay: '#2e2624', waterColour: [0x5a3a2a, 0x8a6a4a], grass: [0x9a8a50, 0x5f5a40, 0x3a3634], bush: [0x6a6a3a, 0x3a3a30],
  forests: [[120, -68, -30, -44, -18, 'flat', 0x5a6a2e], [90, -68, -30, 30, 46, 'round', 0x4a6a2e]], walls: [0xd8d2c4, 0xc4683a, 0x8aa0a8, 0xe8d8a8, 0xb8b4aa, 0x9a5a3a, 0xf2efe8], roofs: [0x9a3f22, 0x555c66, 0x7a3428, 0x2f343c],
  places: { town: 'The last village', ridge: 'Lava field', lake: 'The old road', ford: 'The ash bowl', climb: 'Cinder slope', final: 'The crater rim' },
  flags: ['LAST VILLAGE', 'LAVA FIELD', 'OLD ROAD', 'ASH BOWL', 'CINDERS', 'CRATER'],
  routes: { ridge: ['Lava field', 'Short and razor sharp, which is hard on your tyres.'], lake: ['Old road', 'Long and choked with ash, which is hard on your engine.'] },
  steps: [['The last village,', 'where they strongly advise against it.'], ['Lava field or old road?', 'Blades underfoot, or ash in the engine.'], ['A bowl of ash', 'as soft as flour.'], ['The cinder slope,', 'two steps up and one back.'], ['The crater rim,', 'glowing, at dusk.']],
  helper: ['Rosa with the six-wheeler', 'ROSA'], stranded: { city: 'in the village', route: 'on the lava', ford: 'in the ash', climb: 'on the cinders', forest: 'below the rim' },
  ford: ['It looks solid. It is not', 'Deep soft ash right across the track. What do you do?'], dusk: ['The mountain is rumbling', 'The rim is close. The glow is getting brighter.'],
  ev: E(['Ash clogs the filter already, and the tool roll clears it.', 'Ash clogs the filter already. An hour of banging it on a rock.', 'Out of the village while they cross themselves.',
    'Lava rock slices a tyre. Spare on, quickly.', 'Lava rock slices a tyre. There is no spare, and the ground is warm.', 'Over the lava field with a sound like cutlery.',
    'The radiator splits, and you seal it with what you have.', 'The radiator splits, and you wait while the sky turns orange.', 'The old road. Grey, soft and endless.',
    'Bogged in ash. Rope round a lava spur and pull.', 'Bogged to the sills in ash and coughing.', 'Through the ash bowl blind, and out the far side.',
    'Cinders roll under you and you slide back sideways.', 'Clawing up the cinders, never once lifting.',
    'A rock holes a lamp, so you patch it.', 'Electrics melt a little. Fixed by the glow of the crater.', 'Something underneath is now on the outside.', 'A boulder you swear was not there.', 'You reach the rim with heat on your face and marshmallows at the ready.'])
};

export const WORLDS = { jungle, mountain, salt, city, airfield, coast, volcano };

// ---------- the briefs ----------
const under = n => c => c.price <= n, all = () => true;
const rule = {
  any: ['£5,000 max', all], three: ['£3,000 max', under(3000)], two: ['£2,000 max', under(2000)],
  old: ['Built before 2000', c => c.year < 2000], fresh: ['Built 2005 or later', c => c.year >= 2005],
  german: ['German cars only', c => ['BMW', 'Audi', 'Volkswagen', 'Mercedes-Benz', 'Porsche', 'Opel'].includes(c.make)],
  japan: ['Japanese cars only', c => ['Toyota', 'Honda', 'Mazda', 'Nissan', 'Subaru', 'Mitsubishi', 'Suzuki', 'Lexus'].includes(c.make)],
  british: ['British badges only', c => ['Rover', 'MG', 'Jaguar', 'Land Rover', 'Vauxhall', 'Mini', 'Triumph', 'Lotus', 'TVR', 'Reliant', 'Morris', 'Austin'].includes(c.make)],
  rwd: ['Rear-wheel drive only', c => c.drivetrain === 'RWD'], drop: ['Coupés and convertibles only', c => c.body === 'roadster' || c.body === 'coupe'], hatch: ['Hatchbacks only', c => c.body === 'hatch'],
  long: ['Estates and vans only', c => c.body === 'estate' || c.body === 'van'], saloon: ['Saloons only', c => c.body === 'saloon']
};
// [world, rule, title, what's at stake, where you're headed, cargo on the roof]
const BRIEFS = [
  ['jungle', 'any', 'Find where the Nile starts', 'Explorers have argued about it for well over a century. Settle it, in a secondhand car, with no recovery truck and no phone signal.', 'the source'],
  ['mountain', 'any', 'Haul a racing cheese to the top of a mountain', 'A village has rolled cheese down this mountain for 300 years. This year the champion cheese needs a lift to the start.', 'the summit', 'cheese'],
  ['salt', 'three', 'Cross a salt flat to reach the speed record course', 'The record for your class has stood for decades because nobody has bothered. First, get a £3,000 car to the measured mile.', 'the measured mile'],
  ['city', 'long', 'Move a giraffe across town', 'The zoo\u2019s lorry has broken down and Geraldine has a dentist appointment. Her neck goes out of the sunroof. Mind the bridges.', 'the vet', 'giraffe'],
  ['airfield', 'rwd', 'Cross an airbase to challenge a fighter pilot', 'He says no car you can afford will ever reach the end of his runway. Getting across the base in one piece is the first test.', 'the far end'],
  ['coast', 'any', 'Turn your car into a boat and reach the island', 'The ferry is cancelled, the pub quiz final is tonight and you own some oil drums and a lot of sealant.', 'the island', 'floats'],
  ['volcano', 'any', 'Toast a marshmallow on a live volcano', 'No one has ever done it from the driving seat. There may be a reason. The marshmallows are already bought.', 'the rim'],
  ['mountain', 'long', 'Deliver a grand piano to a monastery', 'The monks have not heard music in forty years. The piano has not been strapped down very well.', 'the monastery', 'piano'],
  ['city', 'three', 'Beat the night train', 'It takes the direct line. You take whatever this is. Whoever reaches the old town second buys dinner, forever.', 'the station'],
  ['jungle', 'japan', 'Deliver a village its first fridge', 'Eight hundred people have never had a cold drink at home. Japan says its cars never break. Go and prove it.', 'the village', 'fridge'],
  ['coast', 'drop', 'Cross to the island with the roof down', 'A wedding, a convertible and a forecast nobody has checked. The bride is in the back.', 'the chapel', 'cake'],
  ['salt', 'saloon', 'Tow a homemade glider across the salt flat', 'Your friend built it in his garage and needs it at the launch strip. He also needs somebody who will not ask questions.', 'take-off speed', 'glider'],
  ['airfield', 'hatch', 'Get a sleeping patient across a race circuit', 'A sleeping man is strapped to your roof. Get him to the flag, and try to keep him that way.', 'the flag', 'patient'],
  ['volcano', 'british', 'Prove British engineering can survive anything', 'You said it at a party, loudly. Now there is a volcano, a camera and one of the home nation\u2019s finest.', 'the crater', 'flag'],
  ['jungle', 'old', 'Drive the oldest road nobody uses', 'It is on a 1930s map and no newer one. Your car should be old enough to remember it.', 'the far side'],
  ['mountain', 'two', 'Put a £2,000 car above the clouds', 'Proper expeditions cost millions. You have two grand and a flask. Get higher than any car in your family has ever been.', 'the summit', 'flag'],
  ['city', 'hatch', 'Deliver a wedding cake across rush hour', 'Five tiers, no box, and a bride who has your home address.', 'the reception', 'cake'],
  ['salt', 'german', 'Settle which country builds the best desert car', 'Three blokes, three nations, one very flat argument. You have been handed Germany.', 'the finish'],
  ['coast', 'british', 'Be the first car to the lighthouse since 1974', 'The keeper wants his newspaper. He has wanted it for some time.', 'the lighthouse'],
  ['airfield', 'old', 'Carry a bathtub across a test track', 'Your car was built last century and the bath is older still. Nobody can now recall why it needs to reach the far side.', 'the flag', 'bath'],
  ['volcano', 'any', 'Get a film crew their eruption', 'They have waited eleven weeks. The camera goes on your roof. You go up the mountain.', 'the rim', 'camera'],
  ['jungle', 'long', 'Move a church organ through a rainforest', 'It plays one note when you hit a bump. You will be hearing that note a great deal.', 'the church', 'piano'],
  ['mountain', 'rwd', 'Take rear-wheel drive over an alpine pass in January', 'Everyone sensible said no. The pass shuts at dusk and your hotel is on the far side.', 'the hotel', 'tree'],
  ['city', 'any', 'Get the Christmas tree to the square', 'Forty thousand people are waiting to see it lit. It is currently forty feet of tree on five feet of car.', 'the square', 'tree'],
  ['salt', 'fresh', 'Take a sofa across a desert lake bed', 'Somebody bolted it to your roof and somebody else is filming. Only modern cars are allowed, so there are no excuses.', 'the far shore', 'sofa'],
  ['coast', 'long', 'Run a fish and chip shop to an island', 'The island has had no chips for a month and there is talk of revolt. The fryer rides on top.', 'the island', 'fridge'],
  ['airfield', 'german', 'Cross a soaking wet airfield the German way', 'Three hundred metres of standing water, a German car and your unshakeable confidence.', 'the flag'],
  ['volcano', 'japan', 'Climb an ash mountain in something sensible', 'No four-wheel drive required, apparently. Just Japanese reliability and poor judgement.', 'the rim'],
  ['jungle', 'two', 'Cross a jungle for less than a bicycle costs', 'Two thousand pounds, all in. Your rival bought the bicycle and is very smug.', 'the far bank'],
  ['mountain', 'german', 'Carry the Olympic-ish flame', 'The runner has a blister. The flame must reach the summit ceremony, lit, on your roof.', 'the ceremony', 'flag'],
  ['city', 'british', 'Chauffeur a very important corgi', 'The corgi is late for a show and travels on the roof in a chair, by royal-adjacent request.', 'the show', 'sofa'],
  ['salt', 'any', 'Find the edge of the world', 'It looks flat, someone online is certain, and you have a full tank.', 'the edge'],
  ['coast', 'saloon', 'Deliver the lifeboat crew their lunch', 'Twelve pasties, one saloon, one tide table held upside down.', 'the station', 'sofa'],
  ['airfield', 'three', 'Beat an airliner\u2019s tug to the gate', 'It does 20 miles an hour and pulls 300 tonnes. You are far too confident.', 'the gate'],
  ['volcano', 'old', 'Rescue the village brass band\u2019s tuba', 'It was left at the observatory. The observatory is now alarmingly warm. So is your elderly car.', 'the observatory', 'bath'],
  ['jungle', 'saloon', 'Deliver the post to a man who moved in 1987', 'He left no forwarding address, only a drawing of a tree. You have a boot full of birthday cards.', 'the tree'],
  ['mountain', 'hatch', 'Get a wardrobe up to a flat with no lift', 'The flat is at 2,000 metres. The stairs are worse than the road, so the road it is.', 'the flat', 'fridge'],
  ['salt', 'japan', 'Catch a runaway weather balloon', 'It has your professor\u2019s lunch attached and a ten-mile head start. The wind is not helping.', 'the balloon', 'flag'],
  ['city', 'old', 'Drive the Lord Mayor to his own parade', 'His official car is a museum piece and it is in the museum. Yours merely looks like it should be.', 'the town hall', 'flag'],
  ['airfield', 'fresh', 'Beat a racehorse across an airfield', 'The horse has won three years running and its owner is unbearable about it.', 'the last marker'],
  ['coast', 'two', 'Buy a car for £2,000 and holiday in it', 'Everyone else flew somewhere warm. You have a windbreak, a kettle and a point to make.', 'the beach', 'sofa'],
  ['volcano', 'rwd', 'Deliver a hot tub to the hot springs', 'Arguably they already have one. The customer was very clear.', 'the springs', 'bath'],
  ['jungle', 'british', 'Return a stuffed crocodile to its museum', 'It was borrowed for a party in 1996. The locals in the river may get the wrong idea.', 'the museum', 'patient'],
  ['mountain', 'three', 'Outrun an avalanche in a car you could put on a credit card', 'Technically it is a very slow avalanche. Technically your car is very slow too.', 'the refuge'],
  ['salt', 'drop', 'Cross a desert without a roof or a hat', 'You sold the hat to buy fuel. The roof did not come with the car.', 'the only tree'],
  ['city', 'rwd', 'Do the Knowledge in one afternoon', 'A cabbie says it takes four years. You have a map, a hatred of his tone and until tea time.', 'the last landmark'],
  ['airfield', 'saloon', 'Deliver a jet engine part before take-off', 'Two hundred holidaymakers are waiting. The part is large, expensive and resting on your roof.', 'the hangar', 'fridge'],
  ['coast', 'japan', 'Rescue a beached ice cream van\u2019s stock', 'The van is beyond saving. The raspberry ripple is not. The tide has opinions.', 'the freezer', 'fridge'],
  ['volcano', 'german', 'Deliver a pizza to the volcano observatory', 'Thirty minutes or it is free, and you are the one paying.', 'the observatory'],
  ['jungle', 'drop', 'Drive a film star to a premiere in the jungle', 'She insisted on a convertible before anybody mentioned the rain.', 'the premiere', 'camera'],
  ['mountain', 'old', 'Recreate grandad\u2019s honeymoon drive', 'He says he did it without stopping. Grandma says otherwise. Use a car of his vintage and find out.', 'the guest house', 'cake'],
  ['salt', 'two', 'Start a taxi firm in the emptiest place on earth', 'There is one customer. He is very far away.', 'your customer', 'patient'],
  ['city', 'japan', 'Take a sumo wrestler to a tight parking space', 'He is on the roof for comfort. The bridges are low and he has noticed.', 'the arena', 'patient'],
  ['airfield', 'british', 'Stand in for a missing stunt driver', 'A stunt show has lost its driver and the crowd has not been told. Get yourself to the grandstand looking brave.', 'the grandstand', 'flag'],
  ['coast', 'rwd', 'Tow a regatta\u2019s winning cup to the far harbour', 'It is silver, it is enormous and the losers would like a word.', 'the yacht club', 'bath'],
  ['volcano', 'hatch', 'Be the first hatchback on the crater rim', 'No one has checked whether this is true. Put a flag in it before anyone does.', 'the rim', 'flag'],
  ['jungle', 'german', 'Take a dentist to a hippo with toothache', 'The dentist is nervous. The hippo is more nervous. Somebody has to drive.', 'the hippo', 'patient'],
  ['mountain', 'british', 'Deliver a proper cup of tea, still hot', 'A stranded walker refuses rescue until it arrives. The milk goes in last and there are no excuses.', 'the walker'],
  ['salt', 'long', 'Take an artist across the desert with a giant brush', 'An artist is paying. She is on the roof with a very long brush.', 'the end of the line', 'camera'],
  ['city', 'saloon', 'Get an aquarium across town without spilling', 'The fish have been briefed. They are not happy.', 'the aquarium', 'bath'],
  ['airfield', 'two', 'Reach the finish board for less than a set of tyres', 'The other man spent more on his exhaust than you did on your entire car.', 'the finish board'],
  ['coast', 'old', 'Deliver a message in a bottle by hand', 'It was addressed to the lighthouse and it has waited long enough.', 'the lighthouse'],
  ['volcano', 'british', 'Cook a full breakfast on the way up', 'The frying pan is on the roof. The volcano is the hob. The sausages are a risk.', 'the top', 'sofa'],
  ['jungle', 'hatch', 'Take a hatchback where the guidebook says do not', 'The guidebook uses capital letters. You have used your overdraft.', 'the waterfall'],
  ['mountain', 'japan', 'Restock the highest vending machine in the world', 'It has been empty since autumn. A goat is waiting.', 'the machine', 'fridge'],
  ['salt', 'british', 'Fly a flag where no British saloon has been', 'Or estate, because nobody was writing it down. Plant it before lunch.', 'the middle', 'flag'],
  ['city', 'drop', 'Give the Christmas turkey a lift', 'It has been reprieved and is travelling in style to a farm on the other side of town.', 'the farm', 'patient'],
  ['airfield', 'long', 'Deliver a parachute to the far end of the airfield', 'Somebody needs it urgently and will not say why. It is riding on your roof, fully packed.', 'the far fence', 'glider'],
  ['coast', 'german', 'Take the causeway with an ice sculpture', 'It is a swan. It is becoming less of a swan every minute.', 'the banquet', 'cake'],
  ['volcano', 'two', 'Climb a volcano on student money', 'Two thousand pounds bought the car. There is nothing left for a rope, a map or sense.', 'the crater', 'camera']
];

const FIRST = Date.UTC(2026, 11, 28);
export const COUNT = BRIEFS.length;
export function today(offset = 0) {
  const uk = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
  const [y, m, d] = uk.split('-').map(Number), when = new Date(Date.UTC(y, m - 1, d) + offset * 864e5);
  const n = Math.round((when - FIRST) / 864e5), index = ((n % COUNT) + COUNT) % COUNT;
  const [w, r, title, intro, goal, cargo] = BRIEFS[index], setting = WORLDS[w];
  return {
    id: when.toISOString().slice(0, 10), number: Math.max(1, n + 1), date: when.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }),
    setting, title, intro, goal, cargo, steps: setting.steps,
    rules: [rule[r][0].includes('max') ? rule[r][0] : rule[r][0] + ', £5,000 max', 'One bit of kit'],
    fits: c => c.price <= 5000 && rule[r][1](c)
  };
}

// the choices at the big obstacle, worded for what is actually in the way: [now, wait, scout] as [button, small print, caption]
const OPT = (a, b, c) => [['now', ...a], ['wait', ...b], ['scout', ...c]];
for (const [id, opts] of Object.entries({
  jungle: OPT(['Drive it now', 'No time lost. The water is at its highest.', 'You drive straight into it.'], ['Wait an hour', 'Costs 1 hour. The level should drop a bit.', 'An hour on the bank, watching sticks go past.'], ['Walk it and pick a line', 'Costs 30 minutes. Helps most if the car sits low.', 'Trousers rolled up. There is a shallower line.']),
  mountain: OPT(['Thread straight through', 'No time lost. Rocks are still coming down.', 'You drive straight into it.'], ['Wait for it to settle', 'Costs 1 hour. Some of it gets shovelled.', 'An hour of listening to the mountain.'], ['Walk it and pick a line', 'Costs 30 minutes. Helps most if the car sits low.', 'There is a gap. It is roughly car shaped.']),
  salt: OPT(['Charge it', 'No time lost. The brine is at its deepest.', 'You drive straight into it.'], ['Wait for the wind', 'Costs 1 hour. It pushes some of the water off.', 'An hour sitting on the only flat thing for miles.'], ['Paddle out and pick a line', 'Costs 30 minutes. Helps most if the car sits low.', 'With your socks off and your feet stinging, you find a shallower line.']),
  city: OPT(['Drive straight in', 'No time lost. The water is at its highest.', 'You drive straight into it.'], ['Wait for the pumps', 'Costs 1 hour. The level should drop a bit.', 'An hour behind a van with one working brake light.'], ['Wade it and pick a line', 'Costs 30 minutes. Helps most if the car sits low.', 'There is a kerb down there for you to follow.']),
  airfield: OPT(['Keep your foot in', 'No time lost. Standing water at its worst.', 'You drive straight into it.'], ['Wait for them to stop', 'Costs 1 hour. Some of it drains.', 'An hour watching a man look for the tap.'], ['Walk the racing line', 'Costs 30 minutes. Helps most if the car sits low.', 'You look almost like a professional.']),
  coast: OPT(['Go now', 'No time lost. The tide is still coming in.', 'You drive straight into it.'], ['Wait for the ebb', 'Costs 1 hour. The level should drop a bit.', 'An hour eating chips and watching the tide table.'], ['Walk the causeway', 'Costs 30 minutes. Helps most if the car sits low.', 'The middle is higher. Stick to it.']),
  volcano: OPT(['Hit it flat out', 'No time lost. It is at its softest.', 'You drive straight into it.'], ['Wait for the dust to settle', 'Costs 1 hour. It firms up a bit.', 'An hour of coughing.'], ['Walk it and pick a line', 'Costs 30 minutes. Helps most if the car sits low.', 'Knee deep in places. Not over there.'])
})) WORLDS[id].options = opts;
