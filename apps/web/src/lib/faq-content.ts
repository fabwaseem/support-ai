export type FaqItem = { q: string; a: string };

export const faqLeft: FaqItem[] = [
  {
    q: "How do I add Vendale to my store?",
    a: "Copy one script tag from your dashboard and paste it before </body> on your site or theme. The chat bubble loads async—works on Shopify, WordPress, and custom stacks.",
  },
  {
    q: "Can it help with sales, not just support?",
    a: "Yes. Upload product info, offers, and objection-handling notes. Tune the system prompt to guide shoppers toward purchase while staying honest about policies.",
  },
  {
    q: "What can I upload to the knowledge base?",
    a: "PDF, DOCX, and TXT up to 15 MB per file, plus custom text for FAQs, shipping, and returns. Vendale chunks and retrieves relevant passages on every message.",
  },
  {
    q: "Is shopper data private?",
    a: "Transcripts stay in your account, scoped to your widgets. Restrict origins so only your domains can use the public chat API.",
  },
];

export const faqRight: FaqItem[] = [
  {
    q: "Which AI models are available?",
    a: "GPT-4o, GPT-4o mini, and GPT-3.5-turbo—select per widget with temperature and token limits.",
  },
  {
    q: "Can customers attach files in chat?",
    a: "Yes. Images use vision; documents are extracted and combined with your knowledge base for grounded answers.",
  },
  {
    q: "Do I need developers day to day?",
    a: "No. Merchants update docs, prompts, and branding from the dashboard. Engineering only helps with the initial embed if needed.",
  },
  {
    q: "Are there message limits?",
    a: "Beta includes 500 messages per month. Paid plans increase limits as your traffic grows.",
  },
];

export const allFaqItems: FaqItem[] = [...faqLeft, ...faqRight];
