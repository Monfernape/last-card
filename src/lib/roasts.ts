// Savage roast messages for Last Card penalties
// Theme: Maximum humiliation and ridicule

export type RoastTheme = 'angry' | 'normal';

export type PenaltyReason =
  | 'ace_of_spades'     // Got hit by Ace of Spades
  | 'invalid_play'      // Played wrong card
  | 'stacked_penalty'   // Drew from 2s stack
  | 'timeout'           // Ran out of time
  | 'generic';          // Fallback

export interface RoastMessage {
  id: string;
  targetPlayerId: string;
  targetPlayerName: string;
  sourcePlayerId?: string;
  sourcePlayerName?: string;
  penaltyCount: number;
  reason: PenaltyReason;
  theme: RoastTheme;
  message: string;
  timestamp: number;
}

// ANGRY THEME - ALL CAPS, MAXIMUM AGGRESSION, FIRE EMOJIS
export const ANGRY_ROASTS: Record<PenaltyReason, string[]> = {
  ace_of_spades: [
    "GET ABSOLUTELY DESTROYED 🔥💀🔥",
    "YOU JUST GOT SENT TO THE SHADOW REALM 💀💀💀",
    "HAHAHAHA GET WRECKED NOOB 🔥🔥🔥",
    "SKILL ISSUE DETECTED 📉📉📉",
    "REST IN PIECES BOZO 💀🪦💀",
    "{target} JUST GOT BODIED BY {source} 🔥💪🔥",
    "PACK YOUR BAGS {target}, YOU'RE DONE 🧳💀",
    "EMOTIONAL DAMAGE!!! 💥💥💥",
    "THAT'S WHAT YOU GET FOR EXISTING 😤🔥😤",
    "{target} IS NOW HOLDING A WHOLE LIBRARY 📚💀📚",
    "FIVE CARDS??? LMAOOO ENJOY 🔥😂🔥",
    "THE ACE OF SPADES SAID SIT DOWN 🪑💀",
    "{source} CHOSE VIOLENCE TODAY 😈🔥😈",
    "IMAGINE GETTING HIT BY AN ACE 🃏💀🃏",
    "YOU THOUGHT YOU WERE SAFE??? 😂💀😂",
  ],
  invalid_play: [
    "YOU ABSOLUTE DONKEY 🫏🫏🫏",
    "THAT WAS EMBARRASSINGLY STUPID 😭💀😭",
    "IMAGINE NOT KNOWING THE RULES 🤡🤡🤡",
    "BRAIN.EXE HAS STOPPED WORKING 🧠❌🧠",
    "SKILL DIFF IS INSANE RIGHT NOW 📉📉📉",
    "DID YOU EVEN LOOK AT YOUR CARDS??? 👀💀👀",
    "CERTIFIED CLOWN MOMENT 🤡🎪🤡",
    "{target} IS DOWN BAD 📉💀📉",
    "THAT'S NOT HOW THIS WORKS 😤🔥😤",
    "HELLO??? EARTH TO {target}??? 🌍💀🌍",
    "WRONG CARD GENIUS 🧠❌🧠",
    "LITERALLY JUST MATCH THE SUIT BRO 🃏💀🃏",
    "THE CARDS ARE RIGHT THERE 👆💀👆",
    "{target} FORGOT HOW TO PLAY 🤡🎪🤡",
    "THIS IS WHY WE CAN'T HAVE NICE THINGS 😤💀😤",
  ],
  stacked_penalty: [
    "COULDN'T ESCAPE THE STACK HUH? 📚💀📚",
    "THAT'S A LOT OF DAMAGE 💥💥💥",
    "EAT THOSE CARDS {target} 🍽️💀🍽️",
    "THE STACK WAS TOO THICK 📚🔥📚",
    "RATIO + L + SKILL ISSUE 📉💀📉",
    "GET STACKED ON 💀📚💀",
    "THEY KEPT COOKING AND YOU COULDN'T TAKE THE HEAT 🔥🔥🔥",
    "NO 2 TO SAVE YOU??? 😂💀😂",
    "THE STACK CLAIMS ANOTHER VICTIM 📚🪦📚",
    "{target} TRIED TO RUN BUT COULDN'T ESCAPE 🏃💀🏃",
    "YOU JUST GOT AVALANCHED 🏔️💀🏔️",
    "SHOULD'VE HAD A 2 READY 🃏😂🃏",
    "THE PILE GROWS AND SO DOES YOUR SHAME 📚🔥📚",
  ],
  timeout: [
    "TOO SLOW BOZO ⏰💀⏰",
    "HELLO??? ANYBODY HOME??? 🏠💀🏠",
    "AFK ANDY STRIKES AGAIN 😴💀😴",
    "{target} FORGOT HOW TO PLAY 🧠❌🧠",
    "TICK TOCK MF ⏰🔥⏰",
    "TIME'S UP SLOWPOKE 🐌💀🐌",
    "WE DON'T HAVE ALL DAY {target} ⏰😤⏰",
    "SPEED RUN FAILED 🏃💀🏃",
    "{target} FELL ASLEEP AT THE WHEEL 😴🔥😴",
    "20 SECONDS WAS TOO MUCH HUH 😂⏰😂",
    "LOADING... LOADING... TIMEOUT 💀⏰💀",
    "BLINK AND YOU'LL MISS IT - OH WAIT, {target} DID 👀💀👀",
    "FASTER REACTION TIME PLEASE 🐢💀🐢",
  ],
  generic: [
    "L 💀",
    "BOZO 🤡",
    "RIP 🪦",
    "GET REKT 🔥",
    "OOF SIZE: LARGE 😬💀😬",
    "HAHAHAHA 😂💀😂",
    "TOUGH LUCK BUDDY 🍀❌🍀",
    "SKILL ISSUE 📉💀📉",
    "GG EZ 😎💀😎",
    "LMAOOO 😂🔥😂",
  ],
};

