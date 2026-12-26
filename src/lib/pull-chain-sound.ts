let audio: AudioContext | undefined;

/** A dry click with a low knock under it and a fainter tick after it, pitched higher when the light goes on. */
export function playPullChain(lightOn: boolean) {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  resumePullChain();

  const now = audio.currentTime;
  const length = Math.floor(audio.sampleRate * 0.035);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 7;

  const click = new AudioBufferSourceNode(audio, { buffer });
  click
    .connect(new BiquadFilterNode(audio, { type: "bandpass", frequency: lightOn ? 2900 : 2300, Q: 1.6 }))
    .connect(new GainNode(audio, { gain: 1.1 }))
    .connect(audio.destination);
  click.start(now);

  const knock = new OscillatorNode(audio, { type: "triangle" });
  knock.frequency.setValueAtTime(lightOn ? 210 : 170, now);
  knock.frequency.exponentialRampToValueAtTime(70, now + 0.05);
  const knockVolume = new GainNode(audio);
  knockVolume.gain.setValueAtTime(0.3, now);
  knockVolume.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  knock.connect(knockVolume).connect(audio.destination);
  knock.start(now);
  knock.stop(now + 0.07);

  const tick = new AudioBufferSourceNode(audio, { buffer });
  tick
    .connect(new BiquadFilterNode(audio, { type: "highpass", frequency: 3800 }))
    .connect(new GainNode(audio, { gain: 0.35 }))
    .connect(audio.destination);
  tick.start(now + 0.03);
}

/** Browsers allow sound only once a touch has ended, so a sound started during a drag waits for this. */
export function resumePullChain() {
  if (audio?.state === "suspended") audio.resume().catch(() => {});
}
