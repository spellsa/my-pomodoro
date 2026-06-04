const timerInteractionSound = new Audio("../assets/timer-interaction-sound.wav");
const TRANSITION_SOUND_REPEAT_COUNT = 3;
const TRANSITION_SOUND_DELAY_MS = 1000;

function playAudio(audio) {
  const sound = audio.cloneNode();
  sound.play().catch((error) => {
    console.error("音声の再生に失敗しました:", error);
  });
}

/**
 * トランジション音を繰り返し再生する関数
 */
export function playTransitionSound() {
  for (let i = 0; i < TRANSITION_SOUND_REPEAT_COUNT; i++) {
    setTimeout(() => {
      playAudio(timerInteractionSound);
    }, i * TRANSITION_SOUND_DELAY_MS);
  }
}

/**
 * タイマー操作音を再生する関数
 */
export function playTimerInteractionSound() {
  playAudio(timerInteractionSound);
}
