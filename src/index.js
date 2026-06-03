const timerInteractionSound = new Audio("../assets/timer-interaction-sound.wav");

const primaryTimerActionButton = document.getElementById("primary-timer-action-button");
const extendWorkSessionButton = document.getElementById("extend-work-session-button");
const pomodoroTimeDisplay = document.getElementById("pomodoro-time-display");
const menuToggleButton = document.getElementById("menu-toggle-button");
const pomodoroPhaseDisplay = document.getElementById("pomodoro-phase-display");
const pomodoroSessionCountDisplay = document.getElementById("pomodoro-session-count-display");

// サイドパネル系
const sideMenuPanel = document.getElementById("side-menu-panel");
const youtubeUrlInput = document.getElementById("youtube-url-input");
const youtubeUrlSubmitButton = document.getElementById("youtube-url-submit-button");

let countdownIntervalId = null;

const DEBUG_TIME_STEP_SECONDS_SHORT = 10;
const DEBUG_TIME_STEP_SECONDS_LONG = 60;
const searchParams = new URLSearchParams(window.location.search);
const isDebugMode = searchParams.get("debug") === "true";

const COUNTDOWN_WARNING_SECONDS = 3;
const TRANSITION_SOUND_REPEAT_COUNT = 3;
const TRANSITION_SOUND_DELAY_MS = 1000;

