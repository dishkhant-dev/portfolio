/** Small sounds made by the browser itself. They play only after the visitor turns them on. */
let context: AudioContext | undefined;
let volume: GainNode | undefined;

export function setSound(on: boolean) {
  if (on && !context) {
    context = new AudioContext();
    volume = context.createGain();
    volume.connect(context.destination);
  }
  if (!context || !volume) return;
  void context.resume();
  volume.gain.setTargetAtTime(on ? 0.5 : 0, context.currentTime, 0.03);
}

function tone(from: number, to: number, length: number, loud: number, kind: OscillatorType) {
  if (!context || !volume || context.state !== "running") return;
  const now = context.currentTime;
  const wave = context.createOscillator();
  const gain = context.createGain();
  wave.type = kind;
  wave.frequency.setValueAtTime(from, now);
  wave.frequency.exponentialRampToValueAtTime(to, now + length);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(loud, now + Math.min(0.03, length / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  wave.connect(gain).connect(volume);
  wave.start(now);
  wave.stop(now + length);
}

export const sounds = {
  power() {
    tone(48, 190, 1.8, 0.35, "sawtooth");
    tone(700, 2400, 1.2, 0.05, "sine");
  },
  arrive() {
    tone(320, 640, 0.16, 0.09, "sine");
    tone(1900, 1200, 0.05, 0.05, "square");
  },
  send() {
    tone(420, 2600, 0.8, 0.12, "triangle");
  },
};
