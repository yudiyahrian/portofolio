// The bridge between the window and the audio thread. The functions here are called from
// src/audio/web.rs.

// This file ends up in snippets/<name>/web/, three folders below the page.
const root = new URL("../../../", import.meta.url);

let context, node, report, trouble;
const waiting = [];
let engine;

export function prepare() {
  engine = fetch(new URL("stepwave_engine.wasm", root)).then((answer) => {
    if (!answer.ok) throw new Error(answer.status);
    return answer.arrayBuffer();
  });
  engine.catch(() => (trouble = "The sound could not be loaded. Reload the page to try again."));
  // A page may only make sound after somebody touched it. Phones also stop it, for example for a
  // call, so every touch asks again.
  for (const name of ["pointerdown", "pointerup", "touchend", "keydown"]) {
    addEventListener(name, wake, { capture: true, passive: true });
  }
}

function wake() {
  if (!context) start();
  else if (context.state !== "running" && context.state !== "closed") context.resume().catch(() => {});
}

async function start() {
  try {
    // Without this, an iPhone in silent mode stays silent.
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    context = new AudioContext({ latencyHint: "interactive" });
    await context.audioWorklet.addModule(new URL("worklet.js", root));
    node = new AudioWorkletNode(context, "stepwave", {
      numberOfInputs: 0,
      outputChannelCount: [2],
      processorOptions: { engine: await engine },
    });
    node.port.onmessage = ({ data }) => {
      if (report) giveBack(report);
      report = data;
    };
    node.connect(context.destination);
    for (const bytes of waiting.splice(0)) node.port.postMessage(bytes);
  } catch {
    trouble ??= "This browser cannot play the sound.";
  }
}

/** The audio thread uses the same few arrays over and over, so it never has to clean up. */
function giveBack(numbers) {
  node.port.postMessage(numbers.buffer, [numbers.buffer]);
}

export function send(bytes) {
  const copy = bytes.slice();
  if (node) node.port.postMessage(copy);
  else waiting.push(copy);
}

/** Copies the newest report. False if there is none since the last time. */
export function latest(numbers) {
  if (!report) return false;
  numbers.set(report);
  giveBack(report);
  report = undefined;
  return true;
}

export function latency() {
  return context?.outputLatency || context?.baseLatency || 0;
}

export function problem() {
  return trouble;
}

export function download(name, bytes) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([bytes.slice()], { type: "audio/wav" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export function calm() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function home() {
  return location.origin + location.pathname;
}

export function keep(address) {
  history.replaceState(null, "", address);
}
