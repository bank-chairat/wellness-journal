// Every feeling the journal knows: how good it feels (1 to 10) and the color of its flower.
export const FEELINGS = {
  happy: [9, "#f7cf46"], excited: [8.5, "#ff9a4d"], proud: [8, "#f2784b"], loved: [8, "#f48fb8"], hopeful: [7, "#fbf3dc"], relieved: [7, "#9fd8e8"], calm: [6, "#7db7ea"],
  tired: [4, "#b7aecb"], anxious: [3.5, "#9a7be0"], frustrated: [3.5, "#c65f8e"], sad: [3, "#4a78d6"], angry: [2.5, "#d8433b"],
}
export const NAMES = Object.keys(FEELINGS)
export const score = (f) => FEELINGS[f][0]
export const color = (f) => FEELINGS[f][1]
