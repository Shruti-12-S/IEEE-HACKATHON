import Book from "../models/Book.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { askAiText, getAiProvider } from "../utils/aiService.js";

const STOP_WORDS = new Set([
  "i", "want", "need", "me", "my", "the", "a", "an", "for", "of", "on", "in", "to", "is", "are",
  "give", "show", "suggest", "recommend", "find", "book", "books", "some", "best", "good",
  "about", "please", "can", "you", "get", "list", "with", "and", "or", "library", "have", "any"
]);

const TOPIC_ALIASES = {
  ai: ["ai", "artificial intelligence", "machine learning", "neural", "deep learning"],
  ml: ["ml", "machine learning", "data science", "scikit", "tensorflow"],
  dsa: ["dsa", "data structures", "algorithms", "algorithm"],
  dbms: ["dbms", "database", "sql", "data-intensive"],
  web: ["web", "react", "javascript", "node", "mern", "html", "css", "full stack"],
  cloud: ["cloud", "aws", "azure", "docker", "kubernetes"],
  python: ["python"],
  ux: ["ui", "ux", "design", "figma"]
};

const findCatalogBooks = async (query = "") => {
  const words = String(query)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  if (!words.length) return [];

  const expanded = new Set();
  for (const w of words) {
    expanded.add(w);
    if (TOPIC_ALIASES[w]) TOPIC_ALIASES[w].forEach((a) => expanded.add(a));
  }

  const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const orConditions = [...expanded].flatMap((term) => {
    const rx = new RegExp(escapeRegex(term), "i");
    return [{ title: rx }, { author: rx }, { category: rx }, { topic: rx }, { tags: rx }];
  });

  const books = await Book.find({ $or: orConditions })
    .select("title author category topic availableCopies totalCopies averageRating")
    .sort({ averageRating: -1, issueCount: -1 })
    .limit(5);

  return books.map((b) => ({
    _id: b._id.toString(),
    title: b.title,
    author: b.author,
    category: b.category,
    topic: b.topic,
    availableCopies: b.availableCopies,
    totalCopies: b.totalCopies,
    path: `/books/${b._id}`
  }));
};

export const chat = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) return res.status(400).json({ message: "Message is required" });

  const matchedBooks = await findCatalogBooks(message);
  const catalogContext = matchedBooks.length
    ? `\n\nLibrary catalog matches (include clickable markdown links like [Title](/books/ID) when relevant):\n${matchedBooks
        .map((b) => `- [${b.title}](${b.path}) by ${b.author} (${b.category}, ${b.availableCopies > 0 ? `${b.availableCopies} available` : "reserve only"})`)
        .join("\n")}`
    : "";

  const context = history
    .slice(-6)
    .map((item) => `${item.role === "assistant" ? "Assistant" : "Student"}: ${item.content}`)
    .join("\n");
  const prompt = `${context ? `${context}\n\n` : ""}Student: ${message}${catalogContext}`;
  const result = await askAiText(prompt);

  let reply = result.text;
  if (result.provider === "fallback" && matchedBooks.length > 0 && /book|read|suggest|recommend|find|list|want/i.test(message)) {
    reply = `Here are the matching titles found in the CampusShelf catalog. Select any book below to view details, availability, or submit a request.`;
  }

  res.json({
    provider: result.provider,
    reply,
    matchedBooks
  });
});

export const status = asyncHandler(async (req, res) => {
  res.json({
    provider: getAiProvider(),
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    fallbackAvailable: true
  });
});
