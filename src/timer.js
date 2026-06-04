import { playTransitionSound } from "./sound.js";

const COUNTDOWN_WARNING_SECONDS = 3;
let countdownIntervalId = null;

export const timerState = {
  phase: "idle",
  remainingSeconds: 25 * 60, // 25分
  hasUsedWorkSessionExtension: false,
  completedWorkSessionCount: 0,
  currentWorkSessionCount: 0,
};

const timerSettings = {
  workSessionSeconds: 25 * 60,
  shortBreakSessionSeconds: 5 * 60,
  longBreakSessionSeconds: 20 * 60,
  workSessionExtensionSeconds: 5 * 60,
  longBreakInterval: 4,
};

export function runPrimaryTimerAction(onTick, onComplete) {
  const currentPhase = timerState.phase;

  switch (currentPhase) {
    case "idle":
      startWorkSession(onTick, onComplete);
      break;

    case "working":
      timerState.phase = "paused";
      stopCountdown();
      break;

    case "paused":
      timerState.phase = "working";
      startCountdown(onTick, onComplete);
      break;

    case "onShortBreak":
      startWorkSession(onTick, onComplete);
      break;

    case "onLongBreak":
      startWorkSession(onTick, onComplete);
      break;
  }
}

export function runExtendWorkSession() {
  if (timerState.phase !== "working" || timerState.hasUsedWorkSessionExtension) {
    return false;
  }

  timerState.remainingSeconds += timerSettings.workSessionExtensionSeconds;
  timerState.hasUsedWorkSessionExtension = true;
  return true;
}

/**
 * 作業セッションを開始する関数
 */
function startWorkSession(onTick, onComplete) {
  timerState.phase = "working";
  timerState.remainingSeconds = timerSettings.workSessionSeconds;
  timerState.hasUsedWorkSessionExtension = false;
  timerState.currentWorkSessionCount += 1;
  startCountdown(onTick, onComplete);
}

/**
 * 短い休憩セッションを開始する関数
 */
function startShortBreakSession(onTick, onComplete) {
  timerState.phase = "onShortBreak";
  timerState.remainingSeconds = timerSettings.shortBreakSessionSeconds;
  startCountdown(onTick, onComplete);
}

/**
 * 長い休憩セッションを開始する関数
 */
function startLongBreakSession(onTick, onComplete) {
  timerState.phase = "onLongBreak";
  timerState.remainingSeconds = timerSettings.longBreakSessionSeconds;
  startCountdown(onTick, onComplete);
}

/**
 * カウントダウンを開始する関数
 */
function startCountdown(onTick, onComplete) {
  if (countdownIntervalId) {
    return;
  }

  if (timerState.remainingSeconds <= 0) {
    return;
  }

  countdownIntervalId = setInterval(() => {
    timerState.remainingSeconds -= 1;

    if (timerState.remainingSeconds === COUNTDOWN_WARNING_SECONDS) {
      playTransitionSound();
    }

    if (timerState.remainingSeconds <= 0) {
      handleTimerCompletion(onTick, onComplete);
      return;
    }

    onTick();
  }, 1000);
}

/**
 * カウントダウンを停止する関数
 */
function stopCountdown() {
  if (!countdownIntervalId) {
    return;
  }

  clearInterval(countdownIntervalId);
  countdownIntervalId = null;
}

/**
 * タイマーが0になったときの処理
 */
function handleTimerCompletion(onTick, onComplete) {
  stopCountdown();

  switch (timerState.phase) {
    case "working":
      timerState.completedWorkSessionCount += 1;

      const shouldTakeLongBreak =
        timerState.completedWorkSessionCount % timerSettings.longBreakInterval === 0;

      if (shouldTakeLongBreak) {
        startLongBreakSession(onTick, onComplete);
      } else {
        startShortBreakSession(onTick, onComplete);
      }

      break;

    case "onShortBreak":
      startWorkSession(onTick, onComplete);
      break;

    case "onLongBreak":
      startWorkSession(onTick, onComplete);
      break;
  }

  onComplete();
}
