// Regional melodies. Each entry pairs a scale degree with its duration in beats.
export const MUSIC_THEMES = {
  "homestead": {
    // Warm hearth tune, D mixolydian: lute asks, recorder answers.
    root: 146.83,
    scale: [0, 2, 4, 5, 7, 9, 10, 12],
    lead: "lute",
    answer: "flute",
    phrases: [
      { notes: [[0, 1], [1, 1], [2, 1.5], [3, 0.5], [2, 1], [1, 2]] },
      { notes: [[4, 1], [3, 1], [2, 1.5], [1, 0.5], [0, 2.5]], cadence: true },
      { notes: [[2, 1], [4, 1], [5, 1.5, "g"], [4, 0.5], [2, 1], [4, 2]] },
      { notes: [[5, 1], [4, 1], [2, 1], [1, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, 4, 3, 0],
    pace: 0.27,
    leadGain: 0.010,
    bassGain: 0.005
  },
  "meadow-wild": {
    // Rambling D dorian air, lute alone.
    root: 146.83,
    scale: [0, 2, 3, 5, 7, 9, 10, 12],
    lead: "lute",
    phrases: [
      { notes: [[0, 1], [2, 1], [4, 1.5], [3, 1.5]] },
      { notes: [[4, 1], [2, 1], [1, 1], [0, 2.5]], cadence: true },
      { notes: [[2, 1], [4, 1], [5, 1.5, "g"], [4, 1.5]] },
      { notes: [[3, 1], [2, 1], [1, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, 0, 4, 0],
    pace: 0.28,
    leadGain: 0.010,
    bassGain: 0.0048
  },
  "meadow-village-east": {
    // Lilting E ionian dance, long-short steps; flute answers the lute.
    root: 164.81,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    lead: "lute",
    answer: "flute",
    phrases: [
      { notes: [[0, 1], [1, 0.5], [2, 1], [3, 0.5], [4, 1.5], [2, 1.5]] },
      { notes: [[4, 1], [3, 0.5], [2, 1], [1, 0.5], [0, 2]], cadence: true },
      { notes: [[2, 1], [3, 0.5], [4, 1], [5, 0.5], [7, 1.5, "g"], [4, 1.5]] },
      { notes: [[5, 1], [4, 0.5], [3, 1], [2, 0.5], [1, 1], [0, 2]], cadence: true }
    ],
    bass: [0, 4, 5, 0],
    pace: 0.24,
    leadGain: 0.012,
    bassGain: 0.006
  },
  "meadow-village-west": {
    // Gentler D aeolian round with a subtonic lean into the cadence.
    root: 146.83,
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    lead: "lute",
    answer: "flute",
    phrases: [
      { notes: [[4, 1], [3, 0.5], [2, 1], [0, 1], [2, 1.5], [1, 1.5]] },
      { notes: [[3, 1], [2, 1], [1, 0.5], [-2, 1], [0, 2.5]], cadence: true },
      { notes: [[0, 1], [2, 0.5], [3, 1], [5, 1.5, "t"], [4, 1], [3, 1.5]] },
      { notes: [[5, 1], [4, 0.5], [3, 1], [2, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, 3, 5, 0],
    pace: 0.26,
    leadGain: 0.011,
    bassGain: 0.0055
  },
  "mountain-village": {
    // Open, austere minor pentatonic; flute calls across the valley,
    // lute answers low.
    root: 130.81,
    scale: [0, 3, 5, 7, 10, 12, 15, 17],
    lead: "flute",
    answer: "lute",
    phrases: [
      { notes: [[0, 1.5], [2, 1], [4, 2], [3, 1.5]] },
      { notes: [[4, 1], [3, 1], [1, 1.5], [0, 2.5]], cadence: true },
      { notes: [[2, 1.5], [4, 1], [5, 2, "g"], [4, 1.5]] },
      { notes: [[5, 1], [4, 1], [2, 1.5], [0, 2.5]], cadence: true }
    ],
    bass: [0, 0, -2, 0],
    pace: 0.31,
    leadGain: 0.011,
    bassGain: 0.0065
  },
  "desert-village": {
    // Double-harmonic mode, low lute, slow and sparing with ornament.
    root: 146.83,
    scale: [0, 1, 4, 5, 7, 8, 11, 12],
    lead: "lute",
    phrases: [
      { notes: [[0, 1.5], [2, 1], [1, 1.5], [0, 1], [4, 2.5]] },
      { notes: [[5, 1], [4, 1], [2, 1.5], [1, 1], [0, 2.5]], cadence: true },
      { notes: [[4, 1.5], [5, 1], [4, 1], [2, 1.5], [1, 2]] },
      { notes: [[2, 1], [1, 1], [0, 1.5, "g"], [1, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, 4, 1, 0],
    pace: 0.3,
    leadGain: 0.0105,
    bassGain: 0.0052
  },
  "swamp-village": {
    // Low and hesitant: rests inside the phrase, tritone color on degree 3.
    root: 123.47,
    scale: [0, 2, 3, 6, 7, 10, 12, 14],
    lead: "lute",
    phrases: [
      { notes: [[0, 1], [null, 0.5], [2, 1], [3, 1.5], [null, 0.5], [2, 1.5]] },
      { notes: [[3, 1], [2, 1], [null, 0.5], [1, 1], [0, 2.5]], cadence: true },
      { notes: [[5, 1], [null, 0.5], [3, 1], [2, 1.5], [3, 2]] },
      { notes: [[2, 1], [1, 1], [null, 0.5], [0, 3]], cadence: true }
    ],
    bass: [0, -1, 0, 0],
    pace: 0.33,
    leadGain: 0.0095,
    bassGain: 0.0055
  },
  "briar-village": {
    // Dorian with grace notes and a turn; brighter root, flute answers.
    root: 174.61,
    scale: [0, 2, 3, 5, 7, 10, 12, 14],
    lead: "lute",
    answer: "flute",
    phrases: [
      { notes: [[0, 1], [2, 0.5], [3, 1], [5, 1.5, "g"], [4, 1], [2, 1.5]] },
      { notes: [[4, 1], [3, 1], [2, 0.5], [1, 1], [0, 2]], cadence: true },
      { notes: [[3, 1], [5, 1], [7, 1.5], [5, 1], [4, 1.5, "t"]] },
      { notes: [[5, 1], [4, 0.5], [3, 1], [2, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, -2, 3, 0],
    pace: 0.25,
    leadGain: 0.0105,
    bassGain: 0.0054
  },
  "crownford": {
    // Civic and stately: slow G major processional, tabor pulse,
    // octave reach, flute answers over the fifth cadence.
    root: 196.00,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    lead: "lute",
    answer: "flute",
    pulse: "tabor",
    phrases: [
      { notes: [[0, 2], [2, 1], [4, 2], [5, 1], [4, 2]] },
      { notes: [[7, 1.5], [5, 1], [4, 1.5], [2, 1], [0, 2.5]], cadence: true },
      { notes: [[4, 2], [5, 1], [7, 2, "g"], [5, 1], [4, 2]] },
      { notes: [[5, 1.5], [4, 1], [2, 1.5], [1, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, 4, 5, 0],
    pace: 0.3,
    leadGain: 0.0125,
    bassGain: 0.006
  },
  "crownring": {
    // Martial A aeolian, shawm over tabor with dotted upbeats.
    root: 110.00,
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    lead: "shawm",
    pulse: "tabor",
    phrases: [
      { notes: [[0, 0.75], [0, 0.25], [2, 1], [3, 1.5], [2, 0.5], [4, 2]] },
      { notes: [[4, 1], [3, 0.5], [2, 0.5], [1, 1], [0, 2]], cadence: true },
      { notes: [[3, 0.75], [3, 0.25], [5, 1], [7, 1.5], [5, 0.5], [3, 2]] },
      { notes: [[5, 1], [3, 0.5], [2, 0.5], [-2, 1], [0, 2]], cadence: true }
    ],
    bass: [0, 0, -2, 0],
    pace: 0.23,
    leadGain: 0.012,
    bassGain: 0.007
  },
  "skirmish": {
    // Tense wilderness fight: short shawm jabs over tabor.
    root: 110.00,
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    lead: "shawm",
    pulse: "tabor",
    phrases: [
      { notes: [[0, 0.5], [3, 0.5], [2, 1], [0, 0.5], [2, 0.5], [3, 1.5]] },
      { notes: [[5, 0.5], [3, 0.5], [2, 1], [1, 1], [0, 1.5]], cadence: true },
      { notes: [[0, 0.5], [2, 0.5], [5, 1], [3, 0.5], [2, 0.5], [-2, 1.5]] },
      { notes: [[3, 0.5], [2, 0.5], [1, 1], [-2, 1], [0, 1.5]], cadence: true }
    ],
    bass: [0, -2, 0, 3],
    pace: 0.21,
    leadGain: 0.011,
    bassGain: 0.0065
  },
  "mountain-wild": {
    // Lone flute call, very sparse.
    root: 130.81,
    scale: [0, 3, 5, 7, 10, 12, 15, 17],
    lead: "flute",
    phrases: [
      { notes: [[0, 2], [3, 1.5], [4, 2.5]] },
      { notes: [[4, 1.5], [2, 1.5], [0, 3]], cadence: true }
    ],
    bass: [0, -2],
    pace: 0.34,
    leadGain: 0.0095,
    bassGain: 0.0052
  },
  "desert-wild": {
    // Bare double-harmonic fragment, no ornament at all.
    root: 146.83,
    scale: [0, 1, 4, 5, 7, 8, 11, 12],
    lead: "lute",
    phrases: [
      { notes: [[0, 1.5], [1, 1], [2, 2.5]] },
      { notes: [[2, 1], [1, 1.5], [0, 2.5]], cadence: true }
    ],
    bass: [0, 1],
    pace: 0.32,
    leadGain: 0.009,
    bassGain: 0.0048
  },
  "swamp-wild": {
    // Lowest and slowest; a hesitating two-phrase murmur.
    root: 123.47,
    scale: [0, 2, 3, 6, 7, 10, 12, 14],
    lead: "lute",
    phrases: [
      { notes: [[0, 1.5], [null, 0.5], [2, 1], [3, 2]] },
      { notes: [[2, 1], [1, 1], [0, 3]], cadence: true }
    ],
    bass: [0, -1],
    pace: 0.36,
    leadGain: 0.0085,
    bassGain: 0.0048
  },
  "briar-wild": {
    // Dorian fragment of the briar village tune.
    root: 174.61,
    scale: [0, 2, 3, 5, 7, 10, 12, 14],
    lead: "lute",
    phrases: [
      { notes: [[0, 1], [2, 1], [5, 1.5], [4, 1.5]] },
      { notes: [[3, 1], [2, 1], [0, 2.5]], cadence: true }
    ],
    bass: [0, -2],
    pace: 0.3,
    leadGain: 0.0088,
    bassGain: 0.0048
  }
};