const timerState = {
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

const timerPhaseViewSettings = {
  idle: {
    primaryButtonText: "スタート",
    displayText: "ポモドーロタイマーを開始しましょう！",
    canExtendWorkSession: false,
  },
  working: {
    primaryButtonText: "ストップ",
    displayText: "作業中",
    canExtendWorkSession: true,
  },
  paused: {
    primaryButtonText: "再開",
    displayText: "一時停止中",
    canExtendWorkSession: false,
  },
  onShortBreak: {
    primaryButtonText: "休憩をスキップ",
    displayText: "短い休憩中",
    canExtendWorkSession: false,
  },
  onLongBreak: {
    primaryButtonText: "休憩をスキップ",
    displayText: "長い休憩中",
    canExtendWorkSession: false,
  },
};

/**
 * 作業セッションを開始する関数
 */
function startWorkSession() {
  timerState.phase = "working";
  timerState.remainingSeconds = timerSettings.workSessionSeconds;
  timerState.hasUsedWorkSessionExtension = false;
  timerState.currentWorkSessionCount += 1;
  startCountdown();
}

/**
 * 短い休憩セッションを開始する関数
 */
function startShortBreakSession() {
  timerState.phase = "onShortBreak";
  timerState.remainingSeconds = timerSettings.shortBreakSessionSeconds;
  startCountdown();
}

/**
 * 長い休憩セッションを開始する関数
 */
function startLongBreakSession() {
  timerState.phase = "onLongBreak";
  timerState.remainingSeconds = timerSettings.longBreakSessionSeconds;
  startCountdown();
}

/**
 * タイマーの状態に応じてコントロールボタン状態を更新する関数
 */
function updateTimerControls() {
  const currentPhase = timerState.phase;
  const currentPhaseSettings = timerPhaseViewSettings[currentPhase];

  const canExtendWorkSession =
    currentPhaseSettings.canExtendWorkSession && !timerState.hasUsedWorkSessionExtension;

  primaryTimerActionButton.textContent = currentPhaseSettings.primaryButtonText;
  extendWorkSessionButton.disabled = !canExtendWorkSession;
}

/**
 * タイマーの残り時間表示を更新する関数
 */
function updateTimerDisplay() {
  pomodoroTimeDisplay.textContent = formatSecondsToTimeText(timerState.remainingSeconds);
}

function updateTimerPhaseDisplay() {
  const currentPhase = timerState.phase;
  const currentPhaseSettings = timerPhaseViewSettings[currentPhase];

  pomodoroPhaseDisplay.textContent = currentPhaseSettings.displayText;
}

function updatePomodoroSessionCountDisplay() {
  const displayCount =
    timerState.currentWorkSessionCount === 0 ? 1 : timerState.currentWorkSessionCount;
  pomodoroSessionCountDisplay.textContent = `現在: ${displayCount} ポモドーロ`;
}

/**
 * 各種表示関数をまとめて呼び出すラッパー関数
 */
function updateTimerView() {
  updateTimerControls();
  updateTimerDisplay();
  updateTimerPhaseDisplay();
  updatePomodoroSessionCountDisplay();
}

/**
 * カウントダウンを開始する関数
 */
function startCountdown() {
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
      handleTimerCompletion();
      return;
    }

    updateTimerDisplay();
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
function handleTimerCompletion() {
  stopCountdown();

  switch (timerState.phase) {
    case "working":
      timerState.completedWorkSessionCount += 1;

      const shouldTakeLongBreak =
        timerState.completedWorkSessionCount % timerSettings.longBreakInterval === 0;

      if (shouldTakeLongBreak) {
        startLongBreakSession();
      } else {
        startShortBreakSession();
      }

      break;

    case "onShortBreak":
      startWorkSession();
      break;

    case "onLongBreak":
      startWorkSession();
      break;
  }

  updateTimerView();
}

function playAudio(audio) {
  const sound = audio.cloneNode();
  sound.play().catch((error) => {
    console.error("音声の再生に失敗しました:", error);
  });
}

/**
 * トランジション音を繰り返し再生する関数
 */
function playTransitionSound() {
  for (let i = 0; i < TRANSITION_SOUND_REPEAT_COUNT; i++) {
    setTimeout(() => {
      playAudio(timerInteractionSound);
    }, i * TRANSITION_SOUND_DELAY_MS);
  }
}

/**
 * 秒数を「MM:SS」形式のテキストに変換する関数
 */
function formatSecondsToTimeText(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  const formattedText = `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  return formattedText;
}

function handleDebugKeydown(event) {
  if (!isDebugMode) {
    return;
  }

  if (event.key === "ArrowUp") {
    timerState.remainingSeconds += DEBUG_TIME_STEP_SECONDS_SHORT;
  }

  if (event.key === "ArrowRight") {
    timerState.remainingSeconds += DEBUG_TIME_STEP_SECONDS_LONG;
  }

  if (event.key === "ArrowDown") {
    timerState.remainingSeconds = Math.max(
      1,
      timerState.remainingSeconds - DEBUG_TIME_STEP_SECONDS_SHORT,
    );
  }

  if (event.key === "ArrowLeft") {
    timerState.remainingSeconds = Math.max(
      1,
      timerState.remainingSeconds - DEBUG_TIME_STEP_SECONDS_LONG,
    );
  }

  updateTimerDisplay();
}

/**
 * メニューのトグルボタンがクリックされたときの処理
 */
function handleMenuToggleButtonClick() {
  menuToggleButton.classList.toggle("active");
  sideMenuPanel.classList.toggle("is-open");
}

/**
 * プライマリーアクションボタンがクリックされたときの処理
 */
function handlePrimaryActionButtonClick() {
  const currentPhase = timerState.phase;

  switch (currentPhase) {
    case "idle":
      startWorkSession();
      break;

    case "working":
      timerState.phase = "paused";
      stopCountdown();
      break;

    case "paused":
      timerState.phase = "working";
      startCountdown();
      break;

    case "onShortBreak":
      startWorkSession();
      break;

    case "onLongBreak":
      startWorkSession();
      break;
  }

  updateTimerView();
  playAudio(timerInteractionSound);
}

/**
 * 作業時間を延長するボタンがクリックされたときの処理
 */
function handleExtendWorkSessionButtonClick() {
  if (timerState.phase !== "working" || timerState.hasUsedWorkSessionExtension) {
    return;
  }

  timerState.remainingSeconds += timerSettings.workSessionExtensionSeconds;
  timerState.hasUsedWorkSessionExtension = true;

  updateTimerView();
  playAudio(timerInteractionSound);
}

/**
 * YouTube動画のURL送信ボタンがクリックされたときの処理
 */
function handleLoadYoutubeVideoButtonClick() {
  const url = youtubeUrlInput.value;
  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    return;
  }

  loadYoutubeFromUrl(trimmedUrl);
}

document.addEventListener("keydown", handleDebugKeydown);
menuToggleButton.addEventListener("click", handleMenuToggleButtonClick);
primaryTimerActionButton.addEventListener("click", handlePrimaryActionButtonClick);
extendWorkSessionButton.addEventListener("click", handleExtendWorkSessionButtonClick);
youtubeUrlSubmitButton.addEventListener("click", handleLoadYoutubeVideoButtonClick);

updateTimerView();
