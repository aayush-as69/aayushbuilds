// Homepage card deck. The artwork for each project is public/cards/<slug>.webp, and star.webp is
// the card on the 404 page.
export const descriptions = {
  annsetu: "AnnSetu matches surplus event food to nearby shelters and confirms each handover with a one-time code.",
  handover: "I built a handover tool that links each decision to the notes that explain it.",
  briefready: "BriefReady turns a client request into a project brief and asks about the details that are missing.",
  flowforge: "FlowForge takes purchase requests through vendor checks and routes exceptions to a reviewer.",
  brandguard: "BrandGuard checks campaign copy and artwork against a brand’s own guidelines.",
  maskchat: "MaskChat matches students with verified senior mentors for anonymous conversations.",
  terrasync: "TerraSync routes civic reports to the teams responsible for resolving them.",
  mentiq: "Mentiq runs on a student’s own computer and uses their answers to choose what to practise next.",
  exceptionpilot: "ExceptionPilot helps finance teams review exceptions and track their resolution.",
  "bharatcode-atlas": "BharatCode Atlas lets you explore hackathon projects and compare how their repositories are built.",
  voiceops: "VoiceOps answers customer support questions from a store’s policy documents, by text or voice.",
  meetloop: "Meetloop turns meeting transcripts into decisions and tasks for people to review."
};

// Card numbers are Roman, as on old playing and tarot cards.
export function numeral(number) {
  const letters = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let left = number;
  return letters.map(([value, letter]) => {
    const times = Math.floor(left / value);
    left -= times * value;
    return letter.repeat(times);
  }).join("");
}
