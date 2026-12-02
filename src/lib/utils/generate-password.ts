const UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
// No quotes, backslash or spaces: the password is read aloud or pasted into chats.
const SYMBOLS = "!@#$%&*?-_=+";

const CHARACTER_SETS = [UPPERCASE, LOWERCASE, DIGITS, SYMBOLS] as const;
const ALL_CHARACTERS = CHARACTER_SETS.join("");

export const GENERATED_PASSWORD_LENGTH = 20;
const UINT32_RANGE = 0x1_0000_0000;

/** Unbiased random integer in [0, max) using the Web Crypto API (rejection sampling). */
function randomIndex(max: number): number {
  const limit = UINT32_RANGE - (UINT32_RANGE % max);
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

const pick = (characters: string): string => characters[randomIndex(characters.length)];

/**
 * Strong random password: at least one uppercase, lowercase, digit and symbol,
 * the rest drawn from all of them, then shuffled (Fisher-Yates). Ambiguous
 * characters (0/O, 1/l/I) are left out so it can be dictated without mistakes.
 */
export function generateStrongPassword(length: number = GENERATED_PASSWORD_LENGTH): string {
  if (length < CHARACTER_SETS.length) {
    throw new RangeError(`Password length must be at least ${CHARACTER_SETS.length}`);
  }
  const characters = CHARACTER_SETS.map(pick);
  while (characters.length < length) characters.push(pick(ALL_CHARACTERS));

  for (let i = characters.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [characters[i], characters[j]] = [characters[j], characters[i]];
  }
  return characters.join("");
}
