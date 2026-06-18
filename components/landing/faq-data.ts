export const faqs = [
  {
    question: "How is this different from Linktree?",
    answer:
      "Linktree stacks your links in the same generic list everyone uses. Cladly gives you a beautiful page built to help people discover, follow, and connect with you — with skins, analytics, and design that grow with your audience.",
  },
  {
    question: "Is Cladly really free?",
    answer:
      "Yes — the Free plan includes one page, unlimited links, five starter skins, and 7-day analytics. Pro adds all skins, AI tools, advanced analytics, email collection, and removes the Cladly badge.",
  },
  {
    question: "What's the difference between a skin and a theme?",
    answer:
      "A theme changes colors. A skin rebuilds the whole experience — layout, typography, motion, and widgets — so your page looks as good as your content, not like a template with a new font.",
  },
  {
    question: "Can I switch skins after I publish?",
    answer:
      "Any time, in one click. Your links, bio, and analytics stay put — only the look changes.",
  },
  {
    question: "Don't see a skin you like?",
    answer:
      "No problem. Start with any skin today and switch whenever you want — your links carry over.",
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
