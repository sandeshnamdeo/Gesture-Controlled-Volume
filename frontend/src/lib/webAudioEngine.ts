export class WebAudioEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private paused = true;
  private chordIndex = 0;
  private progressionTimer: number | null = null;
  private readonly chords = [
    [174.61, 220, 261.63],
    [146.83, 196, 246.94],
    [164.81, 207.65, 246.94],
    [130.81, 174.61, 220],
  ];

  async play(volumePercent: number): Promise<void> {
    const context = this.getContext();
    await context.resume();

    if (this.oscillators.length === 0) {
      for (const frequency of this.chords[0]) {
        const oscillator = context.createOscillator();
        const voiceGain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        voiceGain.gain.value = 0.24;
        oscillator.connect(voiceGain);
        voiceGain.connect(this.masterGain!);
        oscillator.start();
        this.oscillators.push(oscillator);
      }
    }

    this.paused = false;
    this.setVolume(volumePercent);
    this.startProgression();
  }

  pause(): void {
    this.paused = true;
    if (this.progressionTimer !== null) {
      window.clearInterval(this.progressionTimer);
      this.progressionTimer = null;
    }
    this.setGain(0);
  }

  setVolume(volumePercent: number): void {
    const normalized = Math.max(0, Math.min(100, volumePercent)) / 100;
    this.setGain(this.paused ? 0 : normalized * normalized * 0.18);
  }

  async close(): Promise<void> {
    if (this.progressionTimer !== null) {
      window.clearInterval(this.progressionTimer);
      this.progressionTimer = null;
    }
    this.oscillators.forEach((oscillator) => oscillator.stop());
    this.oscillators = [];
    if (this.context && this.context.state !== "closed") {
      await this.context.close();
    }
    this.context = null;
    this.masterGain = null;
    this.paused = true;
  }

  private getContext(): AudioContext {
    if (this.context) return this.context;

    const AudioContextConstructor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextConstructor) {
      throw new Error("Web Audio is not supported by this browser.");
    }

    this.context = new AudioContextConstructor();
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.context.destination);
    return this.context;
  }

  private setGain(value: number): void {
    if (!this.context || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(this.context.currentTime);
    this.masterGain.gain.setTargetAtTime(value, this.context.currentTime, 0.08);
  }

  private startProgression(): void {
    if (this.progressionTimer !== null) return;
    this.progressionTimer = window.setInterval(() => {
      if (!this.context || this.paused) return;
      this.chordIndex = (this.chordIndex + 1) % this.chords.length;
      const chord = this.chords[this.chordIndex];
      this.oscillators.forEach((oscillator, index) => {
        oscillator.frequency.setTargetAtTime(
          chord[index],
          this.context!.currentTime,
          0.7,
        );
      });
    }, 4200);
  }
}
