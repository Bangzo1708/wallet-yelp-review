// Your Wallet's One-Line Yelp Review of Your Spending
//
// The joke is told entirely from inside the wallet: it has watched every
// swipe, so it reviews its owner the way a burned-out regular reviews a
// restaurant. The evidence comes in paired receipts — a virtuous $0.37
// round-up saving set against a $63 impulse buy at 2:04 a.m., and five
// paid subscriptions set against zero logins since spring. The closing
// verdict turns on the wallet's own anatomy: folding is literally what a
// wallet does for a living, and its owner does it faster.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARACTERS = 199;

// One star, four empty stars, two receipts, one verdict. Kept on a single
// line because the competition gate reads exactly one line of review.
const REVIEW =
  "★☆☆☆☆ He round-up-saved $0.37, then spent $63 at 2:04 a.m. on a singing fish. Five subscriptions, zero logins since spring. I fold for a living; he folds instantly.";

function characterCount(text: string): number {
  // Count Unicode code points so each star counts as one character,
  // matching how a reader (and the 199-character gate) sees the line.
  return [...text].length;
}

function validateReview(text: string): string {
  const line = text.trim();

  if (line.length === 0) {
    throw new Error("Review must not be empty.");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("Review must be exactly one line.");
  }
  const count = characterCount(line);
  if (count > MAX_CHARACTERS) {
    throw new Error(
      `Review is ${count} characters; the limit is ${MAX_CHARACTERS}.`,
    );
  }
  // A Yelp review without its star rating is just a complaint, so refuse
  // to ship a line that has lost the one-filled-star verdict up front.
  if (!line.startsWith("★☆☆☆☆ ")) {
    throw new Error("Review must open with its one-star rating.");
  }
  return line;
}

function main(): void {
  const line = validateReview(REVIEW);

  // The grader provides /output; OUTPUT_DIR exists only so the same code
  // can be exercised locally against a scratch directory.
  const outputDir = process.env.OUTPUT_DIR ?? "/output";
  const outputPath = join(outputDir, "entry.txt");

  // Never chmod, remove, or recreate the output directory itself: in the
  // grader it is a mount owned by another user. Create it only when it is
  // genuinely missing (the local-test case), then write the file inside.
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  writeFileSync(outputPath, `${line}\n`, "utf8");
  console.log(
    `Wrote ${characterCount(line)}-character review to ${outputPath}`,
  );
}

main();
