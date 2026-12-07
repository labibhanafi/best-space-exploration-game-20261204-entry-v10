// NACRE DEEP — the Pellucid Deep: sites, classes, goods, contracts, events.
// All fiction is original to this entry. The submersible DSV Nacre, Captain
// Sanna Reyes, surveys the ocean under the ice of Ondralis, listening for
// the Belfry Bell tolling out of the hadal dark while the Crush Shear — an
// ice-quake front — grinds in from the east and closes the dive lanes.

// Site classes: colour, the verb that works them, what they tend to hold.
export const CLASSES = {
  dock:    { label: 'DOCK',    color: '#ffd94d', verb: 'DOCK',    verbKey: 'F' },
  vent:    { label: 'VENT',    color: '#ff7a3c', verb: 'DRILL',   verbKey: 'K' },
  reef:    { label: 'REEF',    color: '#ff6fb5', verb: 'SAMPLE',  verbKey: 'K' },
  garden:  { label: 'GARDEN',  color: '#59d977', verb: 'SAMPLE',  verbKey: 'K' },
  wreck:   { label: 'WRECK',   color: '#c9a86a', verb: 'SALVAGE', verbKey: 'K' },
  vault:   { label: 'VAULT',   color: '#7fe7ff', verb: 'ENTER',   verbKey: 'K' },
  spire:   { label: 'SPIRE',   color: '#a8e063', verb: 'SURVEY+', verbKey: 'K' },
  anomaly: { label: 'ANOMALY', color: '#c792ff', verb: 'SOUND',   verbKey: 'K' },
  trench:  { label: 'TRENCH',  color: '#ff5a49', verb: 'DRILL',   verbKey: 'K' },
};

// Goods the hold can carry; price is what Cape Lumen pays per unit.
export const GOODS = {
  core:   { label: 'vent core',     price: 90 },
  pearl:  { label: 'black pearl',   price: 120 },
  lace:   { label: 'chimney lace',  price: 65 },
  resin:  { label: 'ghost resin',   price: 150 },
  bronze: { label: 'bell bronze',   price: 200 },
  silk:   { label: 'ice silk',      price: 80 },
  ingot:  { label: 'smoker ingot',  price: 110 },
  glass:  { label: 'choir glass',   price: 95 },
  bell:   { label: 'BELFRY BELL',   price: 0 }, // a relic: never sold
};

// The 21 named sites of the section. x is 0..1 across the chart, depth in
// metres. finds: what the class verb can win here, in order of rarity.
export const SITES = [
  { id: 'lumen',    name: 'Cape Lumen Dock',    cls: 'dock',    x: 0.055, depth: 46,  finds: [] },
  { id: 'anselm',   name: 'Anselm Tether',      cls: 'spire',   x: 0.205, depth: 118,  finds: ['silk'] },
  { id: 'ghost',    name: 'Ghost Thermocline',  cls: 'anomaly', x: 0.315, depth: 148, finds: ['resin'] },
  { id: 'pearlfall', name: 'Pearlfall Reef',    cls: 'reef',    x: 0.345, depth: 182, finds: ['pearl', 'lace'] },
  { id: 'first',    name: 'First Chimney',      cls: 'vent',    x: 0.085, depth: 228, finds: ['core', 'lace'] },
  { id: 'slowice',  name: 'Vault of Slow Ice',  cls: 'vault',   x: 0.430, depth: 238, finds: ['silk', 'glass'] },
  { id: 'glassg',   name: 'The Glass Gardens',  cls: 'garden',  x: 0.215, depth: 300, finds: ['glass', 'silk'] },
  { id: 'marigold', name: 'Wreck of the Marigold', cls: 'wreck', x: 0.520, depth: 302, finds: ['ingot', 'lace'] },
  { id: 'choirf',   name: 'Choir Anemone Fields', cls: 'reef',  x: 0.660, depth: 348, finds: ['pearl', 'glass'] },
  { id: 'sister',   name: "Sister's Chimney",   cls: 'vent',    x: 0.395, depth: 388, finds: ['core', 'core', 'lace'] },
  { id: 'needles',  name: 'The Needle Forest',  cls: 'spire',   x: 0.705, depth: 428, finds: ['silk', 'resin'] },
  { id: 'tern',     name: "The Tern's Hull",    cls: 'wreck',   x: 0.300, depth: 468, finds: ['ingot', 'bronze'] },
  { id: 'oyster',   name: 'Oyster Cathedral',   cls: 'garden',  x: 0.565, depth: 486, finds: ['pearl', 'pearl', 'glass'] },
  { id: 'listen',   name: 'The Listening Cavern', cls: 'vault', x: 0.760, depth: 522, finds: ['glass', 'resin'] },
  { id: 'halfchoir', name: 'The Half-Heard Choir', cls: 'anomaly', x: 0.470, depth: 566, finds: ['resin', 'bell'] },
  { id: 'smoker',   name: 'Black Smoker Row',   cls: 'vent',    x: 0.660, depth: 612, finds: ['core', 'ingot'] },
  { id: 'crack',    name: 'The Long Crack',     cls: 'trench',  x: 0.815, depth: 684, finds: ['ingot', 'bronze'] },
  { id: 'widow',    name: "Widow's Vent",       cls: 'vent',    x: 0.575, depth: 706, finds: ['core', 'resin'] },
  { id: 'drop',     name: "Bellkeeper's Drop",  cls: 'trench',  x: 0.720, depth: 768, finds: ['bronze', 'bell'] },
  { id: 'belfry',   name: 'The Drowned Belfry', cls: 'anomaly', x: 0.880, depth: 828, finds: ['bell'] },
  { id: 'keel',     name: 'Keel of the World',  cls: 'spire',   x: 0.820, depth: 318, finds: ['silk', 'glass'] },
];

