// Card numbers are Roman, as on old playing and tarot cards. The artwork for each project is
// public/cards/<slug>.webp, and star.webp is the card on the 404 page.
export function numeral(number) {
  const letters = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let left = number;
  return letters.map(([value, letter]) => {
    const times = Math.floor(left / value);
    left -= times * value;
    return letter.repeat(times);
  }).join("");
}
