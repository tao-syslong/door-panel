(() => {
  'use strict';

  const STORAGE_KEY = 'doorPanel.v1';
  const WEATHER_TTL_MS = 15 * 60 * 1000;
  const WEATHER_TIP_MAX_AGE_MS = 6 * 60 * 60 * 1000;
  const WEATHER_NOWCAST_MAX_AGE_MS = 60 * 60 * 1000;
  const AIR_QUALITY_TTL_MS = 30 * 60 * 1000;
  const CAMERA_PLAY_TIMEOUT_MS = 6000;
  const CAMERA_ANALYSIS_INTERVAL_MS = 250;
  const MOTION_IGNORE_AFTER_SLEEP_MS = 4000;
  const MOTION_IGNORE_AFTER_WAKE_MS = 1200;
  const PRESENCE_CLEAR_MS = 2500;
  const AUTO_SPEAK_DELAY_MS = 1200;
  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const DEFAULT_CHECKLIST = ['手机', '钥匙', '钱包', '工牌', '关窗', '关灯/燃气'];
  const SENSITIVITY = Object.freeze({ high: 0.018, normal: 0.035, low: 0.07 });

  const WMO = {
    0: { label: '晴', icon: '☀️' },
    1: { label: '晴间多云', icon: '🌤️' },
    2: { label: '局部多云', icon: '⛅' },
    3: { label: '阴', icon: '☁️' },
    45: { label: '雾', icon: '🌫️' },
    48: { label: '雾凇', icon: '🌫️' },
    51: { label: '小毛毛雨', icon: '🌦️', rain: true },
    53: { label: '毛毛雨', icon: '🌦️', rain: true },
    55: { label: '大毛毛雨', icon: '🌧️', rain: true },
    56: { label: '冻毛毛雨', icon: '🌧️', rain: true },
    57: { label: '强冻毛毛雨', icon: '🌧️', rain: true },
    61: { label: '小雨', icon: '🌦️', rain: true },
    63: { label: '中雨', icon: '🌧️', rain: true },
    65: { label: '大雨', icon: '🌧️', rain: true },
    66: { label: '冻雨', icon: '🌧️', rain: true },
    67: { label: '强冻雨', icon: '🌧️', rain: true },
    71: { label: '小雪', icon: '🌨️', snow: true },
    73: { label: '中雪', icon: '🌨️', snow: true },
    75: { label: '大雪', icon: '❄️', snow: true },
    77: { label: '米雪', icon: '🌨️', snow: true },
    80: { label: '阵雨', icon: '🌦️', rain: true },
    81: { label: '中阵雨', icon: '🌧️', rain: true },
    82: { label: '强阵雨', icon: '🌧️', rain: true },
    85: { label: '小阵雪', icon: '🌨️', snow: true },
    86: { label: '大阵雪', icon: '❄️', snow: true },
    95: { label: '雷暴', icon: '⛈️', rain: true },
    96: { label: '雷暴伴冰雹', icon: '⛈️', rain: true },
    99: { label: '强雷暴伴冰雹', icon: '⛈️', rain: true }
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    app: $('app'),
    dateText: $('dateText'),
    clockText: $('clockText'),
    clockDate: $('clockDate'),
    settingsBtn: $('settingsBtn'),
    weatherCard: $('weatherCard'),
    weatherIcon: $('weatherIcon'),
    weatherTemp: $('weatherTemp'),
    weatherDesc: $('weatherDesc'),
    weatherPlace: $('weatherPlace'),
    weatherMeta: $('weatherMeta'),
    weatherExtra: $('weatherExtra'),
    weatherSetupBtn: $('weatherSetupBtn'),
    checklist: $('checklist'),
    noteText: $('noteText'),
    checkSummary: $('checkSummary'),
    autoReminder: $('autoReminder'),
    autoReminderTitle: $('autoReminderTitle'),
    autoReminderSub: $('autoReminderSub'),
    hintText: $('hintText'),
    sleepOverlay: $('sleepOverlay'),
    screen: $('screen'),
    onboarding: $('onboarding'),
    onboardingTitle: $('onboardingTitle'),
    onboardingLead: $('onboardingLead'),
    onboardingList: $('onboardingList'),
    onboardingTiny: $('onboardingTiny'),
    startBtn: $('startBtn'),
    settingsSheet: $('settingsSheet'),
    settingsBackdrop: $('settingsBackdrop'),
    closeSettingsBtn: $('closeSettingsBtn'),
    settingsBody: $('settingsBody'),
    cityInput: $('cityInput'),
    citySearchBtn: $('citySearchBtn'),
    cityResults: $('cityResults'),
    useGeoBtn: $('useGeoBtn'),
    locationText: $('locationText'),
    cameraEnabledInput: $('cameraEnabledInput'),
    sensitivitySelect: $('sensitivitySelect'),
    sleepEnabledInput: $('sleepEnabledInput'),
    sleepAfterInput: $('sleepAfterInput'),
    autoResetInput: $('autoResetInput'),
    burnInProtectionInput: $('burnInProtectionInput'),
    checklistInput: $('checklistInput'),
    noteInput: $('noteInput'),
    autoSpeakInput: $('autoSpeakInput'),
    autoSpeakWindowEnabledInput: $('autoSpeakWindowEnabledInput'),
    window1EnabledInput: $('window1EnabledInput'),
    window1StartInput: $('window1StartInput'),
    window1EndInput: $('window1EndInput'),
    window2EnabledInput: $('window2EnabledInput'),
    window2StartInput: $('window2StartInput'),
    window2EndInput: $('window2EndInput'),
    weekdaysOnlyInput: $('weekdaysOnlyInput'),
    cooldownInput: $('cooldownInput'),
    voiceSelect: $('voiceSelect'),
    voiceRateSelect: $('voiceRateSelect'),
    voiceVolumeInput: $('voiceVolumeInput'),
    testVoiceBtn: $('testVoiceBtn'),
    cameraStatusText: $('cameraStatusText'),
    cameraHealthText: $('cameraHealthText'),
    cameraPreviewCanvas: $('cameraPreviewCanvas'),
    cameraPreviewEmpty: $('cameraPreviewEmpty'),
    cameraDetection: $('cameraDetection'),
    simulatePersonBtn: $('simulatePersonBtn'),
    restartCameraBtn: $('restartCameraBtn'),
    resetChecksBtn: $('resetChecksBtn'),
    sleepNowBtn: $('sleepNowBtn'),
    resetSettingsBtn: $('resetSettingsBtn'),
    toast: $('toast'),
    camera: $('camera'),
    motionCanvas: $('motionCanvas')
  };

  // ---------------------------------------------------------------------------
  // Settings
  // ---------------------------------------------------------------------------

  function defaultSettings() {
    return {
      version: 3,
      onboarded: false,
      geoPrompted: false,
      location: null,
      weatherCache: null,
      airQualityCache: null,
      checklist: DEFAULT_CHECKLIST.slice(),
      checked: [],
      note: '',
      lastResetDate: '',
      cameraEnabled: true,
      sensitivity: 'normal',
      sleepEnabled: true,
      sleepAfterSec: 45,
      autoResetDaily: true,
      burnInProtection: true,
      autoSpeakEnabled: true,
      autoSpeakWindowEnabled: true,
      weekdaysOnly: false,
      windows: [
        { enabled: true, start: '07:00', end: '09:00' },
        { enabled: true, start: '17:30', end: '19:30' }
      ],
      autoSpeakCooldownMin: 3,
      voiceURI: '',
      voiceRate: 0.95,
      voiceVolume: 0.9
    };
  }

  function clampNumber(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function parseTimeToMinutes(value) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || '').trim());
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return hours * 60 + minutes;
  }

  function normalizeClockText(value, fallback) {
    const minutes = parseTimeToMinutes(value);
    if (minutes == null) return fallback;
    const hours = Math.floor(minutes / 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  }

  function normalizeSettings(input) {
    const defaults = defaultSettings();
    const rawVersion = input && typeof input === 'object' && Number.isFinite(Number(input.version))
      ? Number(input.version)
      : 0;
    const s = Object.assign({}, defaults, (input && typeof input === 'object') ? input : {});

    s.onboarded = !!s.onboarded;
    s.geoPrompted = !!s.geoPrompted;
    s.cameraEnabled = s.cameraEnabled !== false;
    s.sleepEnabled = s.sleepEnabled !== false;
    s.autoResetDaily = s.autoResetDaily !== false;
    s.burnInProtection = s.burnInProtection !== false;
    s.autoSpeakEnabled = !!s.autoSpeakEnabled;

    // v1 had an opt-in, time-window based auto announcement. v2 turned the
    // automatic reminder on for every detected approach. v3 brings optional
    // time windows back; preserve windows from older data when they exist.
    if (rawVersion < 2) {
      s.autoSpeakEnabled = true;
      s.autoSpeakCooldownMin = 3;
    }
    s.version = 3;
    s.autoSpeakWindowEnabled = s.autoSpeakWindowEnabled !== false;
    s.weekdaysOnly = !!s.weekdaysOnly;

    const defaultWindows = defaults.windows;
    const rawWindows = Array.isArray(s.windows) ? s.windows : [];
    s.windows = defaultWindows.map((fallback, index) => {
      const raw = rawWindows[index] && typeof rawWindows[index] === 'object'
        ? rawWindows[index]
        : {};
      return {
        enabled: raw.enabled !== false,
        start: normalizeClockText(raw.start, fallback.start),
        end: normalizeClockText(raw.end, fallback.end)
      };
    });

    if (!Array.isArray(s.checklist)) s.checklist = DEFAULT_CHECKLIST.slice();
    s.checklist = s.checklist
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    s.checklist = Array.from(new Set(s.checklist));

    if (!Array.isArray(s.checked)) s.checked = [];
    s.checked = Array.from(new Set(s.checked.filter((item) => typeof item === 'string')));
    s.checked = s.checked.filter((item) => s.checklist.includes(item));

    s.note = typeof s.note === 'string' ? s.note.slice(0, 400) : '';
    s.lastResetDate = typeof s.lastResetDate === 'string' ? s.lastResetDate : '';

    s.sensitivity = ['high', 'normal', 'low'].includes(s.sensitivity) ? s.sensitivity : 'normal';
    s.sleepAfterSec = clampNumber(s.sleepAfterSec, 15, 900, 45);
    s.autoSpeakCooldownMin = clampNumber(s.autoSpeakCooldownMin, 1, 240, 3);
    s.voiceURI = typeof s.voiceURI === 'string' ? s.voiceURI : '';
    s.voiceRate = clampNumber(s.voiceRate, 0.5, 2, 0.95);
    s.voiceVolume = clampNumber(s.voiceVolume, 0.1, 1, 0.9);

    if (
      !s.location ||
      typeof s.location !== 'object' ||
      !Number.isFinite(Number(s.location.lat)) ||
      !Number.isFinite(Number(s.location.lon))
    ) {
      s.location = null;
    } else {
      s.location = {
        lat: Number(s.location.lat),
        lon: Number(s.location.lon),
        name: typeof s.location.name === 'string' && s.location.name.trim()
          ? s.location.name.trim()
          : '当前位置'
      };
    }

    if (
      !s.weatherCache ||
      typeof s.weatherCache !== 'object' ||
      !Number.isFinite(Number(s.weatherCache.fetchedAt)) ||
      !s.weatherCache.data ||
      typeof s.weatherCache.data !== 'object'
    ) {
      s.weatherCache = null;
    } else {
      s.weatherCache.fetchedAt = Number(s.weatherCache.fetchedAt);
    }

    if (
      !s.airQualityCache ||
      typeof s.airQualityCache !== 'object' ||
      !Number.isFinite(Number(s.airQualityCache.fetchedAt)) ||
      !s.airQualityCache.data ||
      typeof s.airQualityCache.data !== 'object'
    ) {
      s.airQualityCache = null;
    } else {
      s.airQualityCache.fetchedAt = Number(s.airQualityCache.fetchedAt);
    }

    return s;
  }

  function loadSettings() {
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (err) {
      raw = null;
    }
    return normalizeSettings(raw);
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      // Local storage can be unavailable in private mode; the panel still runs
      // for the current session.
    }
  }

  let settings = loadSettings();

  // ---------------------------------------------------------------------------
  // Runtime state
  // ---------------------------------------------------------------------------

  let started = false;
  let sleeping = false;
  let settingsOpen = false;
  let lastActivityAt = Date.now();
  let ignoreMotionUntil = 0;
  let presence = false;
  let presenceOffTimer = 0;
  let lastAutoSpeakAt = 0;
  let autoSpeakTimer = 0;
  let lastAutoReminderMinute = -1;

  let weatherState = 'idle'; // idle | loading | ready | error
  let weatherFetching = false;
  let weatherFetchKey = '';
  let weatherRequestSeq = 0;
  let weatherTimer = 0;
  let airQualityFetching = false;
  let airQualityFetchKey = '';
  let airQualityRequestSeq = 0;

  let cameraStream = null;
  let cameraActive = false;
  let cameraStarting = false;
  let cameraBlocked = false;
  let cameraStatus = 'idle';
  let cameraSession = 0;
  let cameraStartTimer = 0;
  let cameraPreviewContext = null;
  let cameraWatchdogTimer = 0;
  let lastCameraFrameAt = 0;
  let cameraRecoveryCount = 0;
  let cameraRecoveryWindowStart = 0;
  let lastCameraRecoveryAt = 0;
  let cameraHealthState = 'idle';
  let cameraLastError = '';
  let motionTimer = 0;
  let motionContext = null;
  let motionPrev = null;
  let burnInTimer = 0;
  let burnInIndex = 0;

  let voices = [];
  let speechUnlocked = false;
  let speaking = false;
  let speechStartedAt = 0;
  let speechToken = 0;
  let speechSafetyTimer = 0;

  let toastTimer = 0;
  let wakePointerTimer = 0;
  let resetConfirmTimer = 0;
  let geoLoading = false;

  // ---------------------------------------------------------------------------
  // Small utilities
  // ---------------------------------------------------------------------------

  function localDateKey(date = new Date()) {
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  }

  function isStandalonePwa() {
    return window.navigator.standalone === true ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(display-mode: standalone)').matches);
  }

  function isWithinAutoSpeakWindow(date = new Date()) {
    if (!settings.autoSpeakWindowEnabled) return true;
    if (settings.weekdaysOnly) {
      const weekday = date.getDay();
      if (weekday === 0 || weekday === 6) return false;
    }

    const minutes = date.getHours() * 60 + date.getMinutes();
    return settings.windows.some((window) => {
      if (!window || window.enabled === false) return false;
      const start = parseTimeToMinutes(window.start);
      const end = parseTimeToMinutes(window.end);
      if (start == null || end == null || start === end) return false;
      if (start < end) return minutes >= start && minutes < end;
      // A window such as 22:00–02:00 crosses midnight.
      return minutes >= start || minutes < end;
    });
  }

  function formatShortTime(timestamp) {
    const date = new Date(timestamp);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function weatherInfo(code, isDay = true) {
    const base = WMO[Number(code)] || { label: '未知', icon: '☁️' };
    let icon = base.icon;
    if (!isDay) {
      if (Number(code) === 0) icon = '🌙';
      else if (Number(code) === 1 || Number(code) === 2) icon = '☁️';
    }
    return Object.assign({ rain: false, snow: false }, base, { icon });
  }

  async function fetchJson(url, timeoutMs = 12000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  function showToast(message, duration = 3800) {
    if (!els.toast) return;
    clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('show');
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
      toastTimer = 0;
    }, duration);
  }

  // ---------------------------------------------------------------------------
  // Clock, checklist, note
  // ---------------------------------------------------------------------------

  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    els.clockText.textContent = `${hours}:${minutes}`;
    const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`;
    els.dateText.textContent = dateLabel;
    if (els.clockDate) els.clockDate.textContent = dateLabel;
  }

  function maybeResetDaily() {
    const today = localDateKey();
    if (settings.lastResetDate === today) return;
    if (settings.autoResetDaily && settings.checked.length) {
      settings.checked = [];
      if (started) renderChecklist();
    }
    settings.lastResetDate = today;
    saveSettings();
  }

  function renderNote() {
    const note = settings.note.trim();
    els.noteText.hidden = !note;
    els.noteText.textContent = note;
  }

  function renderChecklist() {
    els.checklist.replaceChildren();

    if (!settings.checklist.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = '在设置里添加你的出门清单。';
      els.checklist.append(empty);
    } else {
      settings.checklist.forEach((item) => {
        const checked = settings.checked.includes(item);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `check-item${checked ? ' checked' : ''}`;
        button.setAttribute('aria-pressed', checked ? 'true' : 'false');

        const box = document.createElement('span');
        box.className = 'check-box';
        box.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.className = 'check-label';
        label.textContent = item;

        button.append(box, label);
        button.addEventListener('click', () => {
          const index = settings.checked.indexOf(item);
          if (index >= 0) settings.checked.splice(index, 1);
          else settings.checked.push(item);
          saveSettings();
          renderChecklist();
          lastActivityAt = Date.now();
        });
        els.checklist.append(button);
      });
    }

    const done = settings.checklist.filter((item) => settings.checked.includes(item)).length;
    els.checkSummary.textContent = settings.checklist.length
      ? `${done}/${settings.checklist.length}`
      : '';
  }

  // ---------------------------------------------------------------------------
  // Weather
  // ---------------------------------------------------------------------------

  function apiTimeToTimestamp(localIso, utcOffsetSeconds) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(localIso || ''));
    if (!match) return null;
    const utc = Date.UTC(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      Number(match[4]),
      Number(match[5])
    );
    const offset = Number.isFinite(Number(utcOffsetSeconds)) ? Number(utcOffsetSeconds) : 0;
    return utc - offset * 1000;
  }

  function compressWeather(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const current = raw.current || {};
    const daily = raw.daily || {};
    const toNumber = (value) => (
      typeof value === 'number' && Number.isFinite(value) ? value : null
    );
    const firstNumber = (value) => (
      Array.isArray(value) && value.length ? toNumber(value[0]) : null
    );
    const firstString = (value) => (
      Array.isArray(value) && value.length && typeof value[0] === 'string'
        ? value[0]
        : null
    );

    const utcOffsetSeconds = Number(raw.utc_offset_seconds);
    const minutelyRaw = raw.minutely_15 || {};
    const minutelyTimes = Array.isArray(minutelyRaw.time) ? minutelyRaw.time : [];
    const minutelyPrecip = Array.isArray(minutelyRaw.precipitation)
      ? minutelyRaw.precipitation
      : [];
    const now = Date.now();
    const minutely15 = [];
    for (let i = 0; i < minutelyTimes.length; i += 1) {
      const time = apiTimeToTimestamp(minutelyTimes[i], utcOffsetSeconds);
      const precipitation = toNumber(minutelyPrecip[i]);
      if (time == null || precipitation == null) continue;
      if (time < now - 15 * 60 * 1000) continue;
      if (time > now + 6 * 60 * 60 * 1000) break;
      minutely15.push({ t: time, p: precipitation });
    }

    return {
      current: {
        temperature: toNumber(current.temperature_2m),
        apparent: toNumber(current.apparent_temperature),
        code: toNumber(current.weather_code),
        isDay: current.is_day === 1
      },
      daily: {
        code: firstNumber(daily.weather_code),
        max: firstNumber(daily.temperature_2m_max),
        min: firstNumber(daily.temperature_2m_min),
        precipitationProbability: firstNumber(daily.precipitation_probability_max),
        sunrise: firstString(daily.sunrise),
        sunset: firstString(daily.sunset),
        uvIndexMax: firstNumber(daily.uv_index_max)
      },
      minutely15
    };
  }

  function compressAirQuality(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const current = raw.current || {};
    const toNumber = (value) => (
      typeof value === 'number' && Number.isFinite(value) ? value : null
    );
    const usAqi = toNumber(current.us_aqi);
    const pm25 = toNumber(current.pm2_5);
    const uvIndex = toNumber(current.uv_index);
    if (usAqi == null && pm25 == null && uvIndex == null) return null;
    return { usAqi, pm25, uvIndex };
  }

  function formatIsoClock(value) {
    const match = /T(\d{2}:\d{2})/.exec(String(value || ''));
    return match ? match[1] : '';
  }

  function getSunTimes({ freshOnly = false } = {}) {
    const cache = settings.weatherCache;
    if (!cache || !cache.data) return null;
    if (freshOnly && Date.now() - cache.fetchedAt > WEATHER_TIP_MAX_AGE_MS) return null;
    const daily = cache.data.daily || {};
    const sunrise = formatIsoClock(daily.sunrise);
    const sunset = formatIsoClock(daily.sunset);
    if (!sunrise && !sunset) return null;
    return { sunrise, sunset };
  }

  function getAirQuality({ freshOnly = false } = {}) {
    const cache = settings.airQualityCache;
    if (!cache || !cache.data) return null;
    if (freshOnly && Date.now() - cache.fetchedAt > WEATHER_TIP_MAX_AGE_MS) return null;
    const data = cache.data;
    const usAqi = typeof data.usAqi === 'number' && Number.isFinite(data.usAqi)
      ? data.usAqi
      : null;
    const pm25 = typeof data.pm25 === 'number' && Number.isFinite(data.pm25)
      ? data.pm25
      : null;
    const uvIndex = typeof data.uvIndex === 'number' && Number.isFinite(data.uvIndex)
      ? data.uvIndex
      : null;
    let label = '';
    if (usAqi != null) {
      if (usAqi <= 50) label = '优';
      else if (usAqi <= 100) label = '良';
      else if (usAqi <= 150) label = '轻度污染';
      else if (usAqi <= 200) label = '中度污染';
      else if (usAqi <= 300) label = '重度污染';
      else label = '严重污染';
    }
    return { usAqi, pm25, label, uvIndex };
  }

  function getUvInfo({ freshOnly = false } = {}) {
    const cache = settings.weatherCache;
    if (!cache || !cache.data) return null;
    if (freshOnly && Date.now() - cache.fetchedAt > WEATHER_TIP_MAX_AGE_MS) return null;
    const daily = cache.data.daily || {};
    if (typeof daily.uvIndexMax !== 'number' || !Number.isFinite(daily.uvIndexMax)) return null;
    const value = Math.round(daily.uvIndexMax * 10) / 10;
    let label = '低';
    if (daily.uvIndexMax >= 11) label = '极高';
    else if (daily.uvIndexMax >= 8) label = '很高';
    else if (daily.uvIndexMax >= 6) label = '高';
    else if (daily.uvIndexMax >= 3) label = '中';
    return { value, label };
  }

  function getRainNowcast() {
    const cache = settings.weatherCache;
    if (!cache || !cache.data) return null;
    if (Date.now() - cache.fetchedAt > WEATHER_NOWCAST_MAX_AGE_MS) return null;
    const current = cache.data.current || {};
    const info = weatherInfo(current.code, current.isDay);
    if (info.snow) {
      return { nowSnowing: true, nowRaining: false, rainSoon: false, short: '正在下雪', voice: '现在正在下雪。' };
    }
    if (info.rain) {
      return { nowSnowing: false, nowRaining: true, rainSoon: false, short: '正在下雨', voice: '现在正在下雨。' };
    }

    const entries = Array.isArray(cache.data.minutely15) ? cache.data.minutely15 : [];
    if (!entries.length) return null;
    const now = Date.now();
    const horizon = now + 60 * 60 * 1000;
    const future = entries.filter((entry) => entry && entry.t >= now && entry.t <= horizon);
    if (!future.length) return null;
    const rainEntry = future.find((entry) => entry.p >= 0.05);
    if (!rainEntry) {
      return { nowSnowing: false, nowRaining: false, rainSoon: false, short: '1小时内无雨', voice: '未来一小时没有雨。' };
    }
    const minutes = Math.max(5, Math.ceil((rainEntry.t - now) / 60000 / 5) * 5);
    return {
      nowSnowing: false,
      nowRaining: false,
      rainSoon: true,
      short: `约${minutes}分钟后有雨`,
      voice: `大约 ${minutes} 分钟后可能开始下雨。`
    };
  }

  function renderWeather() {
    const location = settings.location;
    const cache = settings.weatherCache;

    if (!location) {
      els.weatherIcon.textContent = '📍';
      els.weatherTemp.textContent = '';
      els.weatherDesc.textContent = '设置城市以显示天气';
      els.weatherPlace.textContent = '';
      els.weatherMeta.replaceChildren();
      els.weatherExtra.hidden = true;
      els.weatherExtra.replaceChildren();
      els.weatherSetupBtn.hidden = false;
      return;
    }

    els.weatherSetupBtn.hidden = true;
    els.weatherPlace.textContent = location.name;

    if (!cache || !cache.data) {
      els.weatherIcon.textContent = weatherState === 'error' ? '⚠️' : '⏳';
      els.weatherTemp.textContent = '';
      els.weatherDesc.textContent = weatherState === 'error' ? '天气暂不可用' : '正在获取天气…';
      els.weatherMeta.replaceChildren();
      els.weatherExtra.hidden = true;
      els.weatherExtra.replaceChildren();
      if (weatherState === 'error') {
        const hint = document.createElement('span');
        hint.className = 'weather-meta-item';
        hint.textContent = '检查网络后会自动重试';
        els.weatherMeta.append(hint);
      }
      return;
    }

    const current = cache.data.current || {};
    const daily = cache.data.daily || {};
    const info = weatherInfo(current.code, current.isDay);

    els.weatherIcon.textContent = info.icon;
    els.weatherTemp.textContent = current.temperature != null
      ? `${Math.round(current.temperature)}°`
      : '--°';

    let description = info.label;
    if (current.apparent != null) description += ` · 体感 ${Math.round(current.apparent)}°`;
    els.weatherDesc.textContent = description;
    let placeText = location.name;
    if (weatherState === 'error') placeText += ' · 离线';
    const sunTimes = getSunTimes();
    if (sunTimes && (sunTimes.sunrise || sunTimes.sunset)) {
      if (sunTimes.sunrise) placeText += ` · 日出 ${sunTimes.sunrise}`;
      if (sunTimes.sunset) placeText += ` · 日落 ${sunTimes.sunset}`;
    } else if (cache.fetchedAt) {
      placeText += ` · 更新 ${formatShortTime(cache.fetchedAt)}`;
    }
    els.weatherPlace.textContent = placeText;

    const metaItems = [];
    if (daily.min != null && daily.max != null) {
      metaItems.push(`最低 ${Math.round(daily.min)}° / 最高 ${Math.round(daily.max)}°`);
    } else if (daily.max != null) {
      metaItems.push(`最高 ${Math.round(daily.max)}°`);
    } else if (daily.min != null) {
      metaItems.push(`最低 ${Math.round(daily.min)}°`);
    }
    if (daily.precipitationProbability != null) {
      metaItems.push(`降水 ${Math.round(daily.precipitationProbability)}%`);
    }

    const metaNodes = metaItems.map((text) => {
      const span = document.createElement('span');
      span.className = 'weather-meta-item';
      span.textContent = text;
      return span;
    });

    const advice = getWeatherAdvice();
    if (advice && advice.display) {
      const span = document.createElement('span');
      span.className = 'weather-meta-item weather-advice-item';
      span.textContent = advice.display;
      metaNodes.push(span);
    }

    els.weatherMeta.replaceChildren(...metaNodes);

    const extraNodes = [];
    const nowcast = getRainNowcast();
    if (nowcast) {
      const span = document.createElement('span');
      span.className = `weather-extra-item${nowcast.rainSoon || nowcast.nowRaining || nowcast.nowSnowing ? ' weather-extra-rain' : ''}`;
      span.textContent = nowcast.short;
      extraNodes.push(span);
    }
    const air = getAirQuality({ freshOnly: true });
    if (air) {
      const airText = air.usAqi != null
        ? `空气 ${Math.round(air.usAqi)} ${air.label}`
        : (air.pm25 != null ? `PM2.5 ${Math.round(air.pm25)}` : '');
      if (airText) {
        const span = document.createElement('span');
        span.className = 'weather-extra-item';
        span.textContent = airText;
        extraNodes.push(span);
      }
    }
    const uv = getUvInfo();
    if (uv) {
      const span = document.createElement('span');
      span.className = 'weather-extra-item';
      span.textContent = `UV ${uv.value} ${uv.label}`;
      extraNodes.push(span);
    }
    if (extraNodes.length) {
      els.weatherExtra.replaceChildren(...extraNodes);
      els.weatherExtra.hidden = false;
    } else {
      els.weatherExtra.replaceChildren();
      els.weatherExtra.hidden = true;
    }
  }

  function getWeatherAdvice({ freshOnly = false } = {}) {
    const cache = settings.weatherCache;
    if (!cache || !cache.data) return null;
    if (freshOnly && Date.now() - cache.fetchedAt > WEATHER_TIP_MAX_AGE_MS) return null;

    const current = cache.data.current || {};
    const daily = cache.data.daily || {};
    const info = weatherInfo(current.code, current.isDay);
    const dailyInfo = weatherInfo(daily.code, true);
    const toNumber = (value) => (
      typeof value === 'number' && Number.isFinite(value) ? value : null
    );
    const currentTemp = toNumber(current.temperature);
    const currentApparent = toNumber(current.apparent);
    const dailyMax = toNumber(daily.max);
    const dailyMin = toNumber(daily.min);
    const precipitation = toNumber(daily.precipitationProbability);

    let feel = currentApparent != null ? currentApparent : currentTemp;
    let feelSource = '';
    if (feel != null) {
      feelSource = currentApparent != null
        ? `现在体感 ${Math.round(feel)} 度`
        : `现在约 ${Math.round(feel)} 度`;
    } else if (dailyMin != null && dailyMax != null) {
      feel = (dailyMin + dailyMax) / 2;
      feelSource = `今天约 ${Math.round(feel)} 度`;
    }

    let clothingShort = '';
    let clothingSentence = '';
    if (feel != null) {
      if (feel < 0) {
        clothingShort = '羽绒服';
        clothingSentence = '注意保暖，穿羽绒服或厚外套';
      } else if (feel < 8) {
        clothingShort = '厚外套';
        clothingSentence = '穿厚外套或毛衣';
      } else if (feel < 15) {
        clothingShort = '外套';
        clothingSentence = '穿外套，里面搭配长袖';
      } else if (feel < 22) {
        clothingShort = '薄外套';
        clothingSentence = '穿薄外套或长袖';
      } else if (feel < 28) {
        clothingShort = '短袖';
        clothingSentence = '穿短袖或薄衫';
      } else {
        clothingShort = '短袖+防晒';
        clothingSentence = '穿短袖，注意防晒补水';
      }
    }

    let extraShort = '';
    let extraVoice = '';
    if (dailyMin != null && dailyMax != null && dailyMax - dailyMin >= 10) {
      extraShort = '温差大';
      extraVoice = '早晚温差大，注意增减衣物。';
    }

    const nowcast = getRainNowcast();
    const rainNeed = info.rain || dailyInfo.rain || (precipitation != null && precipitation >= 40) ||
      (nowcast && (nowcast.nowRaining || nowcast.rainSoon));
    const heavyRainCodes = [65, 67, 82, 95, 96, 99];
    const heavyRain = (precipitation != null && precipitation >= 70) ||
      heavyRainCodes.includes(Number(current.code)) ||
      heavyRainCodes.includes(Number(daily.code));
    const snow = info.snow || dailyInfo.snow;

    let rainGearShort = '';
    let rainGearVoice = '';
    if (snow) {
      rainGearShort = '带伞+防滑鞋';
      rainGearVoice = '今天有雪，带伞并穿防滑鞋，注意防滑。';
    } else if (rainNeed) {
      rainGearShort = heavyRain ? '带伞+防水鞋' : '带伞';
      if (precipitation != null && precipitation >= 40) {
        rainGearVoice = `降水概率 ${Math.round(precipitation)}%，${heavyRain ? '记得带伞，最好穿防水鞋' : '记得带伞'}。`;
      } else {
        rainGearVoice = heavyRain
          ? '可能有雨，记得带伞，最好穿防水鞋。'
          : '可能有雨，记得带伞。';
      }
    } else {
      rainGearShort = '不用带伞';
      rainGearVoice = precipitation != null
        ? `降水概率 ${Math.round(precipitation)}%，不用带伞。`
        : '目前看不用带伞。';
    }

    const displayParts = [];
    if (clothingShort) {
      displayParts.push(`穿衣：${clothingShort}${extraShort ? `（${extraShort}）` : ''}`);
    }
    if (rainGearShort) displayParts.push(`雨具：${rainGearShort}`);
    if (!displayParts.length) return null;

    const clothingVoice = feelSource && clothingSentence
      ? `${feelSource}，${clothingSentence}。`
      : '';

    return {
      min: dailyMin,
      max: dailyMax,
      precipitation,
      clothingVoice,
      extraVoice,
      rainGearVoice,
      display: displayParts.join(' · ')
    };
  }

  async function fetchWeather(force = false) {
    if (!settings.location) {
      weatherState = 'idle';
      renderWeather();
      return;
    }

    const cache = settings.weatherCache;
    if (!force && cache && Date.now() - cache.fetchedAt < WEATHER_TTL_MS) {
      weatherState = 'ready';
      renderWeather();
      fetchAirQuality();
      return;
    }

    const key = `${settings.location.lat},${settings.location.lon}`;
    if (weatherFetching && weatherFetchKey === key) return;

    weatherFetching = true;
    weatherFetchKey = key;
    const requestSeq = ++weatherRequestSeq;
    weatherState = 'loading';
    renderWeather();

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(settings.location.lat));
    url.searchParams.set('longitude', String(settings.location.lon));
    url.searchParams.set(
      'current',
      'temperature_2m,apparent_temperature,is_day,weather_code'
    );
    url.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max'
    );
    url.searchParams.set('minutely_15', 'precipitation');
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('forecast_days', '2');

    try {
      const raw = await fetchJson(url.toString(), 15000);
      if (requestSeq !== weatherRequestSeq) return;
      const compressed = compressWeather(raw);
      if (!compressed) throw new Error('Invalid weather response');
      settings.weatherCache = { fetchedAt: Date.now(), data: compressed };
      weatherState = 'ready';
      saveSettings();
      renderWeather();
      fetchAirQuality();
    } catch (err) {
      if (requestSeq !== weatherRequestSeq) return;
      weatherState = 'error';
      renderWeather();
      if (force) showToast('天气获取失败，请检查网络或稍后重试', 3800);
    } finally {
      if (requestSeq === weatherRequestSeq) {
        weatherFetching = false;
        weatherFetchKey = '';
      }
    }
  }

  async function fetchAirQuality(force = false) {
    if (!settings.location) return;
    const cache = settings.airQualityCache;
    if (!force && cache && Date.now() - cache.fetchedAt < AIR_QUALITY_TTL_MS) return;

    const key = `${settings.location.lat},${settings.location.lon}`;
    if (airQualityFetching && airQualityFetchKey === key) return;

    airQualityFetching = true;
    airQualityFetchKey = key;
    const requestSeq = ++airQualityRequestSeq;

    const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
    url.searchParams.set('latitude', String(settings.location.lat));
    url.searchParams.set('longitude', String(settings.location.lon));
    url.searchParams.set('current', 'us_aqi,pm2_5,uv_index');
    url.searchParams.set('timezone', 'auto');

    try {
      const raw = await fetchJson(url.toString(), 10000);
      if (requestSeq !== airQualityRequestSeq) return;
      const compressed = compressAirQuality(raw);
      if (!compressed) throw new Error('Invalid air quality response');
      settings.airQualityCache = { fetchedAt: Date.now(), data: compressed };
      saveSettings();
      renderWeather();
    } catch (err) {
      // Air quality is supplementary; keep the previous cache.
    } finally {
      if (requestSeq === airQualityRequestSeq) {
        airQualityFetching = false;
        airQualityFetchKey = '';
      }
    }
  }

  function setLocation(lat, lon, name) {
    const latitude = Number(lat);
    const longitude = Number(lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    settings.location = {
      lat: latitude,
      lon: longitude,
      name: name || '当前位置'
    };
    settings.weatherCache = null;
    settings.airQualityCache = null;
    weatherRequestSeq++;
    airQualityRequestSeq++;
    weatherFetching = false;
    weatherFetchKey = '';
    airQualityFetching = false;
    airQualityFetchKey = '';
    weatherState = 'idle';
    saveSettings();
    renderWeather();
    updateLocationText();
    fetchWeather(true);
  }

  function updateLocationText() {
    if (!els.locationText) return;
    els.locationText.textContent = settings.location
      ? `当前天气位置：${settings.location.name}`
      : '尚未设置天气位置';
  }

  // ---------------------------------------------------------------------------
  // Speech
  // ---------------------------------------------------------------------------

  function refreshVoices() {
    if (!els.voiceSelect) return;
    if (!('speechSynthesis' in window)) {
      els.voiceSelect.replaceChildren(new Option('此浏览器不支持语音', ''));
      return;
    }

    const all = window.speechSynthesis.getVoices() || [];
    voices = all.filter((voice) => /^zh(?:[-_]|$)/i.test(voice.lang || ''));
    voices.sort((a, b) => {
      const aCN = /^zh[-_]CN/i.test(a.lang || '') ? 0 : 1;
      const bCN = /^zh[-_]CN/i.test(b.lang || '') ? 0 : 1;
      const aLocal = a.localService ? 0 : 1;
      const bLocal = b.localService ? 0 : 1;
      return aCN - bCN || aLocal - bLocal || String(a.name).localeCompare(String(b.name));
    });

    els.voiceSelect.replaceChildren(new Option('自动（中文）', ''));
    voices.forEach((voice) => {
      els.voiceSelect.append(new Option(`${voice.name} · ${voice.lang}`, voice.voiceURI));
    });

    if (settings.voiceURI && voices.some((voice) => voice.voiceURI === settings.voiceURI)) {
      els.voiceSelect.value = settings.voiceURI;
    } else {
      els.voiceSelect.value = '';
    }
  }

  function pickVoice() {
    if (!settings.voiceURI) return null;
    return voices.find((voice) => voice.voiceURI === settings.voiceURI) || null;
  }

  function unlockSpeech() {
    if (speechUnlocked) return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;

    try {
      const utterance = new SpeechSynthesisUtterance('嗯');
      utterance.lang = 'zh-CN';
      utterance.volume = 0.01;
      utterance.rate = 1.4;
      window.speechSynthesis.speak(utterance);
      speechUnlocked = true;
      updateHint();
      updateAutoReminderUI();
    } catch (err) {
      // If the browser blocks the unlock attempt, the next user gesture can retry.
    }
  }

  function buildReminderText() {
    const remaining = settings.checklist.filter((item) => !settings.checked.includes(item));
    const parts = [];

    if (remaining.length) {
      parts.push(`出门请检查：${remaining.join('、')}。`);
    } else if (settings.checklist.length) {
      parts.push('出门清单已经全部确认。');
    }

    const advice = getWeatherAdvice({ freshOnly: true });
    if (advice) {
      if (advice.min != null && advice.max != null) {
        parts.push(`今天最低 ${Math.round(advice.min)} 度，最高 ${Math.round(advice.max)} 度。`);
      }
      if (advice.clothingVoice) parts.push(advice.clothingVoice);
      if (advice.extraVoice) parts.push(advice.extraVoice);
      if (advice.rainGearVoice) parts.push(advice.rainGearVoice);
    }

    const nowcast = getRainNowcast();
    if (nowcast && (nowcast.nowRaining || nowcast.rainSoon || nowcast.nowSnowing)) {
      parts.push(nowcast.voice);
    }
    const air = getAirQuality({ freshOnly: true });
    const uvInfo = getUvInfo({ freshOnly: true });
    let uvValue = air && air.uvIndex != null ? air.uvIndex : null;
    if (uvValue == null && uvInfo) {
      const cache = settings.weatherCache;
      const current = cache && cache.data ? cache.data.current || {} : {};
      if (current.isDay) uvValue = uvInfo.value;
    }
    if (uvValue != null) {
      if (uvValue >= 6) parts.push('紫外线强，注意防晒。');
      else if (uvValue >= 3) parts.push('紫外线中等，出门可以防晒。');
    }
    if (air && air.usAqi != null) {
      if (air.usAqi >= 151) parts.push('空气较差，建议戴口罩。');
      else if (air.usAqi >= 101) parts.push('空气有点差，建议戴口罩。');
    }
    const sunTimes = getSunTimes({ freshOnly: true });
    if (sunTimes && sunTimes.sunset) {
      parts.push(`今天日落 ${sunTimes.sunset}。`);
    }

    const note = settings.note.trim();
    if (note) parts.push(note);

    if (!parts.length) parts.push('出门请检查随身物品。');
    return parts.join('');
  }

  function endSpeaking() {
    speaking = false;
    speechStartedAt = 0;
    clearTimeout(speechSafetyTimer);
    speechSafetyTimer = 0;
    lastActivityAt = Date.now();
    updateAutoReminderUI();
  }

  function speakReminder() {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      showToast('当前浏览器不支持语音朗读');
      return;
    }

    clearTimeout(autoSpeakTimer);
    autoSpeakTimer = 0;

    const text = buildReminderText();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : 'zh-CN';
    utterance.rate = settings.voiceRate;
    utterance.volume = settings.voiceVolume;
    utterance.pitch = 1;

    const token = ++speechToken;
    speaking = true;
    speechStartedAt = Date.now();
    updateAutoReminderUI();

    const maxMs = Math.min(90000, Math.max(12000, text.length * 500));
    clearTimeout(speechSafetyTimer);
    speechSafetyTimer = setTimeout(() => {
      if (token === speechToken) endSpeaking();
    }, maxMs);

    const finish = () => {
      if (token === speechToken) endSpeaking();
    };

    utterance.onend = finish;
    utterance.onerror = (event) => {
      if (token !== speechToken) return;
      endSpeaking();
      const code = event && event.error ? event.error : '';
      if (code !== 'interrupted' && code !== 'canceled') {
        showToast('语音朗读失败。请用设置里的“测试朗读”检查音量与静音拨片。', 4500);
      }
    };

    try {
      window.speechSynthesis.cancel();
      setTimeout(() => {
        if (token !== speechToken) return;
        try {
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          finish();
          showToast('语音朗读失败', 3500);
        }
      }, 80);
    } catch (err) {
      finish();
      showToast('语音朗读失败', 3500);
    }
  }

  // ---------------------------------------------------------------------------
  // Auto reminder
  // ---------------------------------------------------------------------------

  function scheduleAutoSpeak() {
    if (!started || settingsOpen || !settings.autoSpeakEnabled) return;
    if (!isWithinAutoSpeakWindow()) return;
    const now = Date.now();
    if (now - lastAutoSpeakAt < settings.autoSpeakCooldownMin * 60 * 1000) return;
    if (speaking) return;

    clearTimeout(autoSpeakTimer);
    autoSpeakTimer = setTimeout(() => {
      autoSpeakTimer = 0;
      if (!started || settingsOpen || !settings.autoSpeakEnabled) return;
      if (!isWithinAutoSpeakWindow()) return;
      if (Date.now() - lastAutoSpeakAt < settings.autoSpeakCooldownMin * 60 * 1000) return;
      if (speaking) return;
      if (!speechUnlocked) {
        showToast('自动朗读需要先轻触屏幕一次', 3500);
        return;
      }
      lastAutoSpeakAt = Date.now();
      speakReminder();
    }, AUTO_SPEAK_DELAY_MS);
  }

  function simulatePersonApproach() {
    if (!started) return;

    unlockSpeech();
    requestWakeLock();
    closeSettings();

    const now = Date.now();
    presence = true;
    clearTimeout(presenceOffTimer);
    presenceOffTimer = setTimeout(() => {
      presence = false;
      updateCameraTestUI();
    }, PRESENCE_CLEAR_MS);

    lastActivityAt = now;
    if (sleeping) wakeScreen();
    updateCameraTestUI();
    clearTimeout(autoSpeakTimer);
    autoSpeakTimer = 0;
    speakReminder();
    showToast(
      settings.autoSpeakEnabled
        ? '已模拟有人靠近，正在测试自动提醒'
        : '自动朗读当前已关闭，本次仅测试朗读',
      3200
    );
  }

  // ---------------------------------------------------------------------------
  // Camera / presence detection
  // ---------------------------------------------------------------------------

  function cameraStatusLabel(state) {
    switch (state) {
      case 'active': return '摄像头：启动成功（状态栏绿点会常亮）';
      case 'starting': return '摄像头：正在启动…';
      case 'disabled': return '摄像头：已关闭';
      case 'denied': return '摄像头：未授权';
      case 'unsupported': return '摄像头：当前环境不支持';
      case 'error': return '摄像头：启动失败';
      default: return '摄像头：未启动';
    }
  }

  function updateCameraStatusText() {
    if (!els.cameraStatusText) return;
    els.cameraStatusText.textContent = cameraStatusLabel(cameraStatus);
    els.cameraStatusText.classList.toggle('camera-status-ok', cameraStatus === 'active');
  }

  function updateCameraHealthText() {
    if (!els.cameraHealthText) return;
    let text = '健康检查：未运行';
    let className = 'small muted';

    if (!settings.cameraEnabled) {
      text = '健康检查：感应已关闭';
    } else if (cameraHealthState === 'failed') {
      text = `健康检查：自动恢复失败（已尝试 ${cameraRecoveryCount} 次）`;
      className = 'small camera-health-warn';
    } else if (cameraHealthState === 'recovering' && !cameraActive) {
      text = '健康检查：画面中断，正在自动重启…';
      className = 'small camera-health-warn';
    } else if (cameraStatus === 'starting' || cameraHealthState === 'starting') {
      text = '健康检查：摄像头启动中…';
    } else if (cameraActive) {
      text = `健康检查：画面正常 · 自动恢复 ${cameraRecoveryCount} 次`;
      className = 'small camera-health-ok';
    } else if (cameraStatus === 'denied' || cameraStatus === 'error' || cameraStatus === 'unsupported') {
      text = `健康检查：异常${cameraLastError ? ` · ${cameraLastError}` : ''}`;
      className = 'small camera-health-warn';
    } else if (cameraStatus === 'disabled') {
      text = '健康检查：感应已关闭';
    } else if (cameraStatus === 'idle') {
      text = '健康检查：已停止';
    }

    els.cameraHealthText.textContent = text;
    els.cameraHealthText.className = className;
  }

  function recoverCamera(now = Date.now()) {
    if (!started || !settings.cameraEnabled || !cameraActive) return;
    if (now - lastCameraRecoveryAt < 15000) return;

    if (!cameraRecoveryWindowStart || now - cameraRecoveryWindowStart > 15 * 60 * 1000) {
      cameraRecoveryWindowStart = now;
      cameraRecoveryCount = 0;
    }

    if (cameraRecoveryCount >= 3) {
      if (cameraHealthState !== 'failed') {
        cameraHealthState = 'failed';
        cameraLastError = '自动恢复失败';
        stopCamera();
        setCameraStatus('error');
        updateCameraHealthText();
        showToast('摄像头画面多次中断，自动恢复已暂停；请点“重新启动摄像头”。', 7000);
      }
      return;
    }

    cameraRecoveryCount += 1;
    lastCameraRecoveryAt = now;
    cameraHealthState = 'recovering';
    updateCameraHealthText();
    showToast('摄像头画面中断，正在自动恢复…', 3600);
    restartCamera();
  }

  function checkCameraHealth() {
    if (!started || !settings.cameraEnabled) return;
    if (document.visibilityState !== 'visible') return;
    if (!cameraActive || !cameraStream) {
      updateCameraHealthText();
      return;
    }

    const now = Date.now();
    const videoBad = !els.camera || els.camera.paused || els.camera.readyState < 2;
    const framesStale = lastCameraFrameAt > 0 && now - lastCameraFrameAt > 8000;
    if (!videoBad && !framesStale) {
      cameraHealthState = 'ok';
      updateCameraHealthText();
      return;
    }
    recoverCamera(now);
  }

  function startCameraWatchdog() {
    if (cameraWatchdogTimer) return;
    cameraWatchdogTimer = setInterval(checkCameraHealth, 3000);
  }

  function applyBurnInShift() {
    if (!els.screen) return;
    if (!settings.burnInProtection) {
      els.screen.style.setProperty('--burn-x', '0px');
      els.screen.style.setProperty('--burn-y', '0px');
      return;
    }
    const offsets = [
      [0, 0],
      [1, 1],
      [2, -1],
      [-1, 2],
      [-2, 0],
      [0, -2]
    ];
    const offset = offsets[burnInIndex % offsets.length];
    burnInIndex += 1;
    els.screen.style.setProperty('--burn-x', `${offset[0]}px`);
    els.screen.style.setProperty('--burn-y', `${offset[1]}px`);
  }

  function startBurnInProtection() {
    if (burnInTimer) return;
    burnInTimer = setInterval(applyBurnInShift, 180000);
  }

  function manualRestartCamera() {
    cameraRecoveryCount = 0;
    cameraRecoveryWindowStart = 0;
    lastCameraRecoveryAt = 0;
    cameraHealthState = 'idle';
    cameraLastError = '';
    restartCamera();
  }

  function updateCameraTestUI() {
    if (!els.cameraDetection) return;

    const detected = cameraActive && presence;
    els.cameraDetection.classList.toggle('detected', detected);

    if (cameraActive) {
      els.cameraDetection.textContent = presence ? '检测到有人靠近' : '等待画面变化';
    } else if (cameraStatus === 'starting') {
      els.cameraDetection.textContent = '正在启动…';
    } else if (cameraStatus === 'disabled') {
      els.cameraDetection.textContent = '感应已关闭';
    } else if (cameraStatus === 'denied') {
      els.cameraDetection.textContent = '未授权';
    } else if (cameraStatus === 'error' || cameraStatus === 'unsupported') {
      els.cameraDetection.textContent = '摄像头不可用';
    } else {
      els.cameraDetection.textContent = '摄像头未启动';
    }

    if (els.cameraPreviewEmpty) {
      if (cameraActive) {
        els.cameraPreviewEmpty.hidden = true;
      } else {
        els.cameraPreviewEmpty.hidden = false;
        let text = '摄像头未启动';
        if (cameraStatus === 'starting') text = '正在启动摄像头…';
        else if (cameraStatus === 'disabled') text = '摄像头感应已关闭';
        else if (cameraStatus === 'denied') text = '摄像头未授权';
        else if (cameraStatus === 'error' || cameraStatus === 'unsupported') text = '摄像头不可用';
        els.cameraPreviewEmpty.textContent = text;
      }
    }
  }

  function drawCameraPreview() {
    if (!settingsOpen || !cameraActive || !els.cameraPreviewCanvas) return;
    if (!cameraPreviewContext) {
      try {
        cameraPreviewContext = els.cameraPreviewCanvas.getContext('2d');
      } catch (err) {
        cameraPreviewContext = null;
      }
    }
    if (!cameraPreviewContext) return;
    try {
      cameraPreviewContext.drawImage(
        els.camera,
        0,
        0,
        els.cameraPreviewCanvas.width,
        els.cameraPreviewCanvas.height
      );
    } catch (err) {
      // A preview frame is optional; never let it affect motion detection.
    }
  }

  function updateHint() {
    if (!els.hintText) return;
    let base;
    switch (cameraStatus) {
      case 'active':
        if (!settings.autoSpeakEnabled) {
          base = '摄像头感应中 · 靠近自动亮屏（自动朗读已关闭）';
        } else if (settings.autoSpeakWindowEnabled && !isWithinAutoSpeakWindow()) {
          base = '摄像头感应中 · 靠近自动亮屏（当前不在提醒时段）';
        } else {
          base = '摄像头感应中 · 靠近自动亮屏并提醒';
        }
        break;
      case 'starting': base = '摄像头正在启动…'; break;
      case 'disabled': base = '人体感应已关闭 · 轻触屏幕唤醒'; break;
      case 'denied': base = '摄像头未授权 · 请在设置里检查'; break;
      case 'error': base = '摄像头不可用 · 轻触屏幕唤醒'; break;
      case 'unsupported': base = '当前环境不支持摄像头'; break;
      default: base = '轻触屏幕唤醒 · 在设置里开启摄像头感应';
    }
    if (!speechUnlocked && 'speechSynthesis' in window) {
      base += ' · 轻触屏幕启用语音';
    }
    els.hintText.textContent = base;
  }

  function updateAutoReminderUI() {
    if (!els.autoReminder) return;
    els.autoReminder.classList.toggle('speaking', speaking);

    if (speaking) {
      els.autoReminderTitle.textContent = '正在朗读出门提醒';
      els.autoReminderSub.textContent = '正在播报出门清单与注意事项';
      return;
    }

    if (!settings.autoSpeakEnabled) {
      els.autoReminderTitle.textContent = '自动提醒已关闭';
      els.autoReminderSub.textContent = '在设置里开启“检测到人时自动朗读”';
      return;
    }

    if (!('speechSynthesis' in window)) {
      els.autoReminderTitle.textContent = '出门提醒';
      els.autoReminderSub.textContent = '当前浏览器不支持语音朗读';
      return;
    }

    if (!speechUnlocked) {
      els.autoReminderTitle.textContent = '出门提醒';
      els.autoReminderSub.textContent = '检测到人后自动朗读 · 先轻触屏幕启用语音';
      return;
    }

    if (!settings.cameraEnabled || cameraStatus === 'disabled') {
      els.autoReminderTitle.textContent = '出门提醒';
      els.autoReminderSub.textContent = '自动朗读已开启，但摄像头感应已关闭';
      return;
    }

    if (cameraStatus === 'denied' || cameraStatus === 'error' || cameraStatus === 'unsupported') {
      els.autoReminderTitle.textContent = '出门提醒';
      els.autoReminderSub.textContent = '自动朗读已开启，但摄像头不可用';
      return;
    }

    if (settings.autoSpeakWindowEnabled && !isWithinAutoSpeakWindow()) {
      els.autoReminderTitle.textContent = '出门提醒';
      els.autoReminderSub.textContent = '当前不在提醒时段，靠近只亮屏不朗读';
      return;
    }

    els.autoReminderTitle.textContent = '出门提醒';
    els.autoReminderSub.textContent = '检测到有人靠近时自动朗读';
  }

  function setCameraStatus(state) {
    cameraStatus = state;
    updateCameraStatusText();
    updateCameraHealthText();
    updateHint();
    updateAutoReminderUI();
    updateCameraTestUI();
  }

  function handleCameraError(err) {
    clearTimeout(cameraStartTimer);
    cameraStartTimer = 0;
    cameraHealthState = 'error';
    cameraLastError = '启动失败';
    const name = err && err.name ? err.name : '';
    let message = '摄像头启动失败';

    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      cameraBlocked = true;
      cameraLastError = '权限被拒绝';
      setCameraStatus('denied');
      if (isStandalonePwa()) {
        message = '摄像头权限被拒绝。主屏幕 App 的权限和 Safari 是分开的：请到 iPhone“设置”里找到这个主屏幕 App，打开“相机”；找不到条目时，先删除主屏幕图标再重新添加，然后启动并允许摄像头。';
      } else {
        message = '摄像头权限被拒绝。请到 Safari 的网站设置里允许摄像头，或到“设置→Safari→高级→网站数据”删除本站点后重开。';
      }
    } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      cameraLastError = '未找到摄像头';
      setCameraStatus('error');
      message = '没有找到可用的摄像头。';
    } else if (name === 'NotReadableError' || name === 'TrackStartError') {
      cameraLastError = '摄像头读取失败';
      setCameraStatus('error');
      message = '摄像头无法读取，可能被其他 App 占用。关掉其他使用摄像头的 App 后再试。';
    } else if (name === 'SecurityError') {
      cameraBlocked = true;
      cameraLastError = '需要 HTTPS';
      setCameraStatus('error');
      message = '摄像头只能在 HTTPS 页面上使用。请确认你是通过 https 地址打开面板的。';
    } else {
      if (err && err.message) message += `：${err.message}`;
      if (/画面没有开始播放/.test(message)) cameraLastError = '画面未开始播放';
      setCameraStatus('error');
    }

    updateCameraHealthText();
    showToast(message, 8000);
  }

  function stopCamera() {
    cameraSession++;
    cameraStarting = false;
    cameraActive = false;
    lastCameraFrameAt = 0;
    motionPrev = null;
    clearTimeout(cameraStartTimer);
    cameraStartTimer = 0;
    if (cameraPreviewContext && els.cameraPreviewCanvas) {
      try {
        cameraPreviewContext.clearRect(
          0,
          0,
          els.cameraPreviewCanvas.width,
          els.cameraPreviewCanvas.height
        );
      } catch (err) { /* ignore */ }
    }

    const stream = cameraStream;
    cameraStream = null;
    if (stream) {
      stream.getTracks().forEach((track) => {
        try { track.stop(); } catch (err) { /* ignore */ }
      });
    }

    if (els.camera) {
      try { els.camera.pause(); } catch (err) { /* ignore */ }
      try { els.camera.srcObject = null; } catch (err) { /* ignore */ }
    }

    setCameraStatus(settings.cameraEnabled ? 'idle' : 'disabled');
  }

  function onCameraTrackEnded() {
    if (!cameraStream) return;
    const tracks = cameraStream.getVideoTracks();
    if (!tracks.length || tracks.some((track) => track.readyState !== 'ended')) return;

    stopCamera();
    if (
      started &&
      settings.cameraEnabled &&
      !cameraBlocked &&
      document.visibilityState === 'visible'
    ) {
      setTimeout(() => {
        if (
          started &&
          settings.cameraEnabled &&
          document.visibilityState === 'visible' &&
          !cameraStream &&
          !cameraBlocked
        ) {
          startCamera();
        }
      }, 1000);
    }
  }

  async function startCamera() {
    if (!settings.cameraEnabled) {
      setCameraStatus('disabled');
      return;
    }
    if (!started || cameraStream || cameraStarting) return;

    if (
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      cameraBlocked = true;
      setCameraStatus('unsupported');
      showToast('当前环境不支持摄像头，无法自动感应。请通过 HTTPS 打开面板。', 6500);
      return;
    }

    const session = ++cameraSession;
    cameraStarting = true;
    cameraHealthState = 'starting';
    cameraLastError = '';
    lastCameraFrameAt = 0;
    setCameraStatus('starting');

    clearTimeout(cameraStartTimer);
    cameraStartTimer = setTimeout(() => {
      if (cameraStatus !== 'starting') return;
      cameraStartTimer = 0;
      cameraHealthState = 'error';
      cameraLastError = '启动超时';
      stopCamera();
      setCameraStatus('error');
      showToast('摄像头启动超时。请点“重新启动摄像头”；如果系统询问请点允许，若没有弹窗请检查主屏幕 App 的相机权限。', 8000);
    }, 10000);

    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: 'user' },
          width: { ideal: 320 },
          height: { ideal: 240 },
          frameRate: { ideal: 4, max: 6 }
        }
      });
    } catch (err) {
      if (session !== cameraSession) return;
      if (err && (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError')) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
        } catch (fallbackErr) {
          if (session !== cameraSession) return;
          cameraStarting = false;
          handleCameraError(fallbackErr);
          return;
        }
      } else {
        cameraStarting = false;
        handleCameraError(err);
        return;
      }
    }

    if (session !== cameraSession || !settings.cameraEnabled || !started) {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      return;
    }

    cameraStream = stream;
    els.camera.srcObject = stream;
    try {
      els.camera.load();
    } catch (err) { /* ignore */ }

    try {
      await new Promise((resolve, reject) => {
        let settled = false;
        let timer = 0;

        const finish = (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          els.camera.removeEventListener('playing', onPlaying);
          els.camera.removeEventListener('error', onError);
          if (err) reject(err);
          else resolve();
        };
        const onPlaying = () => finish();
        const onError = () => finish(new Error('视频播放失败'));

        els.camera.addEventListener('playing', onPlaying);
        els.camera.addEventListener('error', onError);
        timer = setTimeout(
          () => finish(new Error('摄像头画面没有开始播放')),
          CAMERA_PLAY_TIMEOUT_MS
        );

        let playPromise;
        try {
          playPromise = els.camera.play();
        } catch (err) {
          finish(err);
          return;
        }
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => finish(), (err) => finish(err));
        } else {
          finish();
        }
      });
    } catch (err) {
      if (session !== cameraSession) return;
      stopCamera();
      handleCameraError(err);
      return;
    }

    if (session !== cameraSession) {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (cameraStream === stream) stopCamera();
      return;
    }

    clearTimeout(cameraStartTimer);
    cameraStartTimer = 0;
    cameraStarting = false;
    cameraActive = true;
    cameraBlocked = false;
    cameraHealthState = 'ok';
    cameraLastError = '';
    lastCameraFrameAt = Date.now();
    motionPrev = null;
    stream.getVideoTracks().forEach((track) => {
      track.addEventListener('ended', onCameraTrackEnded);
    });
    setCameraStatus('active');
    updateCameraHealthText();
    showToast('摄像头启动成功', 2600);
  }

  async function ensureCamera() {
    if (!started || !settings.cameraEnabled) return;
    if (cameraStream) {
      const ended = cameraStream.getVideoTracks().some((track) => track.readyState === 'ended');
      if (!ended) return;
      stopCamera();
    }
    if (!cameraBlocked && !cameraStarting) startCamera();
  }

  function restartCamera() {
    cameraBlocked = false;
    stopCamera();
    if (settings.cameraEnabled) {
      setTimeout(() => {
        if (started && settings.cameraEnabled) startCamera();
      }, 300);
    }
  }

  function startMotionLoop() {
    if (motionTimer) return;
    motionTimer = setInterval(analyzeFrame, CAMERA_ANALYSIS_INTERVAL_MS);
  }

  function analyzeFrame() {
    if (!cameraActive || !cameraStream || !els.camera || els.camera.readyState < 2) return;

    if (!motionContext) {
      try {
        motionContext = els.motionCanvas.getContext('2d', { willReadFrequently: true });
      } catch (err) {
        motionContext = null;
      }
      if (!motionContext) return;
    }

    const width = els.motionCanvas.width;
    const height = els.motionCanvas.height;

    try {
      motionContext.drawImage(els.camera, 0, 0, width, height);
    } catch (err) {
      return;
    }

    lastCameraFrameAt = Date.now();
    drawCameraPreview();

    let pixels;
    try {
      pixels = motionContext.getImageData(0, 0, width, height).data;
    } catch (err) {
      return;
    }

    const gray = new Uint8Array(width * height);
    for (let i = 0, j = 0; i < pixels.length; i += 4, j += 1) {
      gray[j] = (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114) | 0;
    }

    const previous = motionPrev;
    if (!previous || previous.length !== gray.length) {
      motionPrev = gray;
      return;
    }

    // Ignore exposure changes for a short time after waking or falling asleep.
    // The reference frame is refreshed during this window so that the first
    // compared frame afterwards is already the settled image.
    if (Date.now() < ignoreMotionUntil) {
      motionPrev = gray;
      return;
    }

    let sumDifferences = 0;
    for (let i = 0; i < gray.length; i += 1) sumDifferences += gray[i] - previous[i];
    const meanDifference = sumDifferences / gray.length;

    let changed = 0;
    for (let i = 0; i < gray.length; i += 1) {
      const residual = Math.abs((gray[i] - previous[i]) - meanDifference);
      if (residual > 24) changed += 1;
    }

    motionPrev = gray;

    const threshold = SENSITIVITY[settings.sensitivity] || SENSITIVITY.normal;
    if (changed / gray.length >= threshold) noteMotion();
  }

  function noteMotion() {
    const now = Date.now();
    const wasPresent = presence;

    presence = true;
    clearTimeout(presenceOffTimer);
    presenceOffTimer = setTimeout(() => {
      presence = false;
      updateCameraTestUI();
    }, PRESENCE_CLEAR_MS);

    lastActivityAt = now;
    updateCameraTestUI();
    if (sleeping) wakeScreen();
    if (!wasPresent) scheduleAutoSpeak();
  }

  // ---------------------------------------------------------------------------
  // Wake / sleep
  // ---------------------------------------------------------------------------

  function sleepScreen() {
    if (!started || sleeping) return;
    sleeping = true;
    ignoreMotionUntil = Date.now() + MOTION_IGNORE_AFTER_SLEEP_MS;
    clearTimeout(wakePointerTimer);
    wakePointerTimer = 0;
    els.sleepOverlay.classList.remove('waking');
    els.sleepOverlay.classList.add('visible');
    els.sleepOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sleeping');
    if (els.toast) els.toast.classList.remove('show');
  }

  function wakeScreen() {
    if (!started || !sleeping) return;
    sleeping = false;
    els.sleepOverlay.classList.remove('visible');
    els.sleepOverlay.classList.add('waking');
    els.sleepOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sleeping');
    lastActivityAt = Date.now();
    ignoreMotionUntil = Date.now() + MOTION_IGNORE_AFTER_WAKE_MS;

    clearTimeout(wakePointerTimer);
    wakePointerTimer = setTimeout(() => {
      els.sleepOverlay.classList.remove('waking');
      wakePointerTimer = 0;
    }, 550);
  }

  // ---------------------------------------------------------------------------
  // Wake lock
  // ---------------------------------------------------------------------------

  let wakeLockRequestPending = false;
  let wakeLock = null;

  async function requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    if (wakeLock && !wakeLock.released) return;
    if (wakeLockRequestPending) return;

    wakeLockRequestPending = true;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      if (wakeLock) {
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
        });
      }
    } catch (err) {
      wakeLock = null;
    } finally {
      wakeLockRequestPending = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Main loop
  // ---------------------------------------------------------------------------

  function tick() {
    updateClock();
    maybeResetDaily();

    if (!started) return;

    const minuteKey = Math.floor(Date.now() / 60000);
    if (minuteKey !== lastAutoReminderMinute) {
      lastAutoReminderMinute = minuteKey;
      updateHint();
      updateAutoReminderUI();
    }

    if (!sleeping && !settingsOpen && !speaking && settings.sleepEnabled) {
      if (Date.now() - lastActivityAt > settings.sleepAfterSec * 1000) {
        sleepScreen();
      }
    }

    if (speaking && 'speechSynthesis' in window) {
      const elapsed = Date.now() - speechStartedAt;
      if (elapsed > 3000 && !window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
        endSpeaking();
      } else if (elapsed > 120000) {
        endSpeaking();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Settings form
  // ---------------------------------------------------------------------------

  function fillSettingsForm() {
    els.cityInput.value = settings.location && settings.location.name !== '当前位置'
      ? settings.location.name
      : '';
    els.cityResults.replaceChildren();
    updateLocationText();

    els.cameraEnabledInput.checked = settings.cameraEnabled;
    els.sensitivitySelect.value = settings.sensitivity;
    els.sleepEnabledInput.checked = settings.sleepEnabled;
    els.sleepAfterInput.value = String(settings.sleepAfterSec);
    els.autoResetInput.checked = settings.autoResetDaily;
    els.burnInProtectionInput.checked = settings.burnInProtection;

    els.checklistInput.value = settings.checklist.join('\n');
    els.noteInput.value = settings.note;

    els.autoSpeakInput.checked = settings.autoSpeakEnabled;
    els.autoSpeakWindowEnabledInput.checked = settings.autoSpeakWindowEnabled;
    els.window1EnabledInput.checked = settings.windows[0].enabled;
    els.window1StartInput.value = settings.windows[0].start;
    els.window1EndInput.value = settings.windows[0].end;
    els.window2EnabledInput.checked = settings.windows[1].enabled;
    els.window2StartInput.value = settings.windows[1].start;
    els.window2EndInput.value = settings.windows[1].end;
    els.weekdaysOnlyInput.checked = settings.weekdaysOnly;
    els.cooldownInput.value = String(settings.autoSpeakCooldownMin);

    refreshVoices();
    els.voiceRateSelect.value = String(settings.voiceRate);
    els.voiceVolumeInput.value = String(settings.voiceVolume);

    updateCameraStatusText();
  }

  function syncFormToSettings() {
    settings.checklist = Array.from(new Set(
      els.checklistInput.value
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
    ));
    settings.checked = settings.checked.filter((item) => settings.checklist.includes(item));
    settings.note = els.noteInput.value.trim().slice(0, 400);

    settings.cameraEnabled = els.cameraEnabledInput.checked;
    settings.sensitivity = els.sensitivitySelect.value;
    settings.sleepEnabled = els.sleepEnabledInput.checked;
    settings.sleepAfterSec = clampNumber(els.sleepAfterInput.value, 15, 900, settings.sleepAfterSec);
    settings.autoResetDaily = els.autoResetInput.checked;
    settings.burnInProtection = els.burnInProtectionInput.checked;

    settings.autoSpeakEnabled = els.autoSpeakInput.checked;
    settings.autoSpeakWindowEnabled = els.autoSpeakWindowEnabledInput.checked;
    settings.weekdaysOnly = els.weekdaysOnlyInput.checked;
    const previousWindows = settings.windows;
    settings.windows = [
      {
        enabled: els.window1EnabledInput.checked,
        start: normalizeClockText(els.window1StartInput.value, previousWindows[0].start),
        end: normalizeClockText(els.window1EndInput.value, previousWindows[0].end)
      },
      {
        enabled: els.window2EnabledInput.checked,
        start: normalizeClockText(els.window2StartInput.value, previousWindows[1].start),
        end: normalizeClockText(els.window2EndInput.value, previousWindows[1].end)
      }
    ];
    settings.autoSpeakCooldownMin = clampNumber(
      els.cooldownInput.value,
      1,
      240,
      settings.autoSpeakCooldownMin
    );

    settings.voiceURI = els.voiceSelect.value || '';
    settings.voiceRate = clampNumber(els.voiceRateSelect.value, 0.5, 2, settings.voiceRate);
    settings.voiceVolume = clampNumber(els.voiceVolumeInput.value, 0.1, 1, settings.voiceVolume);

    els.sleepAfterInput.value = String(settings.sleepAfterSec);
    els.cooldownInput.value = String(settings.autoSpeakCooldownMin);
    els.window1StartInput.value = settings.windows[0].start;
    els.window1EndInput.value = settings.windows[0].end;
    els.window2StartInput.value = settings.windows[1].start;
    els.window2EndInput.value = settings.windows[1].end;
  }

  function saveAutoReminderForm() {
    syncFormToSettings();
    saveSettings();
    updateHint();
    updateAutoReminderUI();
  }

  function applyCameraSetting() {
    if (settings.cameraEnabled) {
      if (started) {
        cameraBlocked = false;
        if (!cameraStream && !cameraStarting) startCamera();
      }
    } else {
      stopCamera();
    }
    updateCameraStatusText();
    updateHint();
    updateAutoReminderUI();
  }

  function openSettings() {
    if (!started) return;
    if (sleeping) wakeScreen();
    settingsOpen = true;
    lastActivityAt = Date.now();
    fillSettingsForm();
    els.settingsSheet.hidden = false;
    updateHint();
    updateCameraTestUI();
    drawCameraPreview();
  }

  function closeSettings() {
    syncFormToSettings();
    saveSettings();
    els.settingsSheet.hidden = true;
    settingsOpen = false;
    lastActivityAt = Date.now();
    updateLocationText();
    renderChecklist();
    renderNote();
    renderWeather();
    updateHint();
    updateCameraStatusText();
    updateAutoReminderUI();
  }

  function resetAllSettings() {
    settings = normalizeSettings(Object.assign(defaultSettings(), { onboarded: true }));
    weatherRequestSeq++;
    airQualityRequestSeq++;
    weatherFetching = false;
    weatherFetchKey = '';
    airQualityFetching = false;
    airQualityFetchKey = '';
    weatherState = 'idle';
    saveSettings();
    cameraBlocked = false;
    fillSettingsForm();
    renderChecklist();
    renderNote();
    renderWeather();
    updateLocationText();
    updateHint();
    updateCameraStatusText();
    updateAutoReminderUI();
    if (settings.cameraEnabled) restartCamera();
    else stopCamera();
    showToast('已恢复默认设置', 3000);
  }

  async function searchCity() {
    const query = els.cityInput.value.trim();
    if (!query) {
      els.cityInput.focus();
      return;
    }

    els.cityResults.replaceChildren();
    els.citySearchBtn.disabled = true;
    const loading = document.createElement('p');
    loading.className = 'small muted';
    loading.textContent = '正在搜索…';
    els.cityResults.append(loading);

    try {
      const data = await fetchJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=zh&format=json`,
        12000
      );
      const results = Array.isArray(data.results) ? data.results : [];
      els.cityResults.replaceChildren();

      if (!results.length) {
        const empty = document.createElement('p');
        empty.className = 'small muted';
        empty.textContent = '没有找到，试试更短的地名。';
        els.cityResults.append(empty);
        return;
      }

      results.forEach((result) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'city-result';

        const title = document.createElement('span');
        title.textContent = result.name || '未知地点';
        const sub = document.createElement('small');
        const detail = [result.admin1, result.country].filter(Boolean).join(' · ');
        sub.textContent = detail || `${Number(result.latitude).toFixed(2)}, ${Number(result.longitude).toFixed(2)}`;

        button.append(title, sub);
        button.addEventListener('click', () => {
          const label = result.name || '当前位置';
          setLocation(result.latitude, result.longitude, label);
          els.cityInput.value = result.name || '';
          els.cityResults.replaceChildren();
          showToast(`天气位置已切换到 ${label}`, 2800);
        });
        els.cityResults.append(button);
      });
    } catch (err) {
      els.cityResults.replaceChildren();
      const failed = document.createElement('p');
      failed.className = 'small muted';
      failed.textContent = '城市搜索失败，请检查网络。';
      els.cityResults.append(failed);
    } finally {
      els.citySearchBtn.disabled = false;
    }
  }

  function requestGeolocation({ silent = false } = {}) {
    if (!navigator.geolocation) {
      if (!silent) showToast('此环境不支持定位');
      return;
    }
    if (geoLoading) return;

    geoLoading = true;
    if (els.useGeoBtn) {
      els.useGeoBtn.disabled = true;
      els.useGeoBtn.textContent = '定位中…';
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        geoLoading = false;
        if (els.useGeoBtn) {
          els.useGeoBtn.disabled = false;
          els.useGeoBtn.textContent = '使用当前位置';
        }
        settings.geoPrompted = true;
        setLocation(position.coords.latitude, position.coords.longitude, '当前位置');
        if (!silent) showToast('已使用当前位置', 2600);
      },
      (error) => {
        geoLoading = false;
        if (els.useGeoBtn) {
          els.useGeoBtn.disabled = false;
          els.useGeoBtn.textContent = '使用当前位置';
        }
        if (silent) return;
        let message = '定位失败';
        if (error && error.code === 1) {
          message = '定位权限被拒绝。请在 Safari 网站设置里允许定位，或直接搜索城市。';
        } else if (error && error.code === 2) {
          message = '当前位置不可用，请直接搜索城市。';
        } else if (error && error.code === 3) {
          message = '定位超时，请重试或直接搜索城市。';
        }
        showToast(message, 4500);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
    );
  }

  // ---------------------------------------------------------------------------
  // Initialization & events
  // ---------------------------------------------------------------------------

  function handleUserGesture() {
    lastActivityAt = Date.now();
    if (sleeping) wakeScreen();
    unlockSpeech();
    requestWakeLock();

    // After a startup timeout, let the next tap retry the camera request. This
    // makes sure getUserMedia runs inside a user gesture if iOS requires one.
    if (
      started &&
      settings.cameraEnabled &&
      !cameraBlocked &&
      cameraStatus === 'error' &&
      !cameraStream &&
      !cameraStarting
    ) {
      startCamera();
    }
  }

  async function init({ fromGesture = false } = {}) {
    if (started) return;
    started = true;
    els.onboarding.hidden = true;
    sleeping = false;
    ignoreMotionUntil = 0;
    lastActivityAt = Date.now();
    presence = false;
    document.body.classList.remove('sleeping');
    els.sleepOverlay.classList.remove('visible', 'waking');

    renderChecklist();
    renderNote();
    renderWeather();
    updateClock();
    updateHint();

    startMotionLoop();
    if (settings.cameraEnabled) startCamera();
    else setCameraStatus('disabled');
    requestWakeLock();
    fetchWeather();

    if (!weatherTimer) {
      weatherTimer = setInterval(() => {
        if (started && settings.location && document.visibilityState === 'visible') {
          fetchWeather();
        }
      }, 20 * 60 * 1000);
    }

    if (fromGesture && !settings.location && !settings.geoPrompted) {
      settings.geoPrompted = true;
      saveSettings();
      setTimeout(() => {
        if (!settings.location) requestGeolocation({ silent: true });
      }, 1300);
    }

    if (fromGesture) unlockSpeech();
  }

  function bindEvents() {
    els.settingsBtn.addEventListener('click', openSettings);
    els.weatherSetupBtn.addEventListener('click', openSettings);
    els.closeSettingsBtn.addEventListener('click', closeSettings);
    els.settingsBackdrop.addEventListener('click', closeSettings);

    els.startBtn.addEventListener('click', () => {
      settings.onboarded = true;
      saveSettings();
      unlockSpeech();
      requestWakeLock();
      init({ fromGesture: true });
    });

    document.addEventListener('pointerdown', () => {
      if (sleeping) wakeScreen();
      lastActivityAt = Date.now();
    }, { passive: true });

    document.addEventListener('touchend', handleUserGesture, { passive: true });
    document.addEventListener('click', handleUserGesture);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (!started) return;
        requestWakeLock();
        if (sleeping) wakeScreen();
        if (settings.cameraEnabled) ensureCamera();
        if (
          settings.location &&
          (!settings.weatherCache ||
            Date.now() - settings.weatherCache.fetchedAt > WEATHER_TTL_MS)
        ) {
          fetchWeather();
        }
      }
    });

    window.addEventListener('online', () => {
      if (started && settings.location) fetchWeather();
    });

    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }

    els.citySearchBtn.addEventListener('click', searchCity);
    els.cityInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        searchCity();
      }
    });
    els.useGeoBtn.addEventListener('click', () => requestGeolocation());

    els.cameraEnabledInput.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
      applyCameraSetting();
    });
    els.sensitivitySelect.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.sleepEnabledInput.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
      lastActivityAt = Date.now();
      updateHint();
    });
    els.sleepAfterInput.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.autoResetInput.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.burnInProtectionInput.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
      applyBurnInShift();
    });
    els.checklistInput.addEventListener('input', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.checklistInput.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.noteInput.addEventListener('input', () => {
      syncFormToSettings();
      saveSettings();
      renderNote();
    });
    els.autoSpeakInput.addEventListener('change', saveAutoReminderForm);
    els.autoSpeakWindowEnabledInput.addEventListener('change', saveAutoReminderForm);
    els.weekdaysOnlyInput.addEventListener('change', saveAutoReminderForm);
    els.window1EnabledInput.addEventListener('change', saveAutoReminderForm);
    els.window1StartInput.addEventListener('change', saveAutoReminderForm);
    els.window1EndInput.addEventListener('change', saveAutoReminderForm);
    els.window2EnabledInput.addEventListener('change', saveAutoReminderForm);
    els.window2StartInput.addEventListener('change', saveAutoReminderForm);
    els.window2EndInput.addEventListener('change', saveAutoReminderForm);
    els.cooldownInput.addEventListener('change', saveAutoReminderForm);
    els.voiceSelect.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.voiceRateSelect.addEventListener('change', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.voiceVolumeInput.addEventListener('input', () => {
      syncFormToSettings();
      saveSettings();
    });
    els.testVoiceBtn.addEventListener('click', () => {
      syncFormToSettings();
      saveSettings();
      unlockSpeech();
      speakReminder();
    });
    els.simulatePersonBtn.addEventListener('click', simulatePersonApproach);
    els.restartCameraBtn.addEventListener('click', manualRestartCamera);
    els.resetChecksBtn.addEventListener('click', () => {
      settings.checked = [];
      saveSettings();
      renderChecklist();
    });
    els.sleepNowBtn.addEventListener('click', () => {
      closeSettings();
      setTimeout(() => {
        if (started && !settingsOpen) sleepScreen();
      }, 160);
    });
    els.resetSettingsBtn.addEventListener('click', () => {
      if (!els.resetSettingsBtn.classList.contains('armed')) {
        els.resetSettingsBtn.classList.add('armed');
        els.resetSettingsBtn.textContent = '再点一次确认恢复默认';
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          els.resetSettingsBtn.classList.remove('armed');
          els.resetSettingsBtn.textContent = '恢复默认设置';
          resetConfirmTimer = 0;
        }, 5000);
        return;
      }
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = 0;
      els.resetSettingsBtn.classList.remove('armed');
      els.resetSettingsBtn.textContent = '恢复默认设置';
      resetAllSettings();
    });
  }

  function configureStartGate() {
    if (!settings.onboarded) return;
    els.onboardingTitle.textContent = '轻触启动面板';
    els.onboardingLead.textContent = 'iOS 主屏幕 App 需要一次触摸才能启动摄像头并解锁语音。它的摄像头权限和 Safari 分开；启动时请在弹窗里点“允许”。';
    els.onboardingList.hidden = true;
    els.startBtn.textContent = '启动摄像头和语音';
    els.onboardingTiny.textContent = '启动后会自动运行；之后有人靠近会自动亮屏并朗读，不需要再点。';
  }

  function boot() {
    bindEvents();
    startCameraWatchdog();
    startBurnInProtection();

    refreshVoices();
    updateClock();
    maybeResetDaily();
    renderChecklist();
    renderNote();
    renderWeather();
    updateLocationText();
    setCameraStatus(settings.cameraEnabled ? 'idle' : 'disabled');
    updateHint();

    // A home-screen web app on iOS requires a user gesture before it may
    // request the camera, and its camera permission is separate from Safari's.
    // Do not auto-start the camera in standalone mode; show a launch gate so
    // the request happens inside a real tap.
    if (settings.onboarded && !isStandalonePwa()) {
      els.onboarding.hidden = true;
      init({ fromGesture: false });
    } else {
      if (settings.onboarded) configureStartGate();
      els.onboarding.hidden = false;
    }

    setInterval(tick, 1000);

    if ('serviceWorker' in navigator) {
      const register = () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      };
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }
  }

  boot();
})();