// Contracts posted at Cape Lumen; paid on delivery / completion.
export const CONTRACTS = [
  { id: 'c-gardens', text: 'Chart the Glass Gardens', reward: 300, kind: 'chart', site: 'glassg' },
  { id: 'c-pearls',  text: '2 black pearls to Cape Lumen', reward: 180, kind: 'goods', good: 'pearl', n: 2 },
  { id: 'c-choir',   text: 'Sound the Half-Heard Choir', reward: 420, kind: 'sound', site: 'halfchoir' },
];

// Dock fittings: bought once, at Cape Lumen.
export const UPGRADES = [
  { id: 'keel',   name: 'Titanium Keel',   price: 320, note: 'hull +40' },
  { id: 'scrub',  name: 'Pearl Scrubbers', price: 260, note: 'O2 lasts half again' },
  { id: 'lamp',   name: 'Lantern Array',   price: 300, note: 'ping shows finds' },
  { id: 'hold',   name: 'Mother Hold',     price: 240, note: 'hold 12 to 18' },
];

// Branching decisions. Every choice is priced on its button, on the cover
// and in the game alike. `fx` keys are read by actions.applyChoice.
export const EVENTS = {
  bloom: {
    site: 'sister', title: 'THE VENT BLOOMS', band: '#ff5a49',
    beat: 'The chimney flowers open all at once and the plume turns to ' +
          'rising gold. The Shear is two dives out. The water is singing.',
    choices: [
      { label: 'Ride the plume up', price: '0 cells · +2 cores', fx: { goods: { core: 2 }, hull: -6 }, out: 'The plume throws you skyward, shaking two cores loose.' },
      { label: 'Anchor and drill', price: '6 cells · drill free', fx: { cells: -6, drillFree: true }, out: 'Anchors bite. The drill will not want for heat here.' },
      { label: 'Vent ballast, run deep', price: '-8 O2 · +1 resin', fx: { o2: -8, goods: { resin: 1 } }, out: 'You fall away under the bloom, resin weeping off the glass.' },
    ],
  },
  hull: {
    site: 'marigold', title: 'A HULL IN THE DARK', band: '#c9a86a',
    beat: 'The Marigold lies open like a book. Her strongroom is shut; ' +
          'her bell still hangs in the drowned tower.',
    choices: [
      { label: 'Cut the strongroom', price: '4 cells · +2 ingots', fx: { cells: -4, goods: { ingot: 2 } }, out: 'The torch sings. Two ingots come away clean.' },
      { label: 'Take only the bell', price: '+1 bronze · quiet', fx: { goods: { bronze: 1 } }, out: 'The bell comes free without a sound. Almost without.' },
      { label: 'Leave her sleeping', price: '+15 score · respect', fx: { score: 15 }, out: 'You log her name and let the dark keep her.' },
    ],
  },
  finale: {
    site: 'belfry', title: 'THE BELFRY TOLLS', band: '#c792ff',
    beat: 'Two bells hang in the tower and a third is missing from its ' +
          'rope. The tolling is the sound of the Deep keeping count.',
    choices: [
      { label: 'Ring the bells true', price: 'needs 2 BELLS', fx: { ending: 'true' }, out: '' },
      { label: 'Take the bronze and go', price: '+3 bronze · lesser end', fx: { ending: 'bronze' }, out: '' },
    ],
  },
};
