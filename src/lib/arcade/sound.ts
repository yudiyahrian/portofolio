/**
 * The 8-bit sounds of the arcade, one small file each in public/sounds/arcade.
 * They are off until the visitor turns them on, and nothing is downloaded before that.
 */

import { readSave, setSound } from "@/lib/arcade/store";

const SOUNDS = [
  // Every machine
  "start", "blip", "coin", "no", "win", "lose", "prize", "miss",
  // Samurai Duel
  "round", "fight", "jump", "swing", "hit", "clash", "ko", "time",
  // Ultimate Tic-Tac-Toe
  "mark", "claim",
  // Bug Squash
  "squash",
  // Claw machine
  "motor", "grab", "fall", "land",
  // Vending machine
  "key", "turn", "stuck", "bump", "take",
] as const;

export type Sound = (typeof SOUNDS)[number];

const VOLUME = 0.9; // 1 is the loudest without distortion
const TOO_LATE = 500; // ms

let speaker: { context: AudioContext; output: AudioNode } | null = null;
let loading: Promise<unknown> | null = null;
const loaded = new Map<Sound, AudioBuffer>();

/** Gets the sounds ready. One that doesn't load stays silent until the next try. */
export function loadSounds() {
  loading ??= Promise.allSettled(
    SOUNDS.filter((sound) => !loaded.has(sound)).map(async (sound) => {
      const file = await fetch(`/sounds/arcade/${sound}.mp3`);
      // Before the first tap on the page, only an offline context is allowed to work
      const decoder = new OfflineAudioContext(1, 1, 44100);
      loaded.set(sound, await decoder.decodeAudioData(await file.arrayBuffer()));
    }),
  ).finally(() => {
    loading = null;
  });
  return loading;
}

/** Browsers keep a page silent until it is tapped or a key is pressed, so this has to run during one of those. */
function wake() {
  if (!speaker) {
    const context = new AudioContext();
    const output = new GainNode(context, { gain: VOLUME });
    output.connect(context.destination);
    speaker = { context, output };
  }
  const { context } = speaker;
  const awake = context.state === "running" ? null : context.resume().then(() => true, () => false);
  return { ...speaker, awake };
}

interface SoundOptions {
  /** 1 is the sound as it was made. Higher is faster too. */
  pitch?: number;
  /** Seconds to wait */
  after?: number;
}

export function playSound(sound: Sound, { pitch = 1, after = 0 }: SoundOptions = {}) {
  if (!readSave().sound) return;
  const { context, output, awake } = wake();
  const buffer = loaded.get(sound);
  if (!buffer) return;

  const play = () => {
    const source = new AudioBufferSourceNode(context, { buffer, playbackRate: pitch });
    source.connect(output);
    source.start(context.currentTime + after);
  };
  if (!awake) return play();

  // After a phone call, for example, the speaker can take a while. Don't play everything it missed at once.
  const asked = performance.now();
  awake.then((ok) => ok && performance.now() - asked < TOO_LATE && play());
}

/** A pitch close to this one. Sounds that come again and again are easier on the ears when no two are the same. */
export const about = (pitch: number) => pitch * (0.94 + Math.random() * 0.12);

/** Coins that drop one after the other */
export function playCoins(amount: number, after = 0) {
  for (let i = 0; i < amount; i++) playSound("coin", { after: after + i * 0.13 });
}

export async function turnSoundOn() {
  setSound(true);
  wake();
  await loadSounds();
  playSound("start");
}

export function turnSoundOff() {
  setSound(false);
  speaker?.context.close().catch(() => {});
  speaker = null;
}
