// Reuse one local audio element per effect and keep failures isolated from gameplay.
(() => {
  const settingsKey = "g0462-audio-settings";
  const defaultSettings = { enabled: true, masterVolume: 0.65 };

  function clampVolume(value) {
    return Math.max(0, Math.min(1, value));
  }

  class SoundManager {
    constructor(effects) {
      this.effects = effects;
      this.audioElements = new Map();
      this.failedEffects = new Set();
      this.lastPlayedAt = new Map();
      this.unlocked = false;
      this.storageWarningShown = false;
      this.settings = this.readSettings();

      if (typeof window.Audio === "function") {
        Object.entries(effects).forEach(([name, effect]) => {
          const audio = new window.Audio(effect.src);
          audio.preload = "auto";
          audio.addEventListener("error", () => this.markUnavailable(name));
          this.audioElements.set(name, audio);
        });
      }

      this.applyVolume();
    }

    readSettings() {
      try {
        const saved = window.localStorage.getItem(settingsKey);
        if (!saved) {
          return { ...defaultSettings };
        }

        const parsed = JSON.parse(saved);
        return {
          enabled: typeof parsed.enabled === "boolean"
            ? parsed.enabled
            : defaultSettings.enabled,
          masterVolume: Number.isFinite(parsed.masterVolume)
            ? clampVolume(parsed.masterVolume)
            : defaultSettings.masterVolume,
        };
      } catch (error) {
        this.warnStorageOnce("Audio settings could not be loaded; defaults are in use.", error);
        return { ...defaultSettings };
      }
    }

    saveSettings() {
      try {
        window.localStorage.setItem(settingsKey, JSON.stringify(this.settings));
      } catch (error) {
        this.warnStorageOnce("Audio settings could not be saved.", error);
      }
    }

    warnStorageOnce(message, error) {
      if (!this.storageWarningShown) {
        console.warn(`[SoundManager] ${message}`, error);
        this.storageWarningShown = true;
      }
    }

    unlock() {
      this.unlocked = true;
    }

    isEnabled() {
      return this.settings.enabled;
    }

    getMasterVolume() {
      return this.settings.masterVolume;
    }

    setEnabled(enabled) {
      this.settings.enabled = Boolean(enabled);
      if (!this.settings.enabled) {
        this.stopAll();
      }
      this.applyVolume();
      this.saveSettings();
    }

    setMasterVolume(volume, persist = true) {
      this.settings.masterVolume = clampVolume(volume);
      this.applyVolume();
      if (persist) {
        this.saveSettings();
      }
    }

    applyVolume() {
      this.audioElements.forEach((audio, name) => {
        const effect = this.effects[name];
        audio.volume = this.settings.enabled
          ? this.settings.masterVolume * effect.gain
          : 0;
      });
    }

    stopAll() {
      this.audioElements.forEach((audio) => {
        audio.pause();
        if (audio.readyState > 0) {
          audio.currentTime = 0;
        }
      });
    }

    play(name) {
      const effect = this.effects[name];
      const audio = this.audioElements.get(name);
      if (
        !this.settings.enabled ||
        !this.unlocked ||
        !effect ||
        !audio ||
        this.failedEffects.has(name)
      ) {
        return false;
      }

      const now = performance.now();
      const lastPlayed = this.lastPlayedAt.get(name);
      if (lastPlayed !== undefined && now - lastPlayed < effect.cooldownMs) {
        return false;
      }

      this.lastPlayedAt.set(name, now);
      audio.pause();
      if (audio.readyState > 0) {
        audio.currentTime = 0;
      }
      audio.volume = this.settings.masterVolume * effect.gain;

      const playback = audio.play();
      if (playback && typeof playback.catch === "function") {
        playback.catch((error) => {
          if (error.name === "NotAllowedError") {
            this.unlocked = false;
          } else if (error.name !== "AbortError") {
            this.markUnavailable(name, error);
          }
        });
      }
      return true;
    }

    markUnavailable(name, error) {
      if (this.failedEffects.has(name)) {
        return;
      }

      this.failedEffects.add(name);
      const effect = this.effects[name];
      console.warn(
        `[SoundManager] Sound effect "${name}" is unavailable: ${effect.src}`,
        error || "",
      );
    }

    getUnavailableEffects() {
      return Array.from(this.failedEffects);
    }
  }

  window.SoundManager = SoundManager;
})();
