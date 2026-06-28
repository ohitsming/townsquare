import { NextResponse } from "next/server";

// Placeholder content — will be replaced with Supabase queries
const CONTENT: Record<string, { title: string; body: string; author: string }> = {
  "rome-001": {
    title: "History of Rome",
    author: "Wikipedia",
    body: "Rome was the capital of the Roman Kingdom, the Roman Republic, and later the Roman Empire. It grew from a small pastoral community on the Tiber River into the most powerful city in the ancient world...",
  },
  "digest-001": {
    title: "Daily Digest",
    author: "Town Editors",
    body: "Today's top reads: black holes, quantum mechanics, the fall of Constantinople, and more. Join 12 explorers currently wandering the stacks.",
  },
  "phil-001": {
    title: "Ancient Philosophy",
    author: "Various",
    body: "Philosophy in ancient Greece began in the 6th century BC with the pre-Socratics, who attempted to find rational explanations for natural phenomena rather than relying on mythology...",
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const content = CONTENT[id];

  if (!content) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(content);
}