// NORMAL THEME - Playful but less intense
export const NORMAL_ROASTS: Record<PenaltyReason, string[]> = {
  ace_of_spades: [
    "Ouch, that's gonna leave a mark",
    "The Ace of Spades claims another victim",
    "{source} just ended {target}'s whole career",
    "Five cards? That's rough buddy",
    "Maybe next time, {target}",
    "Well that escalated quickly",
    "{target} is now holding half the deck",
    "The universe has spoken... and it said no",
    "Spades don't lie, {target}",
    "That's what we call a party foul",
  ],
  invalid_play: [
    "That's... not how you play that card",
    "Reading is fundamental, {target}",
    "Nice try, but no",
    "{target} needs to review the rules",
    "Penalty for crimes against card games",
    "The card gods are displeased",
    "Let me explain how suits work...",
    "A for effort, F for execution",
    "So close yet so far",
    "Maybe try a different card next time?",
  ],
  stacked_penalty: [
    "The stack was too powerful",
    "Should've had a 2 ready",
    "{target} couldn't escape the avalanche",
    "Cards go brrrrr",
    "That's a lot of cards, friend",
    "The 2s have spoken",
    "Couldn't find a 2 in time",
    "{target} is now a card collector",
    "The stack always wins",
    "Better luck next time with that 2",
  ],
  timeout: [
    "Time's up!",
    "{target} ran out of time",
    "Thinking too hard there",
    "The clock waits for no one",
    "Quick decisions are key",
    "Tick tock, {target}",
    "Analysis paralysis got {target}",
    "Sometimes you just gotta play",
    "The timer is unforgiving",
    "Speed is part of the game",
  ],
  generic: [
    "Unlucky",
    "Tough break",
    "Happens to the best of us",
    "RIP",
    "Better luck next round",
    "The cards have spoken",
    "That's the game",
    "Oops",
    "Well then...",
    "Classic {target}",
  ],
};

// Messages that appear during penalty card dealing animation
export const DEALING_MOCKS = [
  "KEEP EM COMING 💀",
  "THERE'S MORE 🔥",
  "NOT DONE YET 😈",
  "ANOTHER ONE 🎵",
  "AND ANOTHER 💀",
  "AAAND ANOTHER 🔥",
  "LMAOOO 😂",
  "REST IN PIECES 🪦",
  "ENJOY 😈",
  "THE PAIN CONTINUES 💀",
  "STILL GOING 🔥",
  "MORE CARDS 📚",
];

// Generate a roast message
export function generateRoast({
  targetPlayerId,
  targetPlayerName,
  sourcePlayerId,
  sourcePlayerName,
  penaltyCount,
  reason,
  theme,
}: {
  targetPlayerId: string;
  targetPlayerName: string;
  sourcePlayerId?: string;
  sourcePlayerName?: string;
  penaltyCount: number;
  reason: PenaltyReason;
  theme: RoastTheme;
}): RoastMessage {
  const roasts = theme === 'angry' ? ANGRY_ROASTS : NORMAL_ROASTS;
  const messages = roasts[reason] || roasts.generic;

  // Pick a random message
  let message = messages[Math.floor(Math.random() * messages.length)];

  // Replace placeholders
  message = message.replace(/\{target\}/g, targetPlayerName);
  message = message.replace(/\{source\}/g, sourcePlayerName || 'Someone');

  return {
    id: Math.random().toString(36).slice(2),
    targetPlayerId,
    targetPlayerName,
    sourcePlayerId,
    sourcePlayerName,
    penaltyCount,
    reason,
    theme,
    message,
    timestamp: Date.now(),
  };
}

// Get a random dealing mock message
export function getRandomDealingMock(): string {
  return DEALING_MOCKS[Math.floor(Math.random() * DEALING_MOCKS.length)];
}
