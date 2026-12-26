// The page about how the card table works: its pieces from top to bottom, and how they are drawn. The keys are the pieces
// in lib/clockwork/apart.js.
export const pieces = [
  { key: "cards", name: "The cards", text: "One for each project. The one in front takes a step towards you." },
  { key: "dial", name: "The dial", text: "The cards stand on it, each in its own slot." },
  { key: "band", name: "My name", text: "It goes round the side twelve times, so you can read it wherever the table stops." },
  { key: "gear", name: "The big gear", text: "144 teeth, twelve for every card. Its spokes are only drawn on this page, because on the homepage nobody could see them." },
  { key: "crank", name: "The crank", text: "Its gear has 24 teeth, so it goes round six times while the table turns once." },
  { key: "foot", name: "The drum", text: "The only piece that never turns. It carries all the others." },
];

export const drawing = [
  { title: "Made of triangles", text: (count) => `Every piece is worked out from numbers. In this picture they come to ${count} small triangles.` },
  { title: "Shaded like a banknote", text: () => "Every shadow is made of engraved lines: thin in the light, thick in the dark." },
  { title: "It rests when you do", text: () => "It’s only drawn again when something moves. Let go and it stops, which saves your battery." },
  { title: "Smaller than a photo", text: () => "The code that draws it is under 20 KB, with no ready-made 3D tool behind it. A photo from your phone is about a hundred times bigger." },
];
