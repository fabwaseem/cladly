export const faqs = [
  {
    question: "Is Cladly really free?",
    answer:
      "Yes — the Free plan includes one page, unlimited links, five starter skins, and 7-day analytics. Pro adds all skins, AI tools, advanced analytics, email collection, and removes the Cladly badge.",
  },
  {
    question: "What's the difference between a skin and a theme?",
    answer:
      "A theme changes colors. A skin rebuilds the whole experience — layout, typography, motion, and widgets — around how your profession actually presents online. A developer's page shouldn't look like a musician's.",
  },
  {
    question: "Can I switch skins after I publish?",
    answer:
      "Any time, in one click. Your links, bio, and analytics stay put — only the look changes.",
  },
  {
    question: "My profession doesn't have a skin yet. Should I wait?",
    answer:
      "No. Start with a universal skin today and switch the moment yours ships. New profession skins land regularly.",
  },
  {
    question: "Do I need to know how to code?",
    answer:
      "No. Pick your platforms, type your handle, and Cladly builds the links. Most people publish in under three minutes.",
  },
  {
    question: "Can I use my own domain?",
    answer:
      "Custom domains are on the Business plan (coming soon). Free and Pro pages live at cladly.bio/yourname — short, clean, and easy to remember.",
  },
] as const;

export function faqsForDisplay(aiEnabled: boolean) {
  return faqs.map((faq) => {
    if (aiEnabled || faq.question !== "Is Cladly really free?") {
      return faq;
    }

    return {
      ...faq,
      answer:
        "Yes — the Free plan includes one page, unlimited links, five starter skins, and 7-day analytics. Pro adds all skins, advanced analytics, email collection, and removes the Cladly badge.",
    };
  });
}
