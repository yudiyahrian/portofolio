// Runs on the audio thread of the browser. The engine is a WebAssembly file of its own, so nothing
// that happens in the window can make the sound stutter.

class Stepwave extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super();
    const module = new WebAssembly.Module(processorOptions.engine);
    this.engine = new WebAssembly.Instance(module).exports;
    this.engine.start(sampleRate);
    this.size = this.engine.report_size();
    this.free = [new Float32Array(this.size), new Float32Array(this.size)];
    this.since = 0;
    this.port.onmessage = ({ data }) => {
      if (data instanceof ArrayBuffer) this.free.push(new Float32Array(data));
      else this.receive(data);
    };
  }

  receive(bytes) {
    const { memory, inbox, receive } = this.engine;
    new Uint8Array(memory.buffer, inbox(), bytes.length).set(bytes);
    receive(bytes.length);
  }

  process(_, [[left, right]]) {
    const { engine } = this;
    const { memory } = engine;
    const count = left.length;
    engine.render(count);
    left.set(new Float32Array(memory.buffer, engine.left(), count));
    right?.set(new Float32Array(memory.buffer, engine.right(), count));
    this.since += count;
    // No free array means that the window is busy or hidden. It gets the next report then.
    if (this.since >= 1024 && this.free.length > 0) {
      const numbers = this.free.pop();
      numbers.set(new Float32Array(memory.buffer, engine.report(), this.size));
      this.port.postMessage(numbers, [numbers.buffer]);
      this.since = 0;
    }
    return true;
  }
}

registerProcessor("stepwave", Stepwave);
