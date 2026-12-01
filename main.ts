// Pitch the 1 kg High-Protein Pizza
// (u-rainaaprilia-pitch-the-1-kg-high-protein-pizza-ad5f47f0)
//
// This program writes one short pitch for a 1 kg high-protein pizza to the
// grader's output directory as entry.txt. The pitch accounts for the whole
// kilo: every ingredient carries its weight and its protein, the weights
// sum to exactly 1,000 g and the protein to 151 g, then timed home-oven
// steps close the sale.
//
// It runs on Node 22 using only the standard library. The pitch is a fixed
// string, so every run writes exactly the same bytes: no input is read, no
// clock or random value is consulted, and nothing touches the network.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts && cat out/entry.txt

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The pitch (596 characters, verified; two paragraphs: the accounted kilo
// with its protein breakdown, then the bake).
const PITCH = `One kilo of pizza. 151g protein. Every gram counted: strong flour 250g (31g), 0% Greek yoghurt 220g (22g), egg whites 60g (7g), passata 120g (2g), low-fat mozzarella 150g (30g), cooked chicken breast 170g (52g), parmesan 20g (7g), baking powder, salt, oil 10g. Total: 1,000g, 38g protein a quarter.

Knead dough 3 min; rest 10. Roll thin on a hot oiled tray; top with garlicky oregano passata, chicken, cheeses. Bake 240C, 12-14 min, till crust blisters and cheese bubbles. Rest 2 min: crisp edges, chewy centre, juicy chicken, long cheese pulls. Supermarket ingredients, 30 min. Bake it tonight.`;

// The gate in the competition rules: entry.txt must be UTF-8 text of 1 to
// 600 characters, and not only whitespace. Refuse to write rather than
// hand the grader an invalid entry. Characters are counted as code
// points (the gate counts characters, not UTF-16 units), and the pitch
// is held to its own accounting: the ingredient weights must sum to
// 1,000 g and their protein to 151 g, exactly as the text claims.
const WEIGHTS_G = [250, 220, 60, 120, 150, 170, 20, 10];
const PROTEIN_G = [31, 22, 7, 2, 30, 52, 7];

function checkGate(text: string): void {
  const codePoints = [...text].length;
  if (codePoints < 1 || codePoints > 600) {
    throw new Error(`pitch must be 1-600 characters, got ${codePoints}`);
  }
  if (text.trim().length === 0) {
    throw new Error('pitch must not be only whitespace');
  }
  // ASCII only, so the UTF-8 byte count equals the character count and
  // the Size tie-break can never disagree with the gate.
  if (/[^\x00-\x7F]/.test(text)) {
    throw new Error('pitch must be plain ASCII');
  }
  const weight = WEIGHTS_G.reduce((sum, g) => sum + g, 0);
  const protein = PROTEIN_G.reduce((sum, g) => sum + g, 0);
  if (weight !== 1000 || protein !== 151) {
    throw new Error(`accounting drift: ${weight} g, ${protein} g protein`);
  }
  if (!text.includes('1,000g') || !text.includes('151g protein')) {
    throw new Error('pitch must state its 1,000g total and 151g protein');
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

checkGate(PITCH);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'entry.txt'), PITCH, 'utf8');

