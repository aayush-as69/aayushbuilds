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

// The screens that get the narrow picture of the table: tall ones, where the front card is so wide that the picture reaches
// both sides. The looks in data/looks.js have no narrow ones. The same screens are in components/Collection.module.css.
export const narrowOn = (edition) => (edition === "winter" ? "(max-width: 600px)" : "(max-width: 430px) and (max-aspect-ratio: 465/1000)");
