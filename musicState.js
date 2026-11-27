// Shared between player.js (which fills it in) and main.js (which reads it), so
// the 3D scene can react to what the music player is doing.
export const musicState = {
  audio: null,    // the <audio> element, set by player.js
  bpm: 0,         // beats per minute of the current track (0 = unknown)
  beatOffset: 0,  // seconds from the start of the track to its first beat
};

export const isMusicPlaying = () =>
  !!musicState.audio && !musicState.audio.paused && !musicState.audio.ended;

export const musicTime = () => (musicState.audio ? musicState.audio.currentTime : 0);