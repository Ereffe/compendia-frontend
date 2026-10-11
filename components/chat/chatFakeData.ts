import { chatSessionId, type ChatConversation } from "./chatController";

// shortcut: sample data until the backend chat works (docs/backend-chat-issues.md), then load chatSessions + chatHistory
export const fakeConversations = (me: string): ChatConversation[] => [
  {
    sessionId: chatSessionId(me, "fake-anna"),
    corespondentName: "Anna Kowalska",
    messages: [
      { senderId: "fake-anna", content: "Cześć! Przeczytałam Twój artykuł o sieciach neuronowych.", dateSent: "2026-10-11T08:12:00Z" },
      { senderId: "fake-anna", content: "Fragment o propagacji wstecznej jest bardzo jasny 👏", dateSent: "2026-10-11T08:12:40Z" },
      { senderId: me, content: "Dzięki! Zastanawiam się jeszcze nad przykładem z regularyzacją.", dateSent: "2026-10-11T08:20:00Z" },
      { senderId: "fake-anna", content: "Może dodaj porównanie L1 i L2 na jednym wykresie?", dateSent: "2026-10-11T08:24:10Z" },
    ],
  },
  {
    sessionId: chatSessionId(me, "fake-piotr"),
    corespondentName: "Piotr Nowak",
    messages: [
      { senderId: me, content: "Hej, czy masz DOI do tej pracy o tektonice płyt, którą cytowałeś?", dateSent: "2026-10-10T17:02:00Z" },
      { senderId: "fake-piotr", content: "Jasne: 10.1038/nature14539. Sprawdź też bibliografię, jest tam kilka dobrych źródeł.", dateSent: "2026-10-10T17:30:00Z" },
    ],
  },
  {
    sessionId: chatSessionId(me, "fake-julia"),
    corespondentName: "Julia Wiśniewska",
    messages: [
      { senderId: "fake-julia", content: "Hi! Would you like to co-author an article on game theory?", dateSent: "2026-10-08T12:00:00Z" },
    ],
  },
];
