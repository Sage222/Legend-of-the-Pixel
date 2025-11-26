
export const roll = (sides: number, count: number = 1): number => {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += Math.floor(Math.random() * sides) + 1;
  }
  return total;
};

export const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);

export const randomChoice = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

// --- Retro Audio Engine ---

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol: number = 0.1) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playWalk() {
    // Low thud
    this.playTone(100 + Math.random() * 50, 'triangle', 0.05, 0.05);
  }

  playBump() {
    this.playTone(60, 'sawtooth', 0.1, 0.1);
  }

  playAttack() {
    // Swoosh
    this.playTone(Math.random() * 200 + 400, 'square', 0.1, 0.1);
  }

  playHit() {
    // Crunch
    this.playTone(100, 'sawtooth', 0.2, 0.2);
  }

  playUi() {
    this.playTone(800, 'sine', 0.05, 0.05);
  }

  playWin() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;
    
    // Arpeggio
    const now = this.ctx.currentTime;
    [440, 554, 659, 880].forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.1, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.3);
    });
  }

  playMusic() {
     // Very basic ambient drone loop logic could go here, 
     // but browsers block auto-play audio usually.
     // We will rely on event-based SFX.
  }
}

export const sfx = new SoundEngine();
