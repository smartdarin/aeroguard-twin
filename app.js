const sampleRate = 48000;
const blockSize = 512;
const minFreq = 200;
const maxFreq = 5000;
const spectrumBins = 112;
const frameMs = 70;

const modes = [
  {
    key: "L2",
    name: "Longitudinal L2",
    fullName: "Longitudinal 2nd harmonic",
    freq: 1120,
    color: "#57d9d0",
  },
  {
    key: "T1",
    name: "Transverse T1",
    fullName: "First transverse mode",
    freq: 2320,
    color: "#f1b84d",
  },
  {
    key: "T2",
    name: "Transverse T2",
    fullName: "Second transverse mode",
    freq: 3820,
    color: "#ef665f",
  },
];

const scenarios = {
  nominal: {
    label: "Nominal broadband field",
    modeIndex: 0,
    target: () => 0.11,
    drive: 0,
  },
  onset: {
    label: "Simulated resonance onset",
    modeIndex: 0,
    target: (age) => Math.min(0.92, 0.12 + age * 0.05),
    drive: 0.08,
  },
  suppress: {
    label: "Simulated closed-loop suppression",
    modeIndex: 1,
    target: (age) => 0.12 + 0.62 / (1 + Math.exp(-(age - 6) * 0.95)),
    drive: 0.03,
  },
  abort: {
    label: "Abort drill: high simulated oscillation",
    modeIndex: 2,
    target: (age) => Math.min(1.1, 0.16 + age * 0.07),
    drive: 0.1,
  },
};

const els = {
  waterfall: document.getElementById("waterfallCanvas"),
  waveform: document.getElementById("waveformCanvas"),
  trend: document.getElementById("trendCanvas"),
  engine: document.getElementById("engineCanvas"),
  engineCad: document.getElementById("engineCadCanvas"),
  transparentEngine: document.getElementById("transparentEngineCanvas"),
  riskGauge: document.getElementById("riskGauge"),
  riskValue: document.getElementById("riskValue"),
  topRisk: document.getElementById("topRisk"),
  modePill: document.getElementById("modePill"),
  dominantMode: document.getElementById("dominantMode"),
  dominantText: document.getElementById("dominantText"),
  controlAction: document.getElementById("controlAction"),
  controlReason: document.getElementById("controlReason"),
  edgeModelName: document.getElementById("edgeModelName"),
  edgeModelMeta: document.getElementById("edgeModelMeta"),
  latency: document.getElementById("latency"),
  edgeState: document.getElementById("edgeState"),
  telemetryRate: document.getElementById("telemetryRate"),
  pressureReadout: document.getElementById("pressureReadout"),
  trimReadout: document.getElementById("trimReadout"),
  pressureMetric: document.getElementById("pressureMetric"),
  mixtureMetric: document.getElementById("mixtureMetric"),
  injectorMetric: document.getElementById("injectorMetric"),
  frequencyMetric: document.getElementById("frequencyMetric"),
  growthMetric: document.getElementById("growthMetric"),
  packetMetric: document.getElementById("packetMetric"),
  trimMetric: document.getElementById("trimMetric"),
  marginMetric: document.getElementById("marginMetric"),
  dataSource: document.getElementById("dataSource"),
  csvButton: document.getElementById("csvButton"),
  csvInput: document.getElementById("csvInput"),
  telemetryBody: document.getElementById("telemetryBody"),
  streamClock: document.getElementById("streamClock"),
  replayHold: document.getElementById("replayHold"),
  replayHoldValue: document.getElementById("replayHoldValue"),
  overviewEngine: document.getElementById("overviewEngineCanvas"),
  overviewRisk: document.getElementById("overviewRisk"),
  overviewHeroMode: document.getElementById("overviewHeroMode"),
  overviewSense: document.getElementById("overviewSense"),
  overviewInference: document.getElementById("overviewInference"),
  overviewDecision: document.getElementById("overviewDecision"),
  overviewDecisionDetail: document.getElementById("overviewDecisionDetail"),
  assessmentSignal: document.getElementById("assessmentSignal"),
  assessmentClassification: document.getElementById("assessmentClassification"),
  assessmentResponse: document.getElementById("assessmentResponse"),
  forecastCanvas: document.getElementById("forecastCanvas"),
  controlComparisonCanvas: document.getElementById("controlComparisonCanvas"),
  forecastNow: document.getElementById("forecastNow"),
  forecast100: document.getElementById("forecast100"),
  forecast250: document.getElementById("forecast250"),
  forecast500: document.getElementById("forecast500"),
  forecastInterval: document.getElementById("forecastInterval"),
  forecastQuality: document.getElementById("forecastQuality"),
  forecastCaption: document.getElementById("forecastCaption"),
  physicsDamping: document.getElementById("physicsDamping"),
  physicsDrift: document.getElementById("physicsDrift"),
  rayleighValue: document.getElementById("rayleighValue"),
  rayleighText: document.getElementById("rayleighText"),
  sensorPressure: document.getElementById("sensorPressure"),
  sensorInjector: document.getElementById("sensorInjector"),
  sensorThermal: document.getElementById("sensorThermal"),
  sensorStructural: document.getElementById("sensorStructural"),
  fusionScore: document.getElementById("fusionScore"),
  fusionText: document.getElementById("fusionText"),
  comparisonNoPeak: document.getElementById("comparisonNoPeak"),
  comparisonThresholdPeak: document.getElementById("comparisonThresholdPeak"),
  comparisonPredictivePeak: document.getElementById("comparisonPredictivePeak"),
  comparisonLead: document.getElementById("comparisonLead"),
  comparisonCaption: document.getElementById("comparisonCaption"),
  validationMethod: document.getElementById("validationMethod"),
  validationFolds: document.getElementById("validationFolds"),
  validationMae: document.getElementById("validationMae"),
  validationF1: document.getElementById("validationF1"),
  validationFalseAlarms: document.getElementById("validationFalseAlarms"),
  validationCaveat: document.getElementById("validationCaveat"),
  twinLayerTitle: document.getElementById("twinLayerTitle"),
  twinLayerDetail: document.getElementById("twinLayerDetail"),
  twinLayerSource: document.getElementById("twinLayerSource"),
  systemLayerScope: document.getElementById("systemLayerScope"),
  overviewMode: document.getElementById("overviewMode"),
  overviewAction: document.getElementById("overviewAction"),
  overviewModel: document.getElementById("overviewModel"),
  trainingFiles: document.getElementById("trainingFiles"),
  trainingWindows: document.getElementById("trainingWindows"),
  trainingMae: document.getElementById("trainingMae"),
  trainingHead: document.getElementById("trainingHead"),
  trainingModelName: document.getElementById("trainingModelName"),
  trainingModelMeta: document.getElementById("trainingModelMeta"),
  systemChamber: document.getElementById("systemChamber"),
  systemPressure: document.getElementById("systemPressure"),
  systemAction: document.getElementById("systemAction"),
  systemMode: document.getElementById("systemMode"),
  systemRisk: document.getElementById("systemRisk"),
  systemTrim: document.getElementById("systemTrim"),
  runToggle: document.getElementById("runToggle"),
  runIcon: document.getElementById("runIcon"),
  sensitivity: document.getElementById("sensitivity"),
  sensitivityValue: document.getElementById("sensitivityValue"),
  authority: document.getElementById("authority"),
  authorityValue: document.getElementById("authorityValue"),
  armedToggle: document.getElementById("armedToggle"),
  barL2: document.getElementById("barL2"),
  barT1: document.getElementById("barT1"),
  barT2: document.getElementById("barT2"),
  engineReset: document.getElementById("engineReset"),
  transparentReset: document.getElementById("transparentReset"),
  engineViewReadout: document.getElementById("engineViewReadout"),
  transparentViewReadout: document.getElementById("transparentViewReadout"),
  transparentRisk: document.getElementById("transparentRisk"),
  transparentMode: document.getElementById("transparentMode"),
  transparentTrim: document.getElementById("transparentTrim"),
  transparentAction: document.getElementById("transparentAction"),
};

const ctx = {
  waterfall: els.waterfall.getContext("2d"),
  waveform: els.waveform.getContext("2d"),
  trend: els.trend.getContext("2d"),
  engine: els.engine.getContext("2d"),
  transparentEngine: null,
  forecast: els.forecastCanvas?.getContext("2d") ?? null,
  controlComparison: els.controlComparisonCanvas?.getContext("2d") ?? null,
};

const state = {
  running: false,
  replayReady: false,
  scenario: "nominal",
  scenarioStartedAt: 0,
  time: 0,
  frame: 0,
  packets: 0,
  resonanceAmp: 0.1,
  controlTrim: 0,
  risk: 0.18,
  dominant: modes[0],
  previousModeEnergy: 0.18,
  previousModelRms: 0,
  previousDisplayFrequency: modes[0].freq,
  edgeModel: null,
  inferenceMs: null,
  externalFrame: null,
  replayRows: [],
  replayIndex: 0,
  replayHoldTicks: 0,
  replayFrame: null,
  replayAdvanced: false,
  replayPacket: 0,
  logRows: [],
  waveform: new Array(blockSize).fill(0),
  trend: [],
  heatRows: [],
  burstLevel: 0,
  burstMode: 0,
  nextBurstAt: 1.2,
  frequencyWalk: 0,
  physicsLayer: "acoustic",
  research: {
    forecast: null,
    uncertainty: null,
    sensors: null,
    controlComparison: null,
  },
  telemetry: {
    pressure: 9.705,
    mixture: 5.92,
    injectorDp: 1.42,
    sampleRate: 48,
    margin: 92,
    sensorBias: 0,
  },
  engineView: {
    yaw: 0.35,
    pitch: 0.14,
    zoom: 1,
    dragging: false,
    lastX: 0,
    lastY: 0,
  },
  engineCad: {
    ready: false,
    loading: false,
    failed: false,
    api: null,
    transparentRenderer: null,
    blueprintRenderer: null,
  },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function seededNoise() {
  return Math.random() - 0.5;
}

function randomWalk(current, target, noise, pull, min, max) {
  return clamp(current + (target - current) * pull + seededNoise() * noise, min, max);
}

function closestMode(frequencyHz) {
  if (!Number.isFinite(frequencyHz)) return modes[0];
  return modes.reduce((best, mode) => (
    Math.abs(mode.freq - frequencyHz) < Math.abs(best.freq - frequencyHz) ? mode : best
  ), modes[0]);
}

function nextReplayFrame() {
  state.replayAdvanced = false;
  if (!state.replayReady || !state.replayRows.length) return null;

  if (!state.replayFrame || state.replayHoldTicks <= 0) {
    const sourceFrame = state.replayRows[state.replayIndex % state.replayRows.length];
    state.replayIndex += 1;
    state.replayPacket += 1;
    state.replayHoldTicks = Number(els.replayHold.value);
    state.replayFrame = { ...sourceFrame, packet: state.replayPacket };
    state.replayAdvanced = true;
  } else {
    state.replayHoldTicks -= 1;
  }

  return state.replayFrame;
}

function resizeCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function setScenario(nextScenario) {
  state.scenario = nextScenario;
  state.scenarioStartedAt = state.time;
  state.heatRows = [];
  document.querySelectorAll("[data-scenario]").forEach((button) => {
    button.classList.toggle("active", button.dataset.scenario === nextScenario);
  });
}

function scenarioAge() {
  return state.time - state.scenarioStartedAt;
}

function estimateReplayDrive(frame) {
  if (!frame) return 0.1;

  const pressureLoad = Number.isFinite(frame.pressure) ? clamp((frame.pressure - 9.68) / 0.28, 0, 1) : 0;
  const injectorLoad = Number.isFinite(frame.injectorDp) ? clamp((frame.injectorDp - 1.39) / 0.30, 0, 1) : 0;
  const mixtureLoad = Number.isFinite(frame.mixture) ? clamp(Math.abs(frame.mixture - 5.92) / 0.13, 0, 1) : 0;
  const growthLoad = Number.isFinite(frame.growth) ? clamp(Math.max(0, frame.growth) / 0.22, 0, 1) : 0;
  const mode = closestMode(frame.frequencyHz);
  const modalLoad = mode.key === "T2" ? 0.12 : mode.key === "T1" ? 0.06 : 0;

  return clamp(
    0.08 +
      pressureLoad * 0.32 +
      injectorLoad * 0.3 +
      mixtureLoad * 0.18 +
      growthLoad * 0.28 +
      modalLoad,
    0.07,
    1.08,
  );
}

function advanceLiveProcess() {
  if (state.externalFrame) {
    const frame = state.externalFrame;
    const sourceMode = closestMode(frame.frequencyHz);
    state.burstMode = modes.findIndex((mode) => mode.key === sourceMode.key);
    state.burstLevel = clamp(estimateReplayDrive(frame) * 0.58, 0, 0.92);
    state.frequencyWalk = randomWalk(state.frequencyWalk, (frame.frequencyHz ?? sourceMode.freq) - sourceMode.freq, 8, 0.22, -95, 95);
    state.telemetry.pressure = Number.isFinite(frame.pressure) ? frame.pressure : state.telemetry.pressure;
    state.telemetry.mixture = Number.isFinite(frame.mixture) ? frame.mixture : state.telemetry.mixture;
    state.telemetry.injectorDp = Number.isFinite(frame.injectorDp) ? frame.injectorDp : state.telemetry.injectorDp;
    state.telemetry.sampleRate = Number.isFinite(frame.sampleRate) ? frame.sampleRate : state.telemetry.sampleRate;
    state.telemetry.sensorBias = randomWalk(state.telemetry.sensorBias, 0, 0.012, 0.08, -0.04, 0.04);
    return;
  }

  if (state.scenario === "nominal" && state.time >= state.nextBurstAt) {
    state.burstLevel = 0.35 + Math.random() * 0.55;
    state.burstMode = Math.floor(Math.random() * modes.length);
    state.nextBurstAt = state.time + 1.1 + Math.random() * 4.2;
  }

  state.burstLevel *= 0.82 + Math.random() * 0.08;
  if (state.burstLevel < 0.015) state.burstLevel = 0;

  state.frequencyWalk = clamp(state.frequencyWalk * 0.94 + seededNoise() * 9, -65, 65);
  state.telemetry.sensorBias = randomWalk(state.telemetry.sensorBias, 0, 0.018, 0.035, -0.08, 0.08);

  const scenarioLoad =
    state.scenario === "nominal" ? 0 :
    state.scenario === "onset" ? 0.06 :
    state.scenario === "suppress" ? 0.08 :
    0.14;

  state.telemetry.pressure = randomWalk(
    state.telemetry.pressure,
    9.68 + state.resonanceAmp * 0.28 + scenarioLoad + Math.abs(state.controlTrim) * 0.03,
    0.026,
    0.18,
    9.52,
    10.12,
  );
  state.telemetry.mixture = randomWalk(
    state.telemetry.mixture,
    5.92 + state.controlTrim + scenarioLoad * 0.25,
    0.012,
    0.14,
    5.68,
    6.08,
  );
  state.telemetry.injectorDp = randomWalk(
    state.telemetry.injectorDp,
    1.39 + state.risk * 0.13 + scenarioLoad * 0.4,
    0.019,
    0.16,
    1.22,
    1.78,
  );
  state.telemetry.sampleRate = 48;
}

function generateSamples() {
  advanceLiveProcess();
  const samples = new Array(blockSize);
  const scenario = scenarios[state.scenario];
  const age = scenarioAge();
  const mode = state.externalFrame?.frequencyHz ? closestMode(state.externalFrame.frequencyHz) : modes[scenario.modeIndex];
  const authority = Number(els.authority.value) / 100;
  const armed = els.armedToggle.checked;
  const burst = state.externalFrame ? state.burstLevel : state.scenario === "nominal" ? state.burstLevel : 0;
  const correctionRelief = armed ? Math.abs(state.controlTrim) * (2.2 + authority * 2.1) : 0;
  const replayTarget =
    state.externalFrame
      ? estimateReplayDrive(state.externalFrame)
      : scenario.target(age) + scenario.drive;
  const target = clamp(replayTarget + burst * 0.15 - correctionRelief + seededNoise() * 0.018, 0.07, 1.08);

  state.resonanceAmp += (target - state.resonanceAmp) * 0.075;

  for (let i = 0; i < blockSize; i += 1) {
    const t = state.time + i / sampleRate;
    const broadband = (0.085 + burst * 0.035) * seededNoise() + 0.035 * seededNoise();
    const pumpTone = (0.045 + burst * 0.024) * Math.sin(2 * Math.PI * (185 + state.frequencyWalk * 0.12) * t);
    const modalField =
      state.scenario === "nominal"
        ? modes.reduce((sum, nominalMode, index) => {
          const phase = state.frame * (0.006 + index * 0.002) + index * 1.7;
          const burstHit = state.burstMode === index ? burst * 0.08 : burst * 0.018;
          const amp = state.resonanceAmp * (0.14 + index * 0.022) + burstHit + seededNoise() * 0.004;
          const driftedFreq = nominalMode.freq + state.frequencyWalk + seededNoise() * 12;
          return sum + amp * Math.sin(2 * Math.PI * driftedFreq * t + phase);
        }, 0)
        : state.resonanceAmp *
          Math.sin(2 * Math.PI * (mode.freq + state.frequencyWalk * 0.5) * t + 0.25 * seededNoise());
    const harmonic =
      state.scenario === "nominal"
        ? 0.018 * Math.sin(2 * Math.PI * mode.freq * 2 * t)
        : state.resonanceAmp * 0.28 * Math.sin(2 * Math.PI * mode.freq * 2 * t);
    const sideband =
      state.scenario === "nominal"
        ? 0.014 * Math.sin(2 * Math.PI * (mode.freq + 74) * t)
        : state.resonanceAmp * 0.18 * Math.sin(2 * Math.PI * (mode.freq + 74) * t);
    const valveDither = Math.abs(state.controlTrim) * 0.05 * Math.sin(2 * Math.PI * 640 * t);
    samples[i] = broadband + pumpTone + modalField + harmonic + sideband + valveDither;
  }

  state.waveform = samples;
  state.time += frameMs / 1000;
  state.packets += 1;
  return samples;
}

function goertzel(samples, frequency) {
  const omega = (2 * Math.PI * frequency) / sampleRate;
  const coeff = 2 * Math.cos(omega);
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;

  for (let i = 0; i < samples.length; i += 1) {
    const windowed = samples[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (samples.length - 1)));
    s0 = windowed + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }

  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  return power / samples.length;
}

function computeSpectrum(samples) {
  const spectrum = [];
  for (let i = 0; i < spectrumBins; i += 1) {
    const frequency = minFreq + (i / (spectrumBins - 1)) * (maxFreq - minFreq);
    const energy = Math.log10(1 + goertzel(samples, frequency) * 12);
    spectrum.push({
      frequency,
      energy: clamp(energy, 0, 1),
    });
  }
  return spectrum;
}

function alignSpectrumWithDecision(spectrum, analysis) {
  const targetFrequency = Number.isFinite(state.externalFrame?.frequencyHz)
    ? state.externalFrame.frequencyHz
    : analysis.dominant.freq;
  const risk = clamp(analysis.risk, 0, 1);
  const sigma = risk > 0.72 ? 95 : risk > 0.42 ? 75 : 55;
  const primaryBoost = risk < 0.18 ? 0.08 + risk * 0.35 : 0.18 + risk * 0.95;
  const harmonicFrequency = targetFrequency * 2;
  const harmonicBoost = risk > 0.42 ? primaryBoost * 0.36 : primaryBoost * 0.14;

  return spectrum.map((item) => {
    const primaryDistance = (item.frequency - targetFrequency) / sigma;
    const primaryBand = Math.exp(-0.5 * primaryDistance * primaryDistance) * primaryBoost;
    const harmonicDistance = (item.frequency - harmonicFrequency) / (sigma * 1.25);
    const harmonicBand =
      harmonicFrequency <= maxFreq ? Math.exp(-0.5 * harmonicDistance * harmonicDistance) * harmonicBoost : 0;
    const backgroundLift = risk > 0.72 ? 0.08 : risk > 0.42 ? 0.045 : 0.015;

    return {
      ...item,
      energy: clamp(Math.max(item.energy, primaryBand, harmonicBand) + backgroundLift * seededNoise(), 0, 1),
    };
  });
}

function analyze(samples, spectrum) {
  const sensitivity = Number(els.sensitivity.value) / 100;
  const modeScores = modes.map((mode) => {
    const direct = Math.log10(1 + goertzel(samples, mode.freq) * 0.85);
    const harmonic = Math.log10(1 + goertzel(samples, mode.freq * 2) * 0.45);
    const sidebandA = Math.log10(1 + goertzel(samples, mode.freq + 74) * 0.55);
    const score = clamp(direct * 0.72 + harmonic * 0.16 + sidebandA * 0.12, 0, 1.35);
    return { ...mode, score };
  });

  const dominant = modeScores.reduce((best, mode) => (mode.score > best.score ? mode : best), modeScores[0]);
  const growth = dominant.score - state.previousModeEnergy;
  state.previousModeEnergy = dominant.score;

  const spectralConcentration = dominant.score / (0.18 + spectrum.reduce((sum, item) => sum + item.energy, 0) / spectrum.length);
  const rawRisk =
    Math.max(0, dominant.score - 0.2) * 1.05 +
    Math.max(0, state.resonanceAmp - 0.16) * 2.25 +
    Math.max(0, growth) * 1.9 +
    Math.max(0, spectralConcentration - 1.25) * 0.12 +
    (sensitivity - 0.55) * 0.42 +
    Math.abs(seededNoise()) * 0.035;

  const risk = clamp(rawRisk, 0.02, 0.99);
  state.risk += (risk - state.risk) * 0.38;
  state.dominant = dominant;

  return { risk: state.risk, growth, modeScores, dominant };
}

function extractEdgeModelFeatures(samples) {
  const meanPressure = Number.isFinite(state.externalFrame?.pressure)
    ? state.externalFrame.pressure
    : Number.isFinite(state.telemetry?.pressure)
      ? state.telemetry.pressure
      : samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const avgSignal = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const centered = samples.map((value) => value - avgSignal);
  const acousticRms = Math.sqrt(centered.reduce((sum, value) => sum + value * value, 0) / centered.length);
  const peakToPeak = Math.max(...samples) - Math.min(...samples);
  const absSlope =
    samples.slice(1).reduce((sum, value, index) => sum + Math.abs(value - samples[index]), 0) /
    Math.max(1, samples.length - 1);
  const growth = acousticRms - state.previousModelRms;
  state.previousModelRms = acousticRms;

  const trainedModeEnergies = modes.map((mode) => {
    const direct = Math.log10(1 + goertzel(centered, mode.freq));
    const harmonic = Math.log10(1 + goertzel(centered, mode.freq * 2) * 0.45);
    const sideband = Math.log10(1 + goertzel(centered, mode.freq + 75) * 0.55);
    return direct * 0.74 + harmonic * 0.16 + sideband * 0.1;
  });
  const maxModeEnergy = Math.max(...trainedModeEnergies);
  const averageModeEnergy =
    trainedModeEnergies.reduce((sum, value) => sum + value, 0) / Math.max(1, trainedModeEnergies.length);

  return {
    raw: {
      meanPressure,
      acousticRms,
      peakToPeak,
      absSlope,
      growth,
      concentration: maxModeEnergy / Math.max(averageModeEnergy, 1e-6),
      l2Energy: trainedModeEnergies[0],
      t1Energy: trainedModeEnergies[1],
      t2Energy: trainedModeEnergies[2],
    },
    trainedModeEnergies,
  };
}

function runEdgeModel(samples, fallbackAnalysis) {
  const model = state.edgeModel;
  if (!model?.featureKeys?.length || !model?.riskHead) {
    return { ...fallbackAnalysis, modelRisk: fallbackAnalysis.risk, edgeFeatures: null, standardized: [] };
  }

  const extracted = extractEdgeModelFeatures(samples);
  const standardized = model.featureKeys.map((key) => {
    const meanValue = model.normalizer?.means?.[key] ?? 0;
    const stdValue = model.normalizer?.stds?.[key] || 1;
    return ((extracted.raw[key] ?? 0) - meanValue) / stdValue;
  });
  const modelRisk = predictEdgeRisk(model.riskHead, standardized);

  const modeScores = modes.map((mode, index) => {
    const energy = extracted.trainedModeEnergies[index];
    const gain = model.modeHead?.gains?.find((item) => item.key === mode.key);
    const trainedScore = gain ? (energy - gain.threshold) * gain.gain : energy;
    return {
      ...mode,
      score: clamp(modelRisk * 0.25 + trainedScore * 0.35 + energy * 0.55, 0.04, 1),
    };
  });
  const dominant = modeScores.reduce((best, mode) => (mode.score > best.score ? mode : best), modeScores[0]);

  state.risk += (modelRisk - state.risk) * 0.42;
  state.dominant = dominant;

  return {
    risk: state.risk,
    growth: extracted.raw.growth,
    modeScores,
    dominant,
    modelRisk,
    edgeFeatures: extracted.raw,
    standardized,
  };
}

function predictEdgeRisk(riskHead, standardized) {
  if (riskHead.type === "tiny-mlp-regression") {
    const hidden = riskHead.inputWeights.map((weights, hiddenIndex) => {
      const bias = riskHead.hiddenBias?.[hiddenIndex] ?? 0;
      const activation = bias + weights.reduce((sum, weight, index) => sum + weight * (standardized[index] ?? 0), 0);
      return Math.tanh(activation);
    });
    const output =
      (riskHead.outputBias ?? 0) +
      hidden.reduce((sum, value, index) => sum + value * (riskHead.outputWeights?.[index] ?? 0), 0);
    return clamp(1 / (1 + Math.exp(-output)), 0.02, 0.99);
  }

  if (riskHead.weights?.length) {
    return clamp(
      riskHead.weights[0] + standardized.reduce((sum, value, index) => sum + value * (riskHead.weights[index + 1] ?? 0), 0),
      0.02,
      0.99,
    );
  }

  return state.risk;
}

function meanOf(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function standardDeviation(values, average = meanOf(values)) {
  if (!values.length) return 0;
  return Math.sqrt(meanOf(values.map((value) => (value - average) ** 2)));
}

function estimateModelUncertainty(risk, standardized) {
  const metadata = state.edgeModel?.uncertainty;
  const ensembleHeads = state.edgeModel?.riskEnsemble;
  const predictions = ensembleHeads?.length
    ? ensembleHeads.map((head) => predictEdgeRisk(head, standardized))
    : [risk];
  const ensembleSpread = standardDeviation(predictions);
  const averageDistance = meanOf(standardized.map((value) => Math.abs(value)));
  const coverage = clamp(1 - Math.max(0, averageDistance - 0.8) / 2.1, 0.12, 0.98);
  const baseSpread = metadata?.baseSpread ?? 0.1;
  const halfWidth = clamp(baseSpread * 0.42 + ensembleSpread * 1.25 + (1 - coverage) * 0.16, 0.035, 0.34);
  const quality = coverage > 0.74
    ? "Feature envelope aligned with available training windows"
    : coverage > 0.45
      ? "Feature envelope is partially extrapolative"
      : "Feature envelope is weakly represented by available training data";

  return {
    lower: clamp(risk - halfWidth, 0.02, 0.99),
    upper: clamp(risk + halfWidth, 0.02, 0.99),
    halfWidth,
    ensembleSpread,
    coverage,
    quality,
  };
}

function predictTemporalRisk(head, rawFeatures, fallbackRisk) {
  if (!head?.weights?.length) return fallbackRisk;
  const predicted = head.intercept + rawFeatures.reduce(
    (sum, value, index) => sum + (head.weights[index] ?? 0) * ((value - (head.means?.[index] ?? 0)) / (head.stds?.[index] || 1)),
    0,
  );
  return clamp(predicted, 0.02, 0.99);
}

function forecastInstability(analysis, displayFreq) {
  const features = analysis.edgeFeatures || {};
  const currentRisk = clamp(analysis.risk, 0.02, 0.99);
  const previousRisk = state.research.forecast?.points?.[0]?.risk ?? currentRisk;
  const dominantEnergy = Math.max(features.l2Energy ?? 0, features.t1Energy ?? 0, features.t2Energy ?? 0);
  const driftKHz = (displayFreq - state.previousDisplayFrequency) / 1000;
  const raw = [
    currentRisk,
    previousRisk,
    features.growth ?? analysis.growth ?? 0,
    features.concentration ?? 1,
    dominantEnergy,
    driftKHz,
  ];
  const head = state.edgeModel?.forecastHead;
  const oneStep = predictTemporalRisk(head, raw, currentRisk + Math.max(0, analysis.growth) * 0.16);
  const trend = clamp(oneStep - currentRisk, -0.24, 0.24);
  const next = (horizonScale) => clamp(
    currentRisk + trend * horizonScale + Math.max(0, analysis.growth) * (0.08 * horizonScale),
    0.02,
    0.99,
  );
  const points = [
    { ms: 0, risk: currentRisk },
    { ms: 100, risk: next(0.72) },
    { ms: 250, risk: next(1.28) },
    { ms: 500, risk: next(1.9) },
  ];
  return {
    points,
    trend,
    oneStep,
    description: head
      ? "Separate ridge baseline extrapolates the current weak-label risk state across illustrative SIL horizons."
      : "Forecast head unavailable; the display is using a local trend fallback.",
  };
}

function deriveSensorFusion(analysis, pressure, injectorDeltaP) {
  const frame = state.externalFrame || {};
  const proxyOrigin = /proxy|derived|synthetic/i.test(String(frame.sensorOrigin || ""));
  const hasTemperatureData = Number.isFinite(frame.temperatureK);
  const hasAccelerationData = Number.isFinite(frame.accelerationG);
  const hasHeatReleaseData = Number.isFinite(frame.heatReleaseProxy);
  const hasTemperature = hasTemperatureData && !proxyOrigin;
  const hasAcceleration = hasAccelerationData && !proxyOrigin;
  const hasHeatRelease = hasHeatReleaseData && !proxyOrigin;
  const temperature = hasTemperatureData ? frame.temperatureK : 2870 + analysis.risk * 520;
  const acceleration = hasAccelerationData
    ? frame.accelerationG
    : 0.015 + analysis.risk * 0.82 + Math.abs(analysis.growth) * 0.12;
  const heatRelease = hasHeatReleaseData ? frame.heatReleaseProxy : undefined;
  const rayleigh = Number.isFinite(frame.rayleighIndex) && !proxyOrigin ? frame.rayleighIndex : undefined;
  const independentCount = [hasTemperature, hasAcceleration, hasHeatRelease].filter(Boolean).length;
  const evidenceState = independentCount
    ? `${independentCount} optional channel${independentCount > 1 ? "s" : ""} supplied`
    : "Pressure and injector channels only; optional channels are derived proxies";
  const fusionAdjustment = independentCount
    ? clamp((Math.max(0, acceleration - 0.15) * 0.08) + (heatRelease ?? 0) * 0.05, 0, 0.16)
    : 0;

  return {
    pressure,
    injectorDeltaP,
    temperature,
    acceleration,
    heatRelease,
    rayleigh,
    hasTemperature,
    hasAcceleration,
    hasHeatRelease,
    proxyOrigin,
    independentCount,
    evidenceState,
    fusionRisk: clamp(analysis.risk + fusionAdjustment, 0.02, 0.99),
  };
}

function runPlantController(kind, drive, forecastRisk) {
  const samples = [];
  let amplitude = clamp(0.12 + drive * 0.35, 0.08, 0.72);
  let interventionAt = null;
  let peak = amplitude;

  for (let step = 0; step <= 80; step += 1) {
    const time = step * 0.05;
    const thresholdCondition = amplitude > 0.56;
    const predictiveCondition = forecastRisk > 0.46 || (forecastRisk > 0.36 && drive > 0.44);
    const active = kind === "threshold" ? thresholdCondition : kind === "predictive" ? predictiveCondition : false;
    const control = active ? (kind === "predictive" ? 0.62 : 0.49) : 0;
    if (active && interventionAt === null) interventionAt = time;

    const excitation = drive * (0.94 + 0.11 * Math.sin(time * 3.1));
    const growth = 0.78 * excitation * amplitude + 0.19 * excitation;
    const nonlinearDamping = 0.56 * amplitude * amplitude;
    const correctiveDamping = control * (0.78 + amplitude * 0.48);
    amplitude = clamp(amplitude + 0.05 * (growth - nonlinearDamping - correctiveDamping), 0.03, 1.2);
    peak = Math.max(peak, amplitude);
    samples.push({ time, amplitude, control });
  }

  return { samples, peak, interventionAt };
}

function simulateControlComparison(analysis, forecast) {
  const drive = clamp(analysis.risk * 0.88 + Math.max(0, analysis.growth) * 0.62 + 0.12, 0.12, 0.92);
  const noIntervention = runPlantController("none", drive, forecast.points[3].risk);
  const threshold = runPlantController("threshold", drive, forecast.points[3].risk);
  const predictive = runPlantController("predictive", drive, forecast.points[3].risk);
  const lead = threshold.interventionAt !== null && predictive.interventionAt !== null
    ? Math.max(0, threshold.interventionAt - predictive.interventionAt)
    : 0;
  return { noIntervention, threshold, predictive, lead, drive };
}

function computeResearchState(analysis, pressure, injectorDeltaP, displayFreq) {
  const forecast = forecastInstability(analysis, displayFreq);
  const uncertainty = estimateModelUncertainty(analysis.risk, analysis.standardized || []);
  const sensors = deriveSensorFusion(analysis, pressure, injectorDeltaP);
  const controlComparison = simulateControlComparison(analysis, forecast);
  return { forecast, uncertainty, sensors, controlComparison };
}

function applyReplayAnalysis(analysis) {
  const frame = state.externalFrame;
  if (!frame) return analysis;

  const frequencyMode = Number.isFinite(frame.frequencyHz) ? closestMode(frame.frequencyHz) : analysis.dominant;
  const modeScores = analysis.modeScores.map((mode) => ({
    ...mode,
    score: mode.key === frequencyMode.key ? clamp(mode.score + 0.08, 0.04, 1) : mode.score,
  }));
  const dominant = modeScores.reduce((best, mode) => (mode.score > best.score ? mode : best), modeScores[0]);

  state.dominant = dominant;

  return {
    ...analysis,
    modeScores,
    dominant,
  };
}

function updateControl(analysis) {
  const authority = Number(els.authority.value) / 100;
  const armed = els.armedToggle.checked;
  const aborting = state.scenario === "abort";

  if (!armed || aborting) {
    state.controlTrim += (0 - state.controlTrim) * 0.08;
    return;
  }

  const targetTrim = analysis.risk > 0.45 ? -authority * clamp((analysis.risk - 0.38) * 3.0, 0, 1.08) : 0;
  state.controlTrim += (targetTrim - state.controlTrim) * 0.24;
}

function riskColor(risk) {
  if (risk > 0.72) return "#ef665f";
  if (risk > 0.46) return "#f1b84d";
  return "#63d98f";
}

function heatColor(value) {
  const v = clamp(value, 0, 1);
  const stops = [
    [8, 10, 9],
    [27, 60, 47],
    [45, 142, 124],
    [241, 184, 77],
    [239, 102, 95],
  ];
  const segment = Math.min(stops.length - 2, Math.floor(v * (stops.length - 1)));
  const local = v * (stops.length - 1) - segment;
  const a = stops[segment];
  const b = stops[segment + 1];
  const r = Math.round(a[0] + (b[0] - a[0]) * local);
  const g = Math.round(a[1] + (b[1] - a[1]) * local);
  const bl = Math.round(a[2] + (b[2] - a[2]) * local);
  return `rgb(${r}, ${g}, ${bl})`;
}

function spectrogramColor(value, alpha = 1) {
  const v = clamp(value, 0, 1);
  const stops = [
    [6, 6, 18],
    [31, 18, 72],
    [91, 30, 124],
    [176, 61, 91],
    [231, 103, 47],
    [247, 181, 72],
    [255, 246, 142],
  ];
  const segment = Math.min(stops.length - 2, Math.floor(v * (stops.length - 1)));
  const local = v * (stops.length - 1) - segment;
  const a = stops[segment];
  const b = stops[segment + 1];
  const r = Math.round(a[0] + (b[0] - a[0]) * local);
  const g = Math.round(a[1] + (b[1] - a[1]) * local);
  const bl = Math.round(a[2] + (b[2] - a[2]) * local);
  return `rgba(${r}, ${g}, ${bl}, ${alpha})`;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundedPath(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function drawEngineTwinLegacy({
  risk = state.risk,
  mode = state.dominant,
  pressure,
  displayFreq,
  trim = state.controlTrim,
  action = "IDLE",
} = {}) {
  const canvas = els.engine;
  if (!canvas) return;
  resizeCanvas(canvas);

  const context = ctx.engine;
  const { width, height } = canvas;
  const riskValue = clamp(risk, 0.02, 0.99);
  const color = riskColor(riskValue);
  const material = {
    injector: "#343b38",
    injectorAccent: "#aeb7b0",
    chamberShell: "#8b928c",
    chamberShellWarm: "#9b7657",
    chamberLiner: "#b87445",
    chamberLinerHot: "#d79a63",
    nozzle: "#1b1d1f",
    nozzleAccent: "#606b68",
    graphite: "#070807",
  };
  const freq = Number.isFinite(displayFreq) ? displayFreq : (mode?.freq ?? modes[0].freq);
  const frequencyRatio = clamp((freq - minFreq) / (maxFreq - minFreq), 0, 1);
  const pulse = 0.5 + Math.sin(state.time * 5.5) * 0.5;
  const phase = state.time * 0.7;

  context.clearRect(0, 0, width, height);
  const bg = context.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#070a09");
  bg.addColorStop(0.48, "#101815");
  bg.addColorStop(1, "#050706");
  context.fillStyle = bg;
  context.fillRect(0, 0, width, height);

  const floorY = height * 0.78;
  context.save();
  context.strokeStyle = "rgba(87, 217, 208, 0.08)";
  context.lineWidth = Math.max(1, width / 900);
  for (let i = 0; i < 8; i += 1) {
    const y = floorY + i * height * 0.035;
    context.beginPath();
    context.moveTo(width * 0.08, y);
    context.lineTo(width * 0.92, y + i * height * 0.018);
    context.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    const x = width * (0.12 + i * 0.095);
    context.beginPath();
    context.moveTo(width * 0.5, floorY - height * 0.08);
    context.lineTo(x, height * 0.96);
    context.stroke();
  }
  context.restore();

  const chamberX = width * 0.19;
  const chamberW = width * 0.48;
  const chamberY = height * 0.47;
  const chamberH = height * 0.36;
  const chamberR = chamberH * 0.5;
  const innerX = chamberX + chamberH * 0.23;
  const innerW = chamberW - chamberH * 0.42;
  const innerY = chamberY - chamberH * 0.23;
  const innerH = chamberH * 0.46;
  const nozzleX = chamberX + chamberW - chamberH * 0.03;
  const nozzleEndX = width * 0.86;
  const injectorX = width * 0.055;
  const injectorW = width * 0.11;
  const injectorH = chamberH * 1.12;
  const injectorY = chamberY - injectorH * 0.5;

  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.7)";
  context.shadowBlur = height * 0.06;
  context.shadowOffsetY = height * 0.035;
  roundedPath(context, chamberX - chamberH * 0.12, chamberY - chamberH * 0.56, chamberW + chamberH * 0.23, chamberH * 1.12, chamberR);
  context.fillStyle = "rgba(0, 0, 0, 0.45)";
  context.fill();
  context.restore();

  const nozzleGradient = context.createLinearGradient(nozzleX, chamberY, nozzleEndX, chamberY);
  nozzleGradient.addColorStop(0, "rgba(25, 55, 47, 0.96)");
  nozzleGradient.addColorStop(0.5, "rgba(7, 13, 11, 0.98)");
  nozzleGradient.addColorStop(1, "rgba(1, 3, 2, 0.98)");
  context.save();
  context.beginPath();
  context.moveTo(nozzleX, chamberY - chamberH * 0.35);
  context.lineTo(nozzleEndX, chamberY - chamberH * 0.55);
  context.lineTo(nozzleEndX, chamberY + chamberH * 0.55);
  context.lineTo(nozzleX, chamberY + chamberH * 0.35);
  context.closePath();
  context.fillStyle = nozzleGradient;
  context.fill();
  context.strokeStyle = "rgba(87, 217, 208, 0.36)";
  context.lineWidth = Math.max(2, width / 520);
  context.stroke();
  context.shadowColor = "rgba(87, 217, 208, 0.18)";
  context.shadowBlur = height * 0.04;
  context.beginPath();
  context.ellipse(nozzleEndX - chamberH * 0.05, chamberY, chamberH * 0.08, chamberH * 0.55, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();

  context.save();
  context.shadowColor = rgba(color, 0.16 + riskValue * 0.2);
  context.shadowBlur = height * (0.04 + riskValue * 0.05);
  roundedPath(context, chamberX, chamberY - chamberH * 0.5, chamberW, chamberH, chamberR);
  const shellGradient = context.createLinearGradient(chamberX, chamberY - chamberH * 0.5, chamberX, chamberY + chamberH * 0.5);
  shellGradient.addColorStop(0, "rgba(185, 214, 197, 0.26)");
  shellGradient.addColorStop(0.16, "rgba(43, 65, 57, 0.86)");
  shellGradient.addColorStop(0.5, "rgba(8, 14, 11, 0.92)");
  shellGradient.addColorStop(0.84, "rgba(2, 4, 3, 0.98)");
  shellGradient.addColorStop(1, "rgba(110, 140, 126, 0.18)");
  context.fillStyle = shellGradient;
  context.fill();
  context.strokeStyle = rgba(color, 0.5);
  context.lineWidth = Math.max(2, width / 520);
  context.stroke();
  context.restore();

  context.save();
  roundedPath(context, innerX, innerY, innerW, innerH, innerH * 0.5);
  context.clip();
  const heatGradient = context.createLinearGradient(innerX, 0, innerX + innerW, 0);
  heatGradient.addColorStop(0, riskValue > 0.72 ? "rgba(239, 102, 95, 0.56)" : "rgba(87, 217, 208, 0.24)");
  heatGradient.addColorStop(0.33, riskValue > 0.46 ? "rgba(241, 184, 77, 0.62)" : "rgba(87, 217, 208, 0.38)");
  heatGradient.addColorStop(0.55, rgba(color, 0.74));
  heatGradient.addColorStop(0.78, riskValue > 0.72 ? "rgba(239, 102, 95, 0.38)" : "rgba(99, 217, 143, 0.38)");
  heatGradient.addColorStop(1, "rgba(22, 38, 28, 0.65)");
  context.fillStyle = heatGradient;
  context.fillRect(innerX, innerY, innerW, innerH);

  const hotspotX = innerX + innerW * frequencyRatio;
  const hotRadius = innerH * (0.85 + riskValue * 0.85);
  const hotspot = context.createRadialGradient(hotspotX, chamberY, innerH * 0.05, hotspotX, chamberY, hotRadius);
  hotspot.addColorStop(0, rgba(color, 0.92));
  hotspot.addColorStop(0.38, rgba(color, 0.42));
  hotspot.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = hotspot;
  context.fillRect(innerX, innerY - innerH, innerW, innerH * 3);

  context.globalAlpha = 0.28 + riskValue * 0.38;
  context.strokeStyle = riskValue > 0.72 ? "rgba(255, 236, 174, 0.62)" : rgba(color, 0.62);
  context.lineWidth = Math.max(2, width / 650);
  for (let ring = -2; ring <= 2; ring += 1) {
    const offset = ring * innerW * 0.075 + Math.sin(state.time * 3 + ring) * innerW * 0.006;
    context.beginPath();
    context.ellipse(hotspotX + offset, chamberY, innerH * (0.18 + riskValue * 0.22), innerH * 0.92, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  context.save();
  roundedPath(context, chamberX + chamberH * 0.08, chamberY - chamberH * 0.43, chamberW - chamberH * 0.16, chamberH * 0.86, chamberR);
  context.strokeStyle = "rgba(255, 255, 255, 0.08)";
  context.lineWidth = Math.max(1, width / 900);
  context.stroke();
  for (let i = 0; i < 11; i += 1) {
    const x = chamberX + chamberW * (0.08 + i * 0.084);
    context.strokeStyle = i % 2 ? "rgba(255, 255, 255, 0.045)" : "rgba(87, 217, 208, 0.055)";
    context.beginPath();
    context.moveTo(x, chamberY - chamberH * 0.43);
    context.lineTo(x + Math.sin(i + phase) * width * 0.002, chamberY + chamberH * 0.43);
    context.stroke();
  }
  context.restore();

  context.save();
  context.strokeStyle = rgba(color, 0.5 + riskValue * 0.25);
  context.lineWidth = Math.max(2, width / 700);
  context.beginPath();
  for (let i = 0; i <= 120; i += 1) {
    const x = innerX + (innerW * i) / 120;
    const envelope = Math.sin((i / 120) * Math.PI);
    const y = chamberY + Math.sin(i * 0.42 + state.time * 8.5) * innerH * 0.28 * envelope * riskValue;
    if (i === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
  context.restore();

  context.save();
  roundedPath(context, injectorX, injectorY, injectorW, injectorH, injectorH * 0.12);
  const injectorGradient = context.createLinearGradient(injectorX, injectorY, injectorX + injectorW, injectorY);
  injectorGradient.addColorStop(0, "rgba(6, 11, 9, 0.96)");
  injectorGradient.addColorStop(0.55, "rgba(19, 46, 42, 0.92)");
  injectorGradient.addColorStop(1, "rgba(2, 4, 3, 0.98)");
  context.fillStyle = injectorGradient;
  context.fill();
  context.strokeStyle = "rgba(87, 217, 208, 0.5)";
  context.lineWidth = Math.max(2, width / 620);
  context.stroke();
  context.beginPath();
  context.ellipse(injectorX + injectorW * 0.86, chamberY, injectorW * 0.13, injectorH * 0.44, 0, 0, Math.PI * 2);
  context.fillStyle = "rgba(0, 0, 0, 0.72)";
  context.fill();
  context.strokeStyle = "rgba(87, 217, 208, 0.35)";
  context.stroke();

  const holes = [
    [0.24, 0.28], [0.48, 0.28], [0.68, 0.28],
    [0.36, 0.5], [0.58, 0.5],
    [0.24, 0.72], [0.48, 0.72], [0.68, 0.72],
  ];
  holes.forEach(([hx, hy]) => {
    context.beginPath();
    context.arc(injectorX + injectorW * hx, injectorY + injectorH * hy, Math.max(4, width / 180), 0, Math.PI * 2);
    context.fillStyle = "rgba(87, 217, 208, 0.58)";
    context.fill();
  });
  context.restore();

  context.save();
  context.strokeStyle = "rgba(87, 217, 208, 0.48)";
  context.lineWidth = Math.max(2, width / 760);
  context.setLineDash([width * 0.01, width * 0.01]);
  context.beginPath();
  context.moveTo(injectorX + injectorW, chamberY);
  context.lineTo(chamberX, chamberY);
  context.stroke();
  context.restore();

  context.save();
  context.shadowColor = rgba(color, 0.26 + riskValue * 0.25);
  context.shadowBlur = height * 0.06;
  const plume = context.createRadialGradient(nozzleEndX + width * 0.03, chamberY, height * 0.02, nozzleEndX + width * 0.12, chamberY, height * 0.18);
  plume.addColorStop(0, rgba(color, 0.28 + riskValue * 0.28));
  plume.addColorStop(0.56, "rgba(87, 217, 208, 0.11)");
  plume.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = plume;
  context.beginPath();
  context.ellipse(nozzleEndX + width * 0.08, chamberY, width * 0.11, chamberH * 0.5, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const sensorX = chamberX + chamberW * 0.5;
  const sensorY = chamberY + chamberH * 0.72;
  context.save();
  context.strokeStyle = "rgba(87, 217, 208, 0.5)";
  context.lineWidth = Math.max(2, width / 720);
  context.beginPath();
  context.moveTo(sensorX, chamberY + chamberH * 0.5);
  context.lineTo(sensorX, sensorY - height * 0.035);
  context.stroke();
  context.beginPath();
  context.arc(sensorX, sensorY, Math.max(8, width / 120), 0, Math.PI * 2);
  context.fillStyle = "#070a09";
  context.fill();
  context.strokeStyle = "#57d9d0";
  context.stroke();
  context.restore();

  const fontScale = Math.max(1, width / 1100);
  context.save();
  context.fillStyle = "rgba(240, 245, 239, 0.82)";
  context.textAlign = "center";
  context.font = `800 ${Math.round(13 * fontScale)}px system-ui`;
  context.fillText("INJECTOR FACE", injectorX + injectorW * 0.5, injectorY + injectorH + height * 0.055);
  context.fillText("NOZZLE", (nozzleX + nozzleEndX) * 0.5, chamberY + chamberH * 0.06);
  context.fillText("PIEZO PRESSURE SENSOR", sensorX, sensorY + height * 0.075);

  context.fillStyle = "rgba(158, 170, 159, 0.9)";
  context.font = `850 ${Math.round(12 * fontScale)}px system-ui`;
  context.fillText("COMBUSTION CHAMBER CUTAWAY", chamberX + chamberW * 0.5, chamberY - chamberH * 0.08);
  context.fillStyle = "#f0f5ef";
  context.font = `900 ${Math.round(25 * fontScale)}px system-ui`;
  context.fillText(Number.isFinite(pressure) ? `Pch ${pressure.toFixed(3)} MPa` : "Pch --", chamberX + chamberW * 0.5, chamberY + chamberH * 0.08);

  context.textAlign = "left";
  context.fillStyle = rgba(color, 0.96);
  context.font = `900 ${Math.round(14 * fontScale)}px system-ui`;
  context.fillText(`${mode?.key ?? "--"} acoustic lobe`, hotspotX + width * 0.014, innerY - height * 0.03);
  context.fillStyle = "rgba(240, 245, 239, 0.86)";
  context.font = `800 ${Math.round(12 * fontScale)}px system-ui`;
  context.fillText(`${(freq / 1000).toFixed(3)} kHz | score ${Math.round(riskValue * 100)}/100 | ${action}`, width * 0.045, height * 0.09);
  context.fillText(`dO/F ${trim.toFixed(3)}`, width * 0.045, height * 0.14);
  context.restore();
}

function updateEngineViewReadout() {
  const yaw = Math.round((state.engineView.yaw * 180) / Math.PI);
  const pitch = Math.round((state.engineView.pitch * 180) / Math.PI);
  const zoom = Math.round(state.engineView.zoom * 100);
  const label = `Yaw ${yaw} | Pitch ${pitch} | Zoom ${zoom}%`;
  [els.engineViewReadout, els.transparentViewReadout, document.getElementById("blueprintViewReadout")].forEach((readout) => {
    if (readout) readout.textContent = label;
  });
}

function resetEngineView() {
  state.engineView.yaw = 0.35;
  state.engineView.pitch = 0.14;
  state.engineView.zoom = 1;
  updateEngineViewReadout();
  drawEngineTwin();
  drawTransparentEngineTwin();
}

function shadedRgba(hex, light, alpha) {
  const { r, g, b } = hexToRgb(hex);
  const level = clamp(light, 0.18, 1.45);
  return `rgba(${Math.min(255, Math.round(r * level))}, ${Math.min(255, Math.round(g * level))}, ${Math.min(255, Math.round(b * level))}, ${alpha})`;
}

function buildEngineCamera(width, height) {
  const view = state.engineView;
  const scale = Math.min(width / 6.8, height / 3.15) * view.zoom;
  return {
    yaw: view.yaw,
    pitch: view.pitch,
    cosY: Math.cos(view.yaw),
    sinY: Math.sin(view.yaw),
    cosP: Math.cos(view.pitch),
    sinP: Math.sin(view.pitch),
    scale,
    cx: width * 0.48,
    cy: height * 0.49,
    focal: 5.2,
  };
}

function rotate3d(point, camera) {
  const x1 = point.x * camera.cosY - point.z * camera.sinY;
  const z1 = point.x * camera.sinY + point.z * camera.cosY;
  const y1 = point.y * camera.cosP - z1 * camera.sinP;
  const z2 = point.y * camera.sinP + z1 * camera.cosP;
  return { x: x1, y: y1, z: z2 };
}

function project3d(point, camera) {
  const rotated = rotate3d(point, camera);
  const perspective = camera.focal / Math.max(1.2, camera.focal + rotated.z * 0.42);
  return {
    x: camera.cx + rotated.x * camera.scale * perspective,
    y: camera.cy + rotated.y * camera.scale * perspective,
    z: rotated.z,
    k: perspective,
  };
}

function projectedPath(context, points, camera) {
  points.forEach((point, index) => {
    const projected = project3d(point, camera);
    if (index === 0) context.moveTo(projected.x, projected.y);
    else context.lineTo(projected.x, projected.y);
  });
}

function projectedDepth(points, camera) {
  return points.reduce((sum, point) => sum + rotate3d(point, camera).z, 0) / points.length;
}

function drawProjectedPolygon(context, points, camera, fillStyle, strokeStyle, lineWidth = 1) {
  context.beginPath();
  projectedPath(context, points, camera);
  context.closePath();
  if (fillStyle) {
    context.fillStyle = fillStyle;
    context.fill();
  }
  if (strokeStyle) {
    context.strokeStyle = strokeStyle;
    context.lineWidth = lineWidth;
    context.stroke();
  }
}

function drawProjectedPolyline(context, points, camera, strokeStyle, lineWidth = 1, close = false) {
  context.beginPath();
  projectedPath(context, points, camera);
  if (close) context.closePath();
  context.strokeStyle = strokeStyle;
  context.lineWidth = lineWidth;
  context.stroke();
}

function tubePoint(x, radius, theta) {
  return { x, y: Math.sin(theta) * radius, z: Math.cos(theta) * radius };
}

function makeTubePolygons({ x0, x1, r0, r1, segments = 28, baseColor = "#13241e", accentColor = "#57d9d0", alpha = 0.72, camera }) {
  const polygons = [];
  for (let i = 0; i < segments; i += 1) {
    const a = (Math.PI * 2 * i) / segments;
    const b = (Math.PI * 2 * (i + 1)) / segments;
    const mid = (a + b) * 0.5;
    const points = [
      tubePoint(x0, r0, a),
      tubePoint(x1, r1, a),
      tubePoint(x1, r1, b),
      tubePoint(x0, r0, b),
    ];
    const normal = rotate3d({ x: 0, y: Math.sin(mid), z: Math.cos(mid) }, camera);
    const facing = clamp((1 - normal.z) * 0.5, 0, 1);
    const topLight = clamp(-normal.y, 0, 1);
    const light = 0.42 + facing * 0.32 + topLight * 0.3;
    polygons.push({
      points,
      depth: projectedDepth(points, camera),
      fill: shadedRgba(baseColor, light, alpha),
      accent: shadedRgba(accentColor, 0.7 + facing * 0.4, 0.06 + facing * 0.12),
    });
  }
  return polygons;
}

function drawTube(context, camera, options) {
  const polygons = makeTubePolygons({ ...options, camera });
  polygons
    .sort((a, b) => b.depth - a.depth)
    .forEach((polygon) => {
      drawProjectedPolygon(context, polygon.points, camera, polygon.fill, "rgba(255, 255, 255, 0.018)");
      drawProjectedPolygon(context, polygon.points, camera, polygon.accent, null);
    });
}

function ringPoints(x, radius, segments = 72) {
  const points = [];
  for (let i = 0; i <= segments; i += 1) {
    const theta = (Math.PI * 2 * i) / segments;
    points.push(tubePoint(x, radius, theta));
  }
  return points;
}

function drawDisk(context, camera, x, radius, fillStyle, strokeStyle, lineWidth = 1) {
  const points = ringPoints(x, radius, 72);
  drawProjectedPolygon(context, points, camera, fillStyle, strokeStyle, lineWidth);
}

function draw3dLabel(context, text, point, camera, options = {}) {
  const projected = project3d(point, camera);
  context.save();
  context.fillStyle = options.color || "rgba(240, 245, 239, 0.86)";
  context.textAlign = options.align || "center";
  context.font = `${options.weight || 850} ${options.size || 14}px system-ui`;
  context.fillText(text, projected.x + (options.dx || 0), projected.y + (options.dy || 0));
  context.restore();
}

function drawProjectedPipe(context, camera, points, strokeStyle, lineWidth, glowStyle = null) {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  if (glowStyle) {
    context.shadowColor = glowStyle;
    context.shadowBlur = lineWidth * 2.2;
  }
  drawProjectedPolyline(context, points, camera, strokeStyle, lineWidth);
  context.restore();
}

function drawProjectedNode(context, camera, point, radius, fillStyle, strokeStyle, lineWidth = 1) {
  const projected = project3d(point, camera);
  context.save();
  context.beginPath();
  context.arc(projected.x, projected.y, Math.max(3, radius * camera.scale * projected.k), 0, Math.PI * 2);
  context.fillStyle = fillStyle;
  context.fill();
  if (strokeStyle) {
    context.strokeStyle = strokeStyle;
    context.lineWidth = lineWidth;
    context.stroke();
  }
  context.restore();
}

function drawFlangeBolts(context, camera, x, radius, boltRadius, material) {
  const boltAngles = [-2.45, -1.7, -0.95, -0.25, 0.42, 1.15, 1.92, 2.64];
  boltAngles.forEach((theta) => {
    drawProjectedNode(
      context,
      camera,
      tubePoint(x, radius, theta),
      boltRadius,
      "rgba(18, 20, 19, 0.94)",
      shadedRgba(material.injectorAccent, 0.95, 0.5),
      1,
    );
  });
}

function drawCombustionFlow(context, camera, risk, frequencyRatio, transparent) {
  const now = state.time * (3.2 + risk * 2.5);
  const alpha = (transparent ? 0.42 : 0.56) + risk * 0.22;
  const centerY = project3d({ x: -0.15, y: 0, z: -0.62 }, camera);
  const flowColor = risk > 0.72 ? "255, 91, 43" : risk > 0.42 ? "255, 151, 49" : "255, 194, 93";

  context.save();
  context.globalCompositeOperation = "screen";
  const core = context.createLinearGradient(centerY.x - camera.scale * 1.2, 0, centerY.x + camera.scale * 2.3, 0);
  core.addColorStop(0, `rgba(255, 82, 28, ${alpha * 0.36})`);
  core.addColorStop(0.12, `rgba(255, 174, 58, ${alpha * 0.76})`);
  core.addColorStop(0.48, `rgba(255, 218, 123, ${alpha * 0.82})`);
  core.addColorStop(0.78, `rgba(255, 137, 46, ${alpha * 0.58})`);
  core.addColorStop(1, "rgba(255, 87, 36, 0.02)");
  context.fillStyle = core;
  context.beginPath();
  context.ellipse(centerY.x + camera.scale * 0.28, centerY.y, camera.scale * 1.82, camera.scale * (0.20 + risk * 0.07), 0, 0, Math.PI * 2);
  context.fill();

  for (let i = 0; i < 5; i += 1) {
    const phase = (now * 0.48 + i / 5) % 1;
    const x = -1.72 + phase * 4.15;
    const wobble = Math.sin(now * 1.8 + i * 2.2) * (0.035 + risk * 0.045);
    const p = project3d({ x, y: wobble, z: -0.66 }, camera);
    const tail = project3d({ x: x - (0.18 + risk * 0.08), y: wobble * 0.55, z: -0.66 }, camera);
    context.strokeStyle = `rgba(${flowColor}, ${alpha * (1 - phase * 0.34)})`;
    context.lineWidth = Math.max(2, camera.scale * (0.022 + (1 - phase) * 0.014));
    context.lineCap = "round";
    context.shadowColor = `rgba(${flowColor}, 0.85)`;
    context.shadowBlur = camera.scale * 0.11;
    context.beginPath();
    context.moveTo(tail.x, tail.y);
    context.lineTo(p.x, p.y);
    context.stroke();
  }

  const jetBase = project3d({ x: 2.62, y: 0, z: 0 }, camera);
  const jetTip = project3d({ x: 3.72, y: 0, z: 0 }, camera);
  const jetWidth = camera.scale * (0.26 + risk * 0.08) * (0.88 + Math.sin(now * 1.4) * 0.1);
  const jet = context.createLinearGradient(jetBase.x, jetBase.y, jetTip.x, jetTip.y);
  jet.addColorStop(0, `rgba(255, 217, 142, ${alpha * 0.86})`);
  jet.addColorStop(0.3, `rgba(255, 139, 57, ${alpha * 0.62})`);
  jet.addColorStop(1, "rgba(255, 79, 32, 0)");
  context.fillStyle = jet;
  context.beginPath();
  context.moveTo(jetBase.x, jetBase.y - jetWidth * 0.38);
  context.quadraticCurveTo(jetTip.x - camera.scale * 0.28, jetTip.y - jetWidth * 0.24, jetTip.x, jetTip.y);
  context.quadraticCurveTo(jetTip.x - camera.scale * 0.28, jetTip.y + jetWidth * 0.24, jetBase.x, jetBase.y + jetWidth * 0.38);
  context.closePath();
  context.fill();
  context.restore();
}

function drawEngineTwin({
  risk = state.risk,
  mode = state.dominant,
  pressure,
  displayFreq,
  trim = state.controlTrim,
  action = "IDLE",
} = {}) {
  const canvas = els.engine;
  if (!canvas) return;
  resizeCanvas(canvas);

  const context = ctx.engine;
  const { width, height } = canvas;
  const camera = buildEngineCamera(width, height);
  const riskValue = clamp(risk, 0.02, 0.99);
  const color = riskColor(riskValue);
  const material = {
    injector: "#343b38",
    injectorAccent: "#aeb7b0",
    chamberShell: "#8b928c",
    chamberShellWarm: "#9b7657",
    chamberLiner: "#b87445",
    chamberLinerHot: "#d79a63",
    nozzle: "#1b1d1f",
    nozzleAccent: "#606b68",
    graphite: "#070807",
  };
  const freq = Number.isFinite(displayFreq) ? displayFreq : (mode?.freq ?? modes[0].freq);
  const frequencyRatio = clamp((freq - minFreq) / (maxFreq - minFreq), 0, 1);
  const pulse = 0.5 + Math.sin(state.time * 5.5) * 0.5;

  updateEngineViewReadout();
  context.clearRect(0, 0, width, height);

  const bg = context.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#070808");
  bg.addColorStop(0.48, "#101211");
  bg.addColorStop(1, "#050606");
  context.fillStyle = bg;
  context.fillRect(0, 0, width, height);

  context.save();
  context.strokeStyle = "rgba(87, 217, 208, 0.08)";
  context.lineWidth = Math.max(1, width / 1050);
  for (let z = -1.8; z <= 1.81; z += 0.45) {
    drawProjectedPolyline(context, [{ x: -3.4, y: 1.05, z }, { x: 3.2, y: 1.05, z }], camera, "rgba(87, 217, 208, 0.08)");
  }
  for (let x = -3.2; x <= 3.21; x += 0.55) {
    drawProjectedPolyline(context, [{ x, y: 1.05, z: -1.9 }, { x, y: 1.05, z: 1.9 }], camera, "rgba(87, 217, 208, 0.06)");
  }
  context.restore();

  const pipeSteel = "rgba(175, 184, 178, 0.76)";
  const pipeShadow = "rgba(115, 145, 150, 0.32)";
  const cryoBlue = "rgba(133, 202, 232, 0.74)";
  const copperPipe = "rgba(183, 118, 73, 0.78)";
  drawProjectedPipe(
    context,
    camera,
    [
      { x: -2.75, y: -0.52, z: -0.52 },
      { x: -2.25, y: -0.92, z: -0.46 },
      { x: -1.55, y: -1.02, z: -0.32 },
      { x: -1.1, y: -0.66, z: -0.42 },
      { x: -1.62, y: -0.34, z: -0.5 },
    ],
    cryoBlue,
    Math.max(3, width / 330),
    pipeShadow,
  );
  drawProjectedPipe(
    context,
    camera,
    [
      { x: -2.5, y: 0.55, z: 0.44 },
      { x: -2.02, y: 0.88, z: 0.36 },
      { x: -1.25, y: 0.84, z: 0.22 },
      { x: -0.82, y: 0.54, z: 0.32 },
      { x: -0.18, y: 0.48, z: 0.42 },
    ],
    pipeSteel,
    Math.max(2.5, width / 390),
    "rgba(255, 255, 255, 0.08)",
  );
  drawProjectedPipe(
    context,
    camera,
    [
      { x: -1.12, y: -0.82, z: 0.38 },
      { x: -0.58, y: -0.74, z: 0.48 },
      { x: 0.12, y: -0.54, z: 0.46 },
      { x: 0.72, y: -0.42, z: 0.32 },
    ],
    copperPipe,
    Math.max(2.5, width / 430),
    "rgba(184, 116, 69, 0.24)",
  );

  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.72)";
  context.shadowBlur = height * 0.05;
  context.shadowOffsetY = height * 0.025;

  drawTube(context, camera, {
    x0: -2.9,
    x1: -2.25,
    r0: 0.72,
    r1: 0.72,
    baseColor: material.injector,
    accentColor: material.injectorAccent,
    alpha: 0.88,
  });
  drawTube(context, camera, {
    x0: 1.3,
    x1: 2.65,
    r0: 0.43,
    r1: 0.84,
    baseColor: material.nozzle,
    accentColor: material.nozzleAccent,
    alpha: 0.86,
  });
  drawTube(context, camera, {
    x0: -2.05,
    x1: 1.35,
    r0: 0.66,
    r1: 0.66,
    baseColor: riskValue > 0.72 ? material.chamberShellWarm : material.chamberShell,
    accentColor: material.injectorAccent,
    alpha: 0.62,
  });
  drawTube(context, camera, {
    x0: -1.82,
    x1: 1.15,
    r0: 0.35 + riskValue * 0.04,
    r1: 0.35 + riskValue * 0.04,
    baseColor: riskValue > 0.72 ? material.chamberLinerHot : material.chamberLiner,
    accentColor: material.chamberLinerHot,
    alpha: 0.42 + riskValue * 0.12,
  });
  context.restore();

  drawDisk(context, camera, -2.25, 0.74, "rgba(26, 30, 28, 0.76)", "rgba(174, 183, 176, 0.55)", Math.max(1.5, width / 650));
  drawDisk(context, camera, 2.65, 0.84, "rgba(5, 6, 6, 0.78)", "rgba(96, 107, 104, 0.5)", Math.max(1.5, width / 760));

  [-1.92, -1.48, -1.04, -0.6, -0.16, 0.28, 0.72, 1.12].forEach((x, index) => {
    drawProjectedPolyline(
      context,
      ringPoints(x, 0.675, 88),
      camera,
      index % 2 === 0 ? "rgba(220, 218, 202, 0.22)" : "rgba(184, 116, 69, 0.18)",
      Math.max(1, width / 980),
      true,
    );
  });
  drawProjectedPolyline(context, ringPoints(-2.05, 0.71, 88), camera, "rgba(174, 183, 176, 0.58)", Math.max(1.5, width / 720), true);
  drawProjectedPolyline(context, ringPoints(1.3, 0.48, 88), camera, "rgba(183, 118, 73, 0.62)", Math.max(1.5, width / 720), true);
  drawProjectedPolyline(context, ringPoints(2.65, 0.84, 96), camera, "rgba(180, 184, 176, 0.42)", Math.max(1.8, width / 690), true);
  drawFlangeBolts(context, camera, -2.05, 0.73, 0.024, material);
  drawFlangeBolts(context, camera, 1.3, 0.5, 0.018, material);

  drawProjectedNode(
    context,
    camera,
    { x: -1.68, y: -1.03, z: -0.2 },
    0.2,
    "rgba(42, 46, 43, 0.94)",
    "rgba(174, 183, 176, 0.58)",
    Math.max(1.5, width / 850),
  );
  drawProjectedNode(
    context,
    camera,
    { x: -1.18, y: -0.9, z: 0.3 },
    0.17,
    "rgba(35, 38, 36, 0.94)",
    "rgba(174, 183, 176, 0.5)",
    Math.max(1.5, width / 850),
  );
  drawProjectedNode(
    context,
    camera,
    { x: -1.42, y: -0.72, z: 0.05 },
    0.12,
    "rgba(132, 91, 58, 0.92)",
    "rgba(215, 154, 99, 0.54)",
    Math.max(1.2, width / 980),
  );
  drawProjectedPipe(
    context,
    camera,
    [
      { x: -1.68, y: -1.03, z: -0.2 },
      { x: -1.42, y: -0.72, z: 0.05 },
      { x: -1.18, y: -0.9, z: 0.3 },
    ],
    "rgba(150, 156, 151, 0.68)",
    Math.max(2, width / 520),
  );

  const holes = [
    [-0.34, -0.36], [0, -0.38], [0.34, -0.36],
    [-0.22, 0], [0.22, 0],
    [-0.34, 0.36], [0, 0.38], [0.34, 0.36],
  ];
  holes.forEach(([y, z]) => {
    const p = project3d({ x: -2.22, y, z }, camera);
    context.beginPath();
    context.arc(p.x, p.y, Math.max(3.2, camera.scale * 0.045 * p.k), 0, Math.PI * 2);
    context.fillStyle = "rgba(11, 14, 13, 0.92)";
    context.fill();
    context.strokeStyle = "rgba(174, 183, 176, 0.42)";
    context.lineWidth = Math.max(1, width / 1200);
    context.stroke();
  });

  context.save();
  context.strokeStyle = rgba(color, 0.58 + riskValue * 0.28);
  context.lineWidth = Math.max(2, width / 680);
  [-0.1, 0, 0.1].forEach((offset, index) => {
    const x = -1.82 + frequencyRatio * 2.95 + offset + Math.sin(state.time * 2.6 + index) * 0.03;
    drawProjectedPolyline(context, ringPoints(x, 0.47 + riskValue * 0.05, 96), camera, index === 1 ? rgba(color, 0.86) : rgba(color, 0.46), context.lineWidth, true);
  });
  context.restore();

  const lobeCenter = project3d({ x: -1.82 + frequencyRatio * 2.95, y: 0, z: -0.06 }, camera);
  const lobeRadius = camera.scale * lobeCenter.k * (0.32 + riskValue * 0.35 + pulse * riskValue * 0.08);
  const lobeGradient = context.createRadialGradient(lobeCenter.x, lobeCenter.y, 0, lobeCenter.x, lobeCenter.y, lobeRadius);
  lobeGradient.addColorStop(0, rgba(color, 0.86));
  lobeGradient.addColorStop(0.45, rgba(color, 0.28 + riskValue * 0.22));
  lobeGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = lobeGradient;
  context.beginPath();
  context.arc(lobeCenter.x, lobeCenter.y, lobeRadius, 0, Math.PI * 2);
  context.fill();

  drawCombustionFlow(context, camera, riskValue, frequencyRatio, false);

  context.save();
  context.strokeStyle = rgba(color, 0.58 + riskValue * 0.28);
  context.lineWidth = Math.max(2, width / 780);
  context.beginPath();
  for (let i = 0; i <= 120; i += 1) {
    const x = -1.78 + (2.85 * i) / 120;
    const envelope = Math.sin((i / 120) * Math.PI);
    const y = Math.sin(i * 0.4 + state.time * 8.5) * 0.14 * envelope * riskValue;
    const point = project3d({ x, y, z: -0.52 }, camera);
    if (i === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  }
  context.stroke();
  context.restore();

  const sensorTop = project3d({ x: -0.18, y: 0.67, z: 0 }, camera);
  const sensorBase = project3d({ x: -0.18, y: 1.05, z: 0 }, camera);
  context.save();
  context.strokeStyle = "rgba(87, 217, 208, 0.62)";
  context.lineWidth = Math.max(2, width / 730);
  context.beginPath();
  context.moveTo(sensorTop.x, sensorTop.y);
  context.lineTo(sensorBase.x, sensorBase.y);
  context.stroke();
  context.beginPath();
  context.arc(sensorBase.x, sensorBase.y, Math.max(8, width / 118), 0, Math.PI * 2);
  context.fillStyle = "#070a09";
  context.fill();
  context.strokeStyle = "#57d9d0";
  context.stroke();
  context.restore();

  const plumeCenter = project3d({ x: 3.08, y: 0, z: 0 }, camera);
  const plume = context.createRadialGradient(plumeCenter.x, plumeCenter.y, 0, plumeCenter.x, plumeCenter.y, camera.scale * 0.72);
  plume.addColorStop(0, riskValue > 0.72 ? rgba(color, 0.28) : "rgba(150, 210, 255, 0.14)");
  plume.addColorStop(0.55, "rgba(190, 210, 220, 0.06)");
  plume.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = plume;
  context.beginPath();
  context.ellipse(plumeCenter.x, plumeCenter.y, camera.scale * 0.74, camera.scale * 0.36, -state.engineView.yaw * 0.45, 0, Math.PI * 2);
  context.fill();

  const fontScale = Math.max(1, width / 1180);
  draw3dLabel(context, "INJECTOR FACE", { x: -2.6, y: 0.95, z: 0 }, camera, {
    color: "rgba(240, 245, 239, 0.82)",
    size: Math.round(13 * fontScale),
    weight: 900,
  });
  draw3dLabel(context, "COMBUSTION CHAMBER CUTAWAY", { x: -0.35, y: -0.28, z: -0.52 }, camera, {
    color: "rgba(188, 207, 193, 0.9)",
    size: Math.round(12 * fontScale),
    weight: 850,
  });
  draw3dLabel(context, Number.isFinite(pressure) ? `Pch ${pressure.toFixed(3)} MPa` : "Pch --", { x: -0.35, y: 0.04, z: -0.55 }, camera, {
    color: "#f0f5ef",
    size: Math.round(25 * fontScale),
    weight: 900,
  });
  draw3dLabel(context, "NOZZLE", { x: 2.0, y: 0.08, z: -0.65 }, camera, {
    color: "rgba(188, 207, 193, 0.86)",
    size: Math.round(13 * fontScale),
    weight: 900,
  });
  draw3dLabel(context, "PIEZO PRESSURE SENSOR", { x: -0.18, y: 1.25, z: 0 }, camera, {
    color: "rgba(87, 217, 208, 0.92)",
    size: Math.round(12 * fontScale),
    weight: 850,
  });
  draw3dLabel(context, `${mode?.key ?? "--"} acoustic lobe`, { x: -1.82 + frequencyRatio * 2.95, y: -0.74, z: -0.08 }, camera, {
    color: rgba(color, 0.96),
    size: Math.round(14 * fontScale),
    weight: 900,
  });

  context.save();
  context.fillStyle = "rgba(240, 245, 239, 0.9)";
  context.font = `850 ${Math.round(13 * fontScale)}px system-ui`;
  context.textAlign = "left";
  context.fillText(`${(freq / 1000).toFixed(3)} kHz | score ${Math.round(riskValue * 100)}/100 | ${action}`, width * 0.04, height * 0.09);
  context.fillText(`dO/F ${trim.toFixed(3)}`, width * 0.04, height * 0.14);
  context.fillStyle = "rgba(174, 183, 176, 0.86)";
  context.fillText("CE-20 REFERENCE-CLASS CRYOGENIC ENGINE", width * 0.04, height * 0.21);
  context.restore();

  renderEngineCad({ risk, mode, pressure, displayFreq: freq, trim, action });
}

function drawTransparentEngineTwin({
  risk = state.risk,
  mode = state.dominant,
  pressure,
  displayFreq,
  trim = state.controlTrim,
  action = "IDLE",
} = {}) {
  if (state.engineCad.ready && state.engineCad.api) {
    renderEngineCad({ risk, mode, displayFreq, transparent: true });
    return;
  }
  const canvas = els.transparentEngine;
  const context = ctx.transparentEngine;
  if (!canvas || !context) return;
  resizeCanvas(canvas);
  const { width, height } = canvas;
  if (width < 2 || height < 2) return;

  const camera = buildEngineCamera(width, height);
  const riskValue = clamp(risk, 0.02, 0.99);
  const color = riskColor(riskValue);
  const freq = Number.isFinite(displayFreq) ? displayFreq : (mode?.freq ?? modes[0].freq);
  const frequencyRatio = clamp((freq - minFreq) / (maxFreq - minFreq), 0, 1);
  const lobeX = -1.82 + frequencyRatio * 2.95;
  const pulse = 0.5 + Math.sin(state.time * 5.5) * 0.5;

  context.clearRect(0, 0, width, height);
  const bg = context.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#030504");
  bg.addColorStop(0.52, "#09100d");
  bg.addColorStop(1, "#020303");
  context.fillStyle = bg;
  context.fillRect(0, 0, width, height);

  for (let z = -1.9; z <= 1.91; z += 0.38) {
    drawProjectedPolyline(context, [{ x: -3.4, y: 1.08, z }, { x: 3.25, y: 1.08, z }], camera, "rgba(87, 217, 208, 0.08)");
  }
  for (let x = -3.2; x <= 3.21; x += 0.42) {
    drawProjectedPolyline(context, [{ x, y: 1.08, z: -1.9 }, { x, y: 1.08, z: 1.9 }], camera, "rgba(87, 217, 208, 0.055)");
  }

  const pipeSteel = "rgba(175, 184, 178, 0.76)";
  const cryoBlue = "rgba(133, 202, 232, 0.74)";
  const copperPipe = "rgba(183, 118, 73, 0.78)";
  drawProjectedPipe(context, camera, [
    { x: -2.75, y: -0.52, z: -0.52 }, { x: -2.25, y: -0.92, z: -0.46 },
    { x: -1.55, y: -1.02, z: -0.32 }, { x: -1.1, y: -0.66, z: -0.42 },
    { x: -1.62, y: -0.34, z: -0.5 },
  ], cryoBlue, Math.max(3, width / 330), "rgba(115, 145, 150, 0.32)");
  drawProjectedPipe(context, camera, [
    { x: -2.5, y: 0.55, z: 0.44 }, { x: -2.02, y: 0.88, z: 0.36 },
    { x: -1.25, y: 0.84, z: 0.22 }, { x: -0.82, y: 0.54, z: 0.32 },
    { x: -0.18, y: 0.48, z: 0.42 },
  ], pipeSteel, Math.max(2.5, width / 390), "rgba(255, 255, 255, 0.08)");
  drawProjectedPipe(context, camera, [
    { x: -1.12, y: -0.82, z: 0.38 }, { x: -0.58, y: -0.74, z: 0.48 },
    { x: 0.12, y: -0.54, z: 0.46 }, { x: 0.72, y: -0.42, z: 0.32 },
  ], copperPipe, Math.max(2.5, width / 430), "rgba(184, 116, 69, 0.24)");

  drawTube(context, camera, {
    x0: -2.9,
    x1: -2.25,
    r0: 0.72,
    r1: 0.72,
    baseColor: "#28312d",
    accentColor: "#c6d2cd",
    alpha: 0.72,
  });
  drawTube(context, camera, {
    x0: -2.05,
    x1: 1.35,
    r0: 0.66,
    r1: 0.66,
    baseColor: "#8b928c",
    accentColor: "#eef5ef",
    alpha: 0.44,
  });
  drawTube(context, camera, {
    x0: -1.84,
    x1: 1.12,
    r0: 0.36,
    r1: 0.39,
    baseColor: riskValue > 0.72 ? "#d79a63" : "#b87445",
    accentColor: "#f1b84d",
    alpha: 0.34,
  });
  drawTube(context, camera, {
    x0: 1.3,
    x1: 2.65,
    r0: 0.43,
    r1: 0.84,
    baseColor: "#30383a",
    accentColor: "#c6d2cd",
    alpha: 0.36,
  });

  [-1.92, -1.48, -1.04, -0.6, -0.16, 0.28, 0.72, 1.12].forEach((x, index) => {
    drawProjectedPolyline(context, ringPoints(x, 0.675, 88), camera, index % 2 === 0 ? "rgba(220, 218, 202, 0.22)" : "rgba(184, 116, 69, 0.2)", Math.max(1, width / 980), true);
  });
  drawProjectedPolyline(context, ringPoints(-2.05, 0.71, 88), camera, "rgba(174, 183, 176, 0.68)", Math.max(1.5, width / 720), true);
  drawProjectedPolyline(context, ringPoints(1.3, 0.48, 88), camera, "rgba(183, 118, 73, 0.72)", Math.max(1.5, width / 720), true);
  drawProjectedPolyline(context, ringPoints(2.65, 0.84, 96), camera, "rgba(180, 184, 176, 0.58)", Math.max(1.8, width / 690), true);
  drawFlangeBolts(context, camera, -2.05, 0.73, 0.024, { injectorAccent: "#aeb7b0" });
  drawFlangeBolts(context, camera, 1.3, 0.5, 0.018, { injectorAccent: "#aeb7b0" });

  context.save();
  context.globalCompositeOperation = "lighter";
  [-0.16, 0, 0.16].forEach((offset, index) => {
    const ringColor = index === 1 ? rgba(color, 0.78) : rgba(color, 0.42);
    drawProjectedPolyline(context, ringPoints(lobeX + offset, 0.46 + riskValue * 0.08, 96), camera, ringColor, Math.max(2, width / 720), true);
  });

  const lobeCenter = project3d({ x: lobeX, y: 0, z: -0.08 }, camera);
  const lobeRadius = camera.scale * lobeCenter.k * (0.36 + riskValue * 0.48 + pulse * riskValue * 0.08);
  const lobeGradient = context.createRadialGradient(lobeCenter.x, lobeCenter.y, 0, lobeCenter.x, lobeCenter.y, lobeRadius);
  lobeGradient.addColorStop(0, rgba(color, 0.9));
  lobeGradient.addColorStop(0.34, rgba(color, 0.42));
  lobeGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = lobeGradient;
  context.beginPath();
  context.arc(lobeCenter.x, lobeCenter.y, lobeRadius, 0, Math.PI * 2);
  context.fill();

  drawCombustionFlow(context, camera, riskValue, frequencyRatio, true);

  context.strokeStyle = rgba(color, 0.68);
  context.lineWidth = Math.max(2, width / 760);
  context.beginPath();
  for (let i = 0; i <= 140; i += 1) {
    const x = -1.78 + (2.85 * i) / 140;
    const envelope = Math.sin((i / 140) * Math.PI);
    const y = Math.sin(i * 0.42 + state.time * 8.4) * 0.18 * envelope * riskValue;
    const point = project3d({ x, y, z: -0.52 }, camera);
    if (i === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  }
  context.stroke();
  context.restore();

  const sensorTop = project3d({ x: -0.18, y: 0.67, z: 0 }, camera);
  const sensorBase = project3d({ x: -0.18, y: 1.05, z: 0 }, camera);
  context.strokeStyle = "rgba(87, 217, 208, 0.7)";
  context.lineWidth = Math.max(2, width / 730);
  context.beginPath();
  context.moveTo(sensorTop.x, sensorTop.y);
  context.lineTo(sensorBase.x, sensorBase.y);
  context.stroke();
  context.beginPath();
  context.arc(sensorBase.x, sensorBase.y, Math.max(8, width / 118), 0, Math.PI * 2);
  context.fillStyle = "#050706";
  context.fill();
  context.stroke();

  const fontScale = Math.max(1, width / 1180);
  draw3dLabel(context, "TRANSPARENT ENGINE CUTAWAY", { x: -0.32, y: -0.92, z: -0.52 }, camera, {
    color: "rgba(240, 245, 239, 0.82)",
    size: Math.round(14 * fontScale),
    weight: 900,
  });
  draw3dLabel(context, `${mode?.key ?? "--"} pressure lobe`, { x: lobeX, y: -0.64, z: -0.08 }, camera, {
    color: rgba(color, 0.96),
    size: Math.round(14 * fontScale),
    weight: 900,
  });
  draw3dLabel(context, Number.isFinite(pressure) ? `Pch ${pressure.toFixed(3)} MPa` : "Pch --", { x: -0.4, y: 0.08, z: -0.56 }, camera, {
    color: "#f0f5ef",
    size: Math.round(24 * fontScale),
    weight: 900,
  });
  draw3dLabel(context, "PIEZO SENSOR", { x: -0.18, y: 1.25, z: 0 }, camera, {
    color: "rgba(87, 217, 208, 0.92)",
    size: Math.round(12 * fontScale),
    weight: 850,
  });

  context.save();
  context.fillStyle = "rgba(240, 245, 239, 0.9)";
  context.font = `850 ${Math.round(13 * fontScale)}px system-ui`;
  context.textAlign = "left";
  context.fillText(`${(freq / 1000).toFixed(3)} kHz | score ${(riskValue * 100).toFixed(1)}/100 | ${action}`, width * 0.04, height * 0.09);
  context.fillText(`dO/F ${trim.toFixed(3)}`, width * 0.04, height * 0.14);
  context.fillStyle = "rgba(174, 183, 176, 0.86)";
  context.fillText("SHELL TRANSPARENCY ENABLED", width * 0.04, height * 0.2);
  context.restore();
}

async function initEngineCad() {
  if (!els.engineCad || state.engineCad.ready || state.engineCad.loading || state.engineCad.failed) return;
  state.engineCad.loading = true;

  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js");
    const canvas = els.engineCad;
    const shell = canvas.closest(".engine-schematic");
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const overviewRenderer = els.overviewEngine ? new THREE.WebGLRenderer({
      canvas: els.overviewEngine,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    }) : null;
    if (overviewRenderer) {
      overviewRenderer.outputColorSpace = THREE.SRGBColorSpace;
      overviewRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      overviewRenderer.toneMappingExposure = 1.18;
      overviewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090a0a);
    scene.fog = new THREE.Fog(0x090a0a, 7.5, 14);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
    const root = new THREE.Group();
    root.position.y = 0.12;
    scene.add(root);

    const materials = {
      shell: new THREE.MeshPhysicalMaterial({
        color: 0x868d88,
        metalness: 0.86,
        roughness: 0.5,
        clearcoat: 0.18,
        clearcoatRoughness: 0.52,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
      }),
      liner: new THREE.MeshStandardMaterial({
        color: 0xb87445,
        metalness: 0.68,
        roughness: 0.34,
        emissive: 0x2b1208,
      }),
      injector: new THREE.MeshStandardMaterial({
        color: 0x343b38,
        metalness: 0.82,
        roughness: 0.4,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: 0x111515,
        metalness: 0.72,
        roughness: 0.64,
      }),
      nozzle: new THREE.MeshStandardMaterial({
        color: 0x22272a,
        metalness: 0.32,
        roughness: 0.82,
        side: THREE.DoubleSide,
      }),
      nozzleRim: new THREE.MeshStandardMaterial({
        color: 0x454d4b,
        metalness: 0.62,
        roughness: 0.5,
      }),
      pipe: new THREE.MeshStandardMaterial({
        color: 0xb7bdb7,
        metalness: 0.9,
        roughness: 0.26,
      }),
      cryoPipe: new THREE.MeshStandardMaterial({
        color: 0x88c8de,
        metalness: 0.75,
        roughness: 0.3,
      }),
      copperPipe: new THREE.MeshStandardMaterial({
        color: 0xb87445,
        metalness: 0.78,
        roughness: 0.35,
      }),
      bolt: new THREE.MeshStandardMaterial({
        color: 0xd0d4cd,
        metalness: 0.9,
        roughness: 0.32,
      }),
      riskGlow: new THREE.MeshBasicMaterial({
        color: 0x63d98f,
        transparent: true,
        opacity: 0.05,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      ringGlow: new THREE.MeshBasicMaterial({
        color: 0x63d98f,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      plumeShock: new THREE.MeshBasicMaterial({
        color: 0x91dfff,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    };

    const cylinderX = (radiusTop, radiusBottom, length, material, x, segments = 80, openEnded = false) => {
      const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, segments, 1, openEnded);
      geometry.rotateZ(Math.PI / 2);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = x;
      root.add(mesh);
      return mesh;
    };

    const torusX = (x, radius, tube, material, segments = 96) => {
      const geometry = new THREE.TorusGeometry(radius, tube, 12, segments);
      geometry.rotateY(Math.PI / 2);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = x;
      root.add(mesh);
      return mesh;
    };

    const tube = (points, radius, material, tubularSegments = 72) => {
      const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      const geometry = new THREE.TubeGeometry(curve, tubularSegments, radius, 12, false);
      const mesh = new THREE.Mesh(geometry, material);
      root.add(mesh);
      return mesh;
    };

    const smooth01 = (edge0, edge1, value) => {
      const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const createFlowSurface = ({ startX, length, profile, startColor, endColor, opacity, blending = THREE.AdditiveBlending, segments = 64, radialSegments = 40, angularStart = 0, angularSpan = Math.PI * 2 }) => {
      const positions = [];
      const flowCoordinates = [];
      const colors = [];
      const indices = [];
      const from = new THREE.Color(startColor);
      const to = new THREE.Color(endColor);

      for (let i = 0; i <= segments; i += 1) {
        const t = i / segments;
        for (let j = 0; j <= radialSegments; j += 1) {
          const angle = angularStart + (j / radialSegments) * angularSpan;
          const radius = profile(t);
          positions.push(t * length, Math.cos(angle) * radius, Math.sin(angle) * radius);
          flowCoordinates.push(t, angle);
          const edgeFade = smooth01(0, 0.12, t) * (1 - smooth01(0.82, 1, t));
          const axialTint = new THREE.Color().lerpColors(from, to, t);
          const filament = 0.84 + 0.16 * (0.5 + 0.5 * Math.sin(angle * 7 + t * 15));
          axialTint.multiplyScalar(edgeFade * filament);
          colors.push(axialTint.r, axialTint.g, axialTint.b);

          if (i < segments && j < radialSegments) {
            const a = i * (radialSegments + 1) + j;
            const b = a + radialSegments + 1;
            indices.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute("flowCoordinate", new THREE.Float32BufferAttribute(flowCoordinates, 2));
      geometry.setIndex(indices);
      const material = new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity,
        blending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = startX;
      mesh.userData.flowSurface = { length, profile, flowCoordinates };
      mesh.userData.noBlueprint = true;
      root.add(mesh);
      return mesh;
    };
    const animateFlowSurface = (mesh, time, turbulence) => {
      const flow = mesh.userData.flowSurface;
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) {
        const t = flow.flowCoordinates[i * 2];
        const angle = flow.flowCoordinates[i * 2 + 1];
        const flutter = Math.sin(t * 34 - time * 7 + angle * 2.4) * 0.62
          + Math.sin(t * 67 + time * 4.5 - angle * 3.2) * 0.38;
        const radius = flow.profile(t) * (1 + flutter * turbulence);
        const drift = Math.sin(t * 8 - time * 2.1) * turbulence * 0.18 * t;
        positions.setXYZ(i, t * flow.length, Math.cos(angle) * radius + drift, Math.sin(angle) * radius);
      }
      positions.needsUpdate = true;
    };

    const bellProfile = [
      new THREE.Vector2(0.34, 0.78),
      new THREE.Vector2(0.38, 0.58),
      new THREE.Vector2(0.46, 0.32),
      new THREE.Vector2(0.58, 0.04),
      new THREE.Vector2(0.72, -0.3),
      new THREE.Vector2(0.88, -0.68),
      new THREE.Vector2(1.04, -1.02),
      new THREE.Vector2(1.12, -1.2),
    ];
    const nozzle = new THREE.Mesh(new THREE.LatheGeometry(bellProfile, 112), materials.nozzle);
    nozzle.geometry.rotateZ(Math.PI / 2);
    nozzle.position.x = 1.52;
    root.add(nozzle);

    const chamberShell = cylinderX(0.5, 0.58, 1.38, materials.shell, -0.48, 96, false);
    const chamberLiner = cylinderX(0.34, 0.4, 1.08, materials.liner, -0.42, 96, true);
    const injector = cylinderX(0.6, 0.62, 0.38, materials.injector, -1.33, 80, false);
    const throat = cylinderX(0.34, 0.42, 0.2, materials.liner, 0.34, 64, false);

    const ribs = [];
    [-0.98, -0.42, 0.08].forEach((x) => {
      ribs.push(torusX(x, 0.585, 0.009, materials.nozzleRim, 96));
    });

    const coolingLines = [];

    const flanges = [
      torusX(-1.06, 0.64, 0.035, materials.pipe),
      torusX(0.28, 0.44, 0.03, materials.copperPipe),
      torusX(2.52, 1.03, 0.018, materials.nozzleRim),
    ];
    const exitShadow = cylinderX(1.03, 1.03, 0.018, materials.dark, 2.72, 96, false);

    const addBolts = (x, radius, count, boltRadius) => {
      for (let i = 0; i < count; i += 1) {
        const theta = (Math.PI * 2 * i) / count;
        const bolt = new THREE.Mesh(new THREE.SphereGeometry(boltRadius, 12, 8), materials.bolt);
        bolt.position.set(x, Math.sin(theta) * radius, Math.cos(theta) * radius);
        root.add(bolt);
      }
    };
    addBolts(-1.06, 0.66, 14, 0.024);
    addBolts(0.28, 0.47, 12, 0.019);
    addBolts(-1.54, 0.44, 10, 0.026);

    const injectorHoles = [
      [-0.36, -0.34], [0, -0.38], [0.36, -0.34],
      [-0.22, 0], [0.22, 0],
      [-0.36, 0.34], [0, 0.38], [0.36, 0.34],
    ];
    injectorHoles.forEach(([y, z]) => {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 18), materials.dark);
      hole.geometry.rotateZ(Math.PI / 2);
      hole.position.set(-1.54, y * 0.82, z * 0.82);
      root.add(hole);
    });

    tube([[-1.72, -0.5, -0.48], [-1.36, -0.92, -0.5], [-0.76, -1.02, -0.36], [-0.28, -0.62, -0.48], [-0.82, -0.3, -0.54]], 0.043, materials.cryoPipe);
    tube([[-1.62, 0.48, 0.48], [-1.22, 0.78, 0.42], [-0.48, 0.78, 0.25], [0.05, 0.48, 0.38], [0.46, 0.38, 0.45]], 0.036, materials.pipe);
    tube([[-0.94, -0.86, 0.42], [-0.38, -0.76, 0.52], [0.12, -0.54, 0.5], [0.42, -0.34, 0.3]], 0.032, materials.copperPipe);
    tube([[-0.98, -0.94, -0.08], [-0.86, -0.68, 0.02], [-0.58, -0.86, 0.3]], 0.038, materials.pipe, 42);

    const pumpA = cylinderX(0.22, 0.22, 0.24, materials.injector, -0.98, 48, false);
    pumpA.rotation.x = Math.PI / 2;
    pumpA.position.y = -1.02;
    pumpA.position.z = -0.16;
    const pumpB = cylinderX(0.18, 0.18, 0.22, materials.injector, -0.56, 48, false);
    pumpB.rotation.x = Math.PI / 2;
    pumpB.position.y = -0.88;
    pumpB.position.z = 0.32;
    const gasGenerator = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 16), materials.copperPipe);
    gasGenerator.position.set(-0.78, -0.68, 0.08);
    root.add(gasGenerator);

    const brackets = [
      [-1.0, 0.72, 0.0],
      [-0.32, 0.73, 0.0],
      [0.26, 0.62, 0.0],
    ];
    brackets.forEach(([x, y, z]) => {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.04), materials.dark);
      bracket.position.set(x, y, z);
      root.add(bracket);
    });

    const riskGlow = new THREE.Mesh(new THREE.SphereGeometry(0.48, 48, 24), materials.riskGlow);
    riskGlow.scale.set(0.9, 0.42, 0.42);
    root.add(riskGlow);

    const acousticRings = [0, 1, 2].map((index) => {
      const ring = torusX(-0.45 + index * 0.1, 0.38, 0.009, materials.ringGlow, 96);
      ring.scale.x = 0.1;
      ring.userData.noBlueprint = true;
      return ring;
    });

    const createHotspot = (position, color, size = 0.075) => {
      const halo = new THREE.Mesh(new THREE.SphereGeometry(size * 1.9, 20, 14), new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      }));
      const core = new THREE.Mesh(new THREE.SphereGeometry(size, 20, 14), new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      }));
      [halo, core].forEach((mesh, index) => {
        mesh.position.set(...position);
        mesh.renderOrder = 20 + index;
        mesh.userData.noBlueprint = true;
        root.add(mesh);
      });
      return { halo, core };
    };
    const modeHotspots = {
      L2: {
        bands: [
          torusX(-0.83, 0.405, 0.026, new THREE.MeshBasicMaterial({ color: 0x57d9d0, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }), 96),
          torusX(-0.16, 0.405, 0.026, new THREE.MeshBasicMaterial({ color: 0x57d9d0, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }), 96),
        ],
        points: [],
      },
      T1: {
        bands: [],
        points: [
          createHotspot([-0.48, 0.27, 0.23], 0xf1b84d, 0.078),
          createHotspot([-0.48, -0.27, -0.23], 0xff8053, 0.078),
        ],
      },
      T2: {
        bands: [],
        points: [
          createHotspot([-0.48, 0.25, 0.25], 0xef665f, 0.072),
          createHotspot([-0.48, -0.25, -0.25], 0x8c75ff, 0.072),
          createHotspot([-0.48, 0.25, -0.25], 0xff9b63, 0.072),
          createHotspot([-0.48, -0.25, 0.25], 0x70bfff, 0.072),
        ],
      },
    };
    Object.values(modeHotspots).forEach(({ bands }) => bands.forEach((band) => {
      band.renderOrder = 20;
      band.userData.noBlueprint = true;
    }));

    const sensor = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), materials.ringGlow);
    sensor.position.set(-0.35, 0.67, 0);
    root.add(sensor);
    tube([[-0.35, 0.58, 0], [-0.35, 0.82, 0], [-0.18, 1.02, 0.18]], 0.014, materials.cryoPipe, 24);

    const reactionSheath = createFlowSurface({
      startX: -0.88,
      length: 1.22,
      profile: (t) => 0.035 + 0.19 * Math.pow(Math.sin(Math.PI * t), 0.9),
      startColor: 0x4ca9ed,
      endColor: 0xd8f6ff,
      opacity: 0.34,
    });
    const reactionCore = createFlowSurface({
      startX: -0.82,
      length: 1.12,
      profile: (t) => 0.025 + 0.085 * Math.pow(Math.sin(Math.PI * t), 1.1),
      startColor: 0xa7eaff,
      endColor: 0xdaf6ff,
      opacity: 0.66,
      segments: 56,
      radialSegments: 32,
    });
    const exhaustSheaths = [0.15, 2.24, 4.34].map((angularStart) => createFlowSurface({
      startX: 2.7,
      length: 1.78,
      profile: (t) => {
        const shockCells = 1 + 0.045 * Math.cos(t * Math.PI * 2 * 3.2);
        return (0.5 + 0.58 * t) * shockCells;
      },
      startColor: 0x62baf1,
      endColor: 0x1f70b1,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      segments: 72,
      radialSegments: 22,
      angularStart,
      angularSpan: 1.78,
    }));
    const exhaustCore = createFlowSurface({
      startX: 2.72,
      length: 1.28,
      profile: (t) => (0.18 + 0.035 * Math.sin(Math.PI * t)) * (1 - smooth01(0.7, 1, t)),
      startColor: 0xc4eaff,
      endColor: 0x72bce8,
      opacity: 0.36,
      segments: 60,
      radialSegments: 36,
    });
    const plumeShockRings = [
      [2.91, 1.12], [3.27, 1.2], [3.63, 1.17], [3.99, 1.02],
    ].map(([x, radius]) => {
      const ring = torusX(x, radius, 0.013, materials.plumeShock.clone(), 80);
      ring.userData.noBlueprint = true;
      return ring;
    });

    scene.add(new THREE.HemisphereLight(0xe8f0ef, 0x050606, 2.3));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.3);
    keyLight.position.set(-3.5, -3.0, 4.4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x88c8de, 1.9);
    rimLight.position.set(4.0, 2.8, -3.8);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(0xd79a63, 1.4, 5);
    warmLight.position.set(-0.3, 0.4, 1.4);
    scene.add(warmLight);

    const grid = new THREE.GridHelper(7, 14, 0x30403c, 0x17201e);
    grid.position.y = 1.18;
    grid.material.opacity = 0.22;
    grid.material.transparent = true;
    scene.add(grid);

    const transparentRenderer = new THREE.WebGLRenderer({
      canvas: els.transparentEngine,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    transparentRenderer.outputColorSpace = THREE.SRGBColorSpace;
    transparentRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    transparentRenderer.toneMappingExposure = 1.15;
    transparentRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const blueprintRenderer = new THREE.WebGLRenderer({
      canvas: document.getElementById("blueprintEngineCanvas"),
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    blueprintRenderer.outputColorSpace = THREE.SRGBColorSpace;
    blueprintRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    blueprintRenderer.toneMappingExposure = 1.2;
    blueprintRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const blueprintMaterial = new THREE.MeshBasicMaterial({ color: 0x0b5894, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
    const blueprintEdges = new THREE.Group();
    const blueprintWire = new THREE.Group();
    root.traverse((object) => {
      if (!object.isMesh || object.userData.noBlueprint) return;
      const edges = new THREE.EdgesGeometry(object.geometry, 24);
      const edgeLines = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x67ddff, transparent: true, opacity: 0.98 }));
      edgeLines.position.copy(object.position);
      edgeLines.rotation.copy(object.rotation);
      edgeLines.scale.copy(object.scale);
      blueprintEdges.add(edgeLines);
      const meshLines = new THREE.LineSegments(
        new THREE.WireframeGeometry(object.geometry),
        new THREE.LineBasicMaterial({ color: 0x168acb, transparent: true, opacity: 0.42 }),
      );
      meshLines.position.copy(object.position);
      meshLines.rotation.copy(object.rotation);
      meshLines.scale.copy(object.scale);
      blueprintWire.add(meshLines);
    });
    root.add(blueprintEdges);
    root.add(blueprintWire);

    state.engineCad.api = {
      THREE,
      renderer,
      overviewRenderer,
      transparentRenderer,
      blueprintRenderer,
      blueprintMaterial,
      blueprintEdges,
      blueprintWire,
      animateFlowSurface,
      scene,
      camera,
      root,
      materials,
      parts: { chamberShell, chamberLiner, injector, throat, nozzle, exitShadow, ribs, coolingLines, flanges, riskGlow, acousticRings, modeHotspots, warmLight, reactionSheath, reactionCore, exhaustSheaths, exhaustCore, plumeShockRings },
      target: new THREE.Vector3(0, 0, 0),
    };
    state.engineCad.ready = true;
    state.engineCad.loading = false;
    shell?.classList.add("has-webgl");
    renderEngineCad();
  } catch (error) {
    state.engineCad.failed = true;
    state.engineCad.loading = false;
    els.engineCad?.closest(".engine-schematic")?.classList.remove("has-webgl");
  }
}

function renderEngineCad({
  risk = state.risk,
  mode = state.dominant,
  displayFreq,
  transparent = false,
} = {}) {
  if (!state.engineCad.ready || !state.engineCad.api) return;
  const { THREE, renderer, overviewRenderer, transparentRenderer, blueprintRenderer, blueprintMaterial, blueprintEdges, blueprintWire, animateFlowSurface, scene, camera, materials, parts, target } = state.engineCad.api;
  const useBlueprint = document.getElementById("view-blueprint")?.classList.contains("active");
  const useTransparent = !useBlueprint && (transparent || document.getElementById("view-transparent")?.classList.contains("active"));
  const useOverview = !useBlueprint && !useTransparent && document.getElementById("view-overview")?.classList.contains("active");
  const canvas = useBlueprint ? document.getElementById("blueprintEngineCanvas") : useTransparent ? els.transparentEngine : useOverview ? els.overviewEngine : els.engineCad;
  const activeRenderer = useBlueprint ? blueprintRenderer : useTransparent ? transparentRenderer : useOverview ? overviewRenderer : renderer;
  if (!canvas || !activeRenderer) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return;

  activeRenderer.setSize(rect.width, rect.height, false);
  const backdrop = useBlueprint ? 0x031326 : useOverview ? 0x061219 : 0x090a0a;
  scene.background.set(backdrop);
  scene.fog.color.set(backdrop);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();

  const yaw = state.engineView.yaw;
  const pitch = state.engineView.pitch;
  const narrowViewportBoost = camera.aspect < 1.25 ? 1.38 : 1;
  const targetX = useBlueprint ? 1.32 : useOverview ? 0.66 : 0;
  const baseDistance = useBlueprint ? 7.1 : useOverview ? 5.8 : 4.9;
  const distance = (baseDistance * narrowViewportBoost) / state.engineView.zoom;
  const previewYaw = useOverview ? yaw + 0.12 : yaw;
  const previewPitch = useOverview ? Math.min(0.28, pitch + 0.04) : pitch;
  camera.position.set(Math.sin(previewYaw) * distance, Math.sin(previewPitch) * distance + 0.2, Math.cos(previewYaw) * distance);
  camera.lookAt(targetX, 0, 0);

  const riskValue = clamp(risk, 0.02, 0.99);
  const thermalInput = state.research?.sensors?.temperature ?? (2870 + riskValue * 520);
  const thermalNorm = clamp((thermalInput - 2800) / 650, 0, 1);
  const layer = state.physicsLayer;
  const color = new THREE.Color(
    layer === "thermal" ? (thermalNorm > 0.7 ? 0xef665f : 0xf1b84d) :
    layer === "structural" ? 0x9b8cff :
    riskColor(riskValue),
  );
  const modeX = -0.48;
  const pulse = 0.5 + Math.sin(state.time * 5.8) * 0.5;

  materials.riskGlow.color.copy(color);
  materials.ringGlow.color.copy(color);
  materials.riskGlow.opacity = layer === "acoustic" && riskValue < 0.25 ? 0 : 0.03 + riskValue * 0.16;
  materials.ringGlow.opacity = layer === "acoustic" && riskValue < 0.25 ? 0.015 : 0.08 + riskValue * 0.32;
  materials.liner.emissive.set(
    layer === "thermal" ? (thermalNorm > 0.7 ? 0x661507 : 0x4f2508) :
    layer === "structural" ? 0x150f42 :
    riskValue > 0.72 ? 0x5a120e : riskValue > 0.46 ? 0x3b2208 : 0x1a1007,
  );
  materials.liner.color.set(
    layer === "thermal" ? (thermalNorm > 0.7 ? 0xe86e43 : 0xd89b56) :
    layer === "structural" ? 0x7473b7 :
    riskValue > 0.72 ? 0xd79a63 : 0xb87445,
  );
  materials.shell.transparent = useTransparent;
  materials.shell.opacity = useTransparent ? 0.07 : 0.94 + riskValue * 0.03;
  materials.shell.depthWrite = !useTransparent;
  materials.shell.side = useTransparent ? THREE.DoubleSide : THREE.FrontSide;
  materials.liner.transparent = useTransparent;
  materials.liner.opacity = useTransparent ? 0.34 : 1;
  materials.liner.depthWrite = !useTransparent;
  materials.liner.side = useTransparent ? THREE.DoubleSide : THREE.FrontSide;
  const standardSurfaceColors = {
    shell: layer === "structural" ? 0x596783 : layer === "thermal" ? 0x78746d : 0x868d88,
    liner: layer === "thermal" ? (thermalNorm > 0.7 ? 0xe86e43 : 0xd89b56) : layer === "structural" ? 0x7473b7 : riskValue > 0.72 ? 0xd79a63 : 0xb87445,
    injector: 0x343b38,
    nozzle: 0x22272a,
  };
  [parts.chamberShell, parts.chamberLiner, parts.injector, parts.nozzle, parts.throat].forEach((part) => {
    part.material = useBlueprint ? blueprintMaterial : materials[part === parts.chamberShell ? "shell" : part === parts.chamberLiner || part === parts.throat ? "liner" : part === parts.injector ? "injector" : "nozzle"];
  });
  blueprintEdges.visible = useBlueprint;
  blueprintWire.visible = useBlueprint;
  materials.shell.color.set(useBlueprint ? 0x147db6 : standardSurfaceColors.shell);
  materials.liner.color.set(useBlueprint ? 0x0d5f9a : standardSurfaceColors.liner);
  const structuralPulse = layer === "structural"
    ? Math.sin(state.time * 13.2) * (0.006 + riskValue * 0.012)
    : 0;
  parts.chamberShell.scale.set(1, 1 + structuralPulse, 1 - structuralPulse * 0.42);
  parts.chamberLiner.scale.set(1, 1 + structuralPulse * 0.78, 1 - structuralPulse * 0.32);
  parts.throat.scale.set(1, 1 + structuralPulse * 0.4, 1 - structuralPulse * 0.18);
  parts.riskGlow.position.set(modeX, 0, 0);
  parts.riskGlow.scale.set(0.72 + riskValue * 0.78 + pulse * riskValue * 0.08, 0.32 + riskValue * 0.18, 0.32 + riskValue * 0.18);
  parts.warmLight.color.copy(color);
  parts.warmLight.intensity = 0.55 + riskValue * 1.9;
  parts.warmLight.position.x = modeX;
  const flowPulse = 0.97 + Math.sin(state.time * 8) * 0.03;
  const flowTurbulence = 0.045 + riskValue * 0.07;
  animateFlowSurface(parts.reactionSheath, state.time, flowTurbulence);
  animateFlowSurface(parts.reactionCore, state.time + 0.18, flowTurbulence * 0.72);
  parts.exhaustSheaths.forEach((mesh, index) => animateFlowSurface(mesh, state.time + 0.42 + index * 0.17, flowTurbulence * 1.5));
  animateFlowSurface(parts.exhaustCore, state.time + 0.6, flowTurbulence);
  parts.reactionSheath.material.opacity = 0.31 * flowPulse;
  parts.reactionCore.material.opacity = 0.52 * flowPulse;
  parts.exhaustSheaths.forEach((mesh) => { mesh.material.opacity = 0.18 * flowPulse; });
  parts.exhaustCore.material.opacity = 0.26 * flowPulse;
  parts.exhaustCore.material.blending = THREE.NormalBlending;
  parts.plumeShockRings.forEach((ring, index) => {
    ring.material.opacity = (0.045 + 0.045 * (0.5 + 0.5 * Math.sin(state.time * 7 - index * 0.9))) * flowPulse;
  });

  parts.acousticRings.forEach((ring) => { ring.visible = false; });
  Object.entries(parts.modeHotspots).forEach(([key, markerSet]) => {
    const active = layer === "acoustic" && (useBlueprint || (useOverview && state.replayReady)) && key === mode?.key;
    markerSet.bands.forEach((band, index) => {
      band.visible = active;
      band.material.opacity = active ? 0.5 + riskValue * 0.28 + Math.sin(state.time * 5 + index * 1.3) * 0.12 : 0;
    });
    markerSet.points.forEach(({ halo, core }, index) => {
      halo.visible = active;
      core.visible = active;
      const beat = 0.5 + 0.5 * Math.sin(state.time * 5.5 + index * 1.1);
      halo.material.opacity = active ? 0.18 + riskValue * 0.28 + beat * 0.12 : 0;
      core.material.opacity = active ? 0.58 + riskValue * 0.3 : 0;
      const pulseScale = 0.9 + beat * 0.2 + riskValue * 0.15;
      halo.scale.setScalar(pulseScale);
    });
  });

  activeRenderer.render(scene, camera);
}

function drawGrid(context, width, height) {
  context.strokeStyle = "rgba(255,255,255,0.08)";
  context.lineWidth = 1;
  for (let i = 1; i < 5; i += 1) {
    const x = (width / 5) * i;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let i = 1; i < 4; i += 1) {
    const y = (height / 4) * i;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
}

function drawWaterfall(spectrum) {
  const canvas = els.waterfall;
  const context = ctx.waterfall;
  resizeCanvas(canvas);
  const { width, height } = canvas;
  const row = spectrum.map((item) => clamp(Math.pow(item.energy * 1.55, 0.82), 0, 1));
  state.heatRows.unshift(row);
  const maxRows = 78;
  state.heatRows = state.heatRows.slice(0, maxRows);

  const history = state.heatRows.length > 1 ? state.heatRows.slice(0, maxRows).reverse() : [row, row];
  const timeSteps = Math.max(2, Math.min(64, history.length));
  const freqSteps = 54;
  const originX = width * 0.13;
  const originY = height * 0.82;
  const plotW = width * 0.68;
  const plotH = height * 0.52;
  const skewX = width * 0.12;
  const skewY = height * 0.12;
  const ampH = height * 0.34;

  const project = (timeNorm, freqNorm, amplitude = 0) => ({
    x: originX + timeNorm * plotW - freqNorm * skewX,
    y: originY - freqNorm * plotH - freqNorm * skewY - amplitude * ampH + timeNorm * height * 0.018,
  });

  const valueAt = (timeIndex, freqIndex) => {
    const rowIndex = Math.round((timeIndex / Math.max(1, timeSteps - 1)) * (history.length - 1));
    const sourceRow = history[rowIndex] || row;
    const sourceFreq = Math.round((freqIndex / Math.max(1, freqSteps - 1)) * (sourceRow.length - 1));
    return clamp(sourceRow[sourceFreq] ?? 0, 0, 1);
  };

  const drawPolyline = (points, strokeStyle, lineWidth = 1) => {
    context.beginPath();
    points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.strokeStyle = strokeStyle;
    context.lineWidth = lineWidth;
    context.stroke();
  };

  context.fillStyle = "#010202";
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(width * 0.52, height * 0.46, 0, width * 0.52, height * 0.46, width * 0.42);
  glow.addColorStop(0, rgba(riskColor(state.risk), 0.16));
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    drawPolyline([project(t, 0, 0), project(t, 1, 0)], "rgba(210, 230, 226, 0.16)");
  }
  for (let i = 0; i <= 8; i += 1) {
    const f = i / 8;
    drawPolyline([project(0, f, 0), project(1, f, 0)], "rgba(210, 230, 226, 0.16)");
  }
  drawPolyline([project(0, 0, 0), project(1, 0, 0), project(1, 1, 0), project(0, 1, 0), project(0, 0, 0)], "rgba(210, 230, 226, 0.34)", 1.4);
  drawPolyline([project(0, 1, 0), project(0, 1, 1), project(1, 1, 1), project(1, 1, 0)], "rgba(210, 230, 226, 0.24)");
  drawPolyline([project(1, 0, 0), project(1, 0, 1), project(1, 1, 1)], "rgba(210, 230, 226, 0.2)");

  const polygons = [];
  for (let t = 0; t < timeSteps - 1; t += 1) {
    for (let f = 0; f < freqSteps - 1; f += 1) {
      const t0 = t / (timeSteps - 1);
      const t1 = (t + 1) / (timeSteps - 1);
      const f0 = f / (freqSteps - 1);
      const f1 = (f + 1) / (freqSteps - 1);
      const v00 = valueAt(t, f);
      const v10 = valueAt(t + 1, f);
      const v11 = valueAt(t + 1, f + 1);
      const v01 = valueAt(t, f + 1);
      const average = (v00 + v10 + v11 + v01) / 4;
      polygons.push({
        depth: f0 - t0 * 0.06,
        average,
        points: [
          project(t0, f0, v00),
          project(t1, f0, v10),
          project(t1, f1, v11),
          project(t0, f1, v01),
        ],
      });
    }
  }

  polygons
    .sort((a, b) => b.depth - a.depth)
    .forEach((cell) => {
      context.beginPath();
      cell.points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.closePath();
      context.fillStyle = spectrogramColor(cell.average, 0.96);
      context.fill();
      if (cell.average > 0.58) {
        context.strokeStyle = spectrogramColor(cell.average, 0.18);
        context.lineWidth = 0.5;
        context.stroke();
      }
    });

  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const points = [];
    for (let f = 0; f < freqSteps; f += 1) {
      const fNorm = f / (freqSteps - 1);
      const tIndex = Math.round(t * (timeSteps - 1));
      points.push(project(t, fNorm, valueAt(tIndex, f)));
    }
    drawPolyline(points, "rgba(255, 255, 255, 0.12)", 0.65);
  }
  for (let i = 0; i <= 7; i += 1) {
    const fNorm = i / 7;
    const points = [];
    for (let t = 0; t < timeSteps; t += 1) {
      points.push(project(t / (timeSteps - 1), fNorm, valueAt(t, Math.round(fNorm * (freqSteps - 1)))));
    }
    drawPolyline(points, "rgba(255, 255, 255, 0.1)", 0.65);
  }

  const activeMode = state.dominant || modes[0];
  const activeFreqNorm = clamp((activeMode.freq - minFreq) / (maxFreq - minFreq), 0, 1);
  drawPolyline([project(0, activeFreqNorm, 0.02), project(1, activeFreqNorm, 0.02)], rgba(activeMode.color, 0.72), Math.max(1.4, width / 950));

  context.save();
  context.fillStyle = "rgba(222, 244, 244, 0.94)";
  context.font = `850 ${Math.max(13, Math.floor(width / 66))}px system-ui`;
  context.textAlign = "left";
  context.fillText("Spectrogram", width * 0.43, height * 0.08);
  context.font = `750 ${Math.max(10, Math.floor(width / 108))}px system-ui`;
  context.fillStyle = "rgba(190, 212, 205, 0.82)";
  context.fillText(`${activeMode.key} ridge ${(activeMode.freq / 1000).toFixed(2)} kHz | score ${(state.risk * 100).toFixed(1)}/100`, width * 0.43, height * 0.12);
  context.restore();

  const freqLabels = [
    { value: 0, label: "0.2k" },
    { value: (1120 - minFreq) / (maxFreq - minFreq), label: "1.1k" },
    { value: (2320 - minFreq) / (maxFreq - minFreq), label: "2.3k" },
    { value: (3820 - minFreq) / (maxFreq - minFreq), label: "3.8k" },
    { value: 1, label: "5.0k" },
  ];
  context.save();
  context.fillStyle = "rgba(210, 236, 238, 0.9)";
  context.font = `750 ${Math.max(10, Math.floor(width / 95))}px system-ui`;
  context.textAlign = "right";
  freqLabels.forEach((tick) => {
    const p = project(0, clamp(tick.value, 0, 1), 0);
    context.fillText(tick.label, p.x - 12, p.y + 4);
  });
  const axisPoint = project(0, 0.54, 0);
  context.translate(axisPoint.x - width * 0.09, axisPoint.y);
  context.rotate(-Math.PI / 2);
  context.textAlign = "center";
  context.fillText("Frequency (Hz)", 0, 0);
  context.restore();

  context.save();
  context.fillStyle = "rgba(210, 236, 238, 0.9)";
  context.font = `750 ${Math.max(10, Math.floor(width / 95))}px system-ui`;
  context.textAlign = "center";
  context.fillText("Time (s)", originX + plotW * 0.52, height - 16);
  ["0.0", "0.8", "1.6", "2.4", "3.2", "4.0"].forEach((label, index) => {
    const p = project(index / 5, 0, 0);
    context.fillText(label, p.x, p.y + 24);
  });
  context.restore();

  const barX = width - Math.max(44, width * 0.044);
  const barY = height * 0.17;
  const barW = Math.max(14, width * 0.012);
  const barH = height * 0.62;
  const gradient = context.createLinearGradient(0, barY + barH, 0, barY);
  for (let i = 0; i <= 6; i += 1) gradient.addColorStop(i / 6, spectrogramColor(i / 6, 1));
  context.fillStyle = gradient;
  context.fillRect(barX, barY, barW, barH);
  context.strokeStyle = "rgba(210, 236, 238, 0.55)";
  context.lineWidth = 1;
  context.strokeRect(barX, barY, barW, barH);
  context.fillStyle = "rgba(210, 236, 238, 0.9)";
  context.font = `750 ${Math.max(10, Math.floor(width / 105))}px system-ui`;
  context.textAlign = "right";
  for (let db = 18; db <= 78; db += 6) {
    const ratio = (db - 18) / 60;
    const y = barY + barH - ratio * barH;
    context.fillText(db.toFixed(2), barX - 10, y + 4);
    context.strokeStyle = "rgba(4, 6, 6, 0.48)";
    context.beginPath();
    context.moveTo(barX, y);
    context.lineTo(barX + barW, y);
    context.stroke();
  }
  context.save();
  context.translate(barX - 34, barY + barH * 0.5);
  context.rotate(-Math.PI / 2);
  context.textAlign = "center";
  context.fillStyle = "rgba(210, 236, 238, 0.9)";
  context.fillText("dB SPL pk", 0, 0);
  context.restore();

  context.save();
  const corner = width * 0.034;
  context.strokeStyle = "rgba(210, 236, 238, 0.86)";
  context.lineWidth = Math.max(1.3, width / 1050);
  context.beginPath();
  context.moveTo(corner, height * 0.08);
  context.bezierCurveTo(corner + 12, height * 0.08, corner + 2, height * 0.12, corner + 14, height * 0.12);
  context.bezierCurveTo(corner + 26, height * 0.12, corner + 16, height * 0.08, corner + 28, height * 0.08);
  context.bezierCurveTo(corner + 40, height * 0.08, corner + 30, height * 0.12, corner + 42, height * 0.12);
  context.lineTo(corner + 52, height * 0.12);
  context.stroke();
  context.restore();
}

function drawWaveform() {
  const canvas = els.waveform;
  const context = ctx.waveform;
  resizeCanvas(canvas);
  const { width, height } = canvas;

  context.fillStyle = "#080a09";
  context.fillRect(0, 0, width, height);
  drawGrid(context, width, height);

  context.strokeStyle = "#57d9d0";
  context.lineWidth = 2;
  context.beginPath();
  state.waveform.forEach((sample, index) => {
    const x = (index / (state.waveform.length - 1)) * width;
    const y = height * 0.5 - clamp(sample, -1.15, 1.15) * height * 0.34;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();

  context.strokeStyle = "rgba(241,184,77,0.9)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(0, height * 0.5);
  context.lineTo(width, height * 0.5);
  context.stroke();
}

function drawTrend() {
  const canvas = els.trend;
  const context = ctx.trend;
  resizeCanvas(canvas);
  const { width, height } = canvas;
  const history = state.trend.slice(-160);

  context.fillStyle = "#080a09";
  context.fillRect(0, 0, width, height);
  drawGrid(context, width, height);

  const drawLine = (selector, color, scale, offset = 0) => {
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.beginPath();
    history.forEach((point, index) => {
      const x = history.length <= 1 ? 0 : (index / (history.length - 1)) * width;
      const y = height - clamp(selector(point) * scale + offset, 0, 1) * height;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
  };

  drawLine((point) => point.risk, "#ef665f", 0.92, 0.04);
  drawLine((point) => Math.abs(point.trim), "#57d9d0", 1.6, 0.02);

  context.fillStyle = "rgba(240,245,239,0.72)";
  context.font = `${Math.max(11, Math.floor(width / 62))}px system-ui`;
  context.fillText("red: model score", 14, 22);
  context.fillText("cyan: dO/F correction magnitude", 14, 42);
}

function drawForecastTrajectory(forecast, uncertainty) {
  const canvas = els.forecastCanvas;
  const context = ctx.forecast;
  if (!canvas || !context || !forecast) return;
  resizeCanvas(canvas);
  const { width, height } = canvas;
  const padding = { top: 28, right: 26, bottom: 38, left: 46 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const x = (ms) => padding.left + (ms / 500) * plotWidth;
  const y = (risk) => padding.top + (1 - risk) * plotHeight;

  context.fillStyle = "#080b0b";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(176, 206, 202, 0.12)";
  context.lineWidth = 1;
  for (let step = 0; step <= 4; step += 1) {
    const yy = padding.top + (step / 4) * plotHeight;
    context.beginPath();
    context.moveTo(padding.left, yy);
    context.lineTo(width - padding.right, yy);
    context.stroke();
  }
  [0, 100, 250, 500].forEach((ms) => {
    const xx = x(ms);
    context.beginPath();
    context.moveTo(xx, padding.top);
    context.lineTo(xx, height - padding.bottom);
    context.stroke();
  });

  const upper = forecast.points.map((point) => ({ ms: point.ms, risk: clamp(point.risk + uncertainty.halfWidth, 0, 1) }));
  const lower = [...forecast.points].reverse().map((point) => ({ ms: point.ms, risk: clamp(point.risk - uncertainty.halfWidth, 0, 1) }));
  context.beginPath();
  [...upper, ...lower].forEach((point, index) => {
    if (index === 0) context.moveTo(x(point.ms), y(point.risk));
    else context.lineTo(x(point.ms), y(point.risk));
  });
  context.closePath();
  context.fillStyle = "rgba(87, 217, 208, 0.14)";
  context.fill();

  context.beginPath();
  forecast.points.forEach((point, index) => {
    if (index === 0) context.moveTo(x(point.ms), y(point.risk));
    else context.lineTo(x(point.ms), y(point.risk));
  });
  context.strokeStyle = riskColor(forecast.points[forecast.points.length - 1].risk);
  context.lineWidth = Math.max(2, width / 520);
  context.stroke();

  forecast.points.forEach((point) => {
    context.beginPath();
    context.arc(x(point.ms), y(point.risk), Math.max(3, width / 210), 0, Math.PI * 2);
    context.fillStyle = point.ms ? "#f1b84d" : "#57d9d0";
    context.fill();
  });

  context.fillStyle = "rgba(210, 233, 229, 0.78)";
  context.font = `${Math.max(10, Math.floor(width / 82))}px system-ui`;
  context.textAlign = "center";
  [0, 100, 250, 500].forEach((ms) => context.fillText(ms ? `+${ms} ms` : "Now", x(ms), height - 14));
  context.textAlign = "right";
  [0, 25, 50, 75, 100].forEach((percent) => context.fillText(`${percent}`, padding.left - 8, y(percent / 100) + 4));
  context.textAlign = "left";
  context.fillStyle = "rgba(219, 239, 236, 0.93)";
  context.font = `800 ${Math.max(11, Math.floor(width / 63))}px system-ui`;
  context.fillText("Uncalibrated forecast band", padding.left, 18);
}

function drawControlComparison(comparison) {
  const canvas = els.controlComparisonCanvas;
  const context = ctx.controlComparison;
  if (!canvas || !context || !comparison) return;
  resizeCanvas(canvas);
  const { width, height } = canvas;
  const padding = { top: 24, right: 24, bottom: 34, left: 42 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const x = (time) => padding.left + (time / 4) * plotWidth;
  const y = (amplitude) => padding.top + (1 - clamp(amplitude / 1.2, 0, 1)) * plotHeight;

  context.fillStyle = "#080b0b";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(176, 206, 202, 0.12)";
  context.lineWidth = 1;
  for (let step = 0; step <= 4; step += 1) {
    const yy = padding.top + (step / 4) * plotHeight;
    context.beginPath();
    context.moveTo(padding.left, yy);
    context.lineTo(width - padding.right, yy);
    context.stroke();
  }

  const traces = [
    { key: "noIntervention", color: "#ef665f", label: "No intervention" },
    { key: "threshold", color: "#f1b84d", label: "Threshold control" },
    { key: "predictive", color: "#57d9d0", label: "Predictive control" },
  ];
  traces.forEach(({ key, color }) => {
    const series = comparison[key].samples;
    context.beginPath();
    series.forEach((point, index) => {
      if (index === 0) context.moveTo(x(point.time), y(point.amplitude));
      else context.lineTo(x(point.time), y(point.amplitude));
    });
    context.strokeStyle = color;
    context.lineWidth = Math.max(1.8, width / 720);
    context.stroke();
  });

  context.strokeStyle = "rgba(239, 102, 95, 0.56)";
  context.setLineDash([6, 5]);
  context.beginPath();
  context.moveTo(padding.left, y(0.72));
  context.lineTo(width - padding.right, y(0.72));
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = "rgba(239, 159, 150, 0.82)";
  context.font = `${Math.max(10, Math.floor(width / 88))}px system-ui`;
  context.fillText("illustrative response threshold", padding.left + 8, y(0.72) - 7);

  let legendX = padding.left;
  context.font = `800 ${Math.max(10, Math.floor(width / 85))}px system-ui`;
  traces.forEach(({ color, label }) => {
    context.fillStyle = color;
    context.fillRect(legendX, 9, 12, 3);
    context.fillStyle = "rgba(218, 238, 234, 0.84)";
    context.fillText(label, legendX + 17, 14);
    legendX += context.measureText(label).width + 34;
  });
  context.fillStyle = "rgba(210, 233, 229, 0.72)";
  context.font = `${Math.max(10, Math.floor(width / 95))}px system-ui`;
  context.textAlign = "center";
  [0, 1, 2, 3, 4].forEach((time) => context.fillText(`${time.toFixed(0)} s`, x(time), height - 12));
  context.textAlign = "right";
  [0, 0.3, 0.6, 0.9, 1.2].forEach((value) => context.fillText(value.toFixed(1), padding.left - 8, y(value) + 4));
}

function updateResearchInterface(research, analysis, displayFreq) {
  if (!research) return;
  const { forecast, uncertainty, sensors, controlComparison } = research;
  const forecastByMs = Object.fromEntries(forecast.points.map((point) => [point.ms, point.risk]));
  els.forecastNow.textContent = `Now ${(forecastByMs[0] * 100).toFixed(1)}/100`;
  els.forecast100.textContent = `${(forecastByMs[100] * 100).toFixed(1)}/100`;
  els.forecast250.textContent = `${(forecastByMs[250] * 100).toFixed(1)}/100`;
  els.forecast500.textContent = `${(forecastByMs[500] * 100).toFixed(1)}/100`;
  els.forecastInterval.textContent = `${(uncertainty.lower * 100).toFixed(0)}–${(uncertainty.upper * 100).toFixed(0)}/100`;
  els.forecastQuality.textContent = `${uncertainty.quality}. Model spread is uncalibrated.`;
  els.forecastCaption.textContent = `${forecast.description} It is a research forecast, not a validated early-warning claim.`;

  const damping = clamp(-analysis.growth * 8, -1, 1);
  const drift = (displayFreq - state.previousDisplayFrequency) / 1000;
  els.physicsDamping.textContent = `${damping >= 0 ? "+" : ""}${damping.toFixed(2)} ${damping >= 0 ? "decay" : "growth"}`;
  els.physicsDrift.textContent = `${drift >= 0 ? "+" : ""}${drift.toFixed(3)} kHz/window`;
  if (Number.isFinite(sensors.rayleigh)) {
    els.rayleighValue.textContent = `${sensors.rayleigh.toFixed(3)} supplied`;
    els.rayleighText.textContent = "A supplied Rayleigh-like field value is shown. Validate its spatial/temporal integration before using it as a combustion-driving indicator.";
  } else {
    els.rayleighValue.textContent = sensors.proxyOrigin ? "Proxy only" : "Unavailable";
    els.rayleighText.textContent = "A defensible Rayleigh index needs fluctuating heat-release q′ as well as pressure p′; bundled pressure traces cannot establish it.";
  }

  els.sensorPressure.textContent = `${sensors.pressure.toFixed(3)} MPa`;
  els.sensorInjector.textContent = `${sensors.injectorDeltaP.toFixed(3)} MPa`;
  els.sensorThermal.textContent = `${sensors.temperature.toFixed(0)} K ${sensors.hasTemperature ? "input" : "proxy"}`;
  els.sensorStructural.textContent = `${sensors.acceleration.toFixed(3)} g ${sensors.hasAcceleration ? "input" : "proxy"}`;
  els.fusionScore.textContent = sensors.independentCount
    ? `Fusion guardrail: ${(sensors.fusionRisk * 100).toFixed(1)}/100`
    : "Fusion status: pressure-led";
  els.fusionText.textContent = `${sensors.evidenceState}. Derived proxies remain excluded from independent-evidence claims.`;

  els.comparisonNoPeak.textContent = controlComparison.noIntervention.peak.toFixed(2);
  els.comparisonThresholdPeak.textContent = controlComparison.threshold.peak.toFixed(2);
  els.comparisonPredictivePeak.textContent = controlComparison.predictive.peak.toFixed(2);
  els.comparisonLead.textContent = `${Math.round(controlComparison.lead * 1000)} ms`;
  els.comparisonCaption.textContent = "Normalized, illustrative plant response driven by current replay risk and growth. It is not CFD-calibrated and does not demonstrate real engine suppression.";

  drawForecastTrajectory(forecast, uncertainty);
  drawControlComparison(controlComparison);
}

function updateTwinLayerInterface(research) {
  const sensors = research?.sensors;
  const copy = {
    acoustic: {
      title: "Acoustic layer",
      detail: "Pressure mode lobes and spectral energy follow the active replay band.",
      source: "Source: pressure replay and spectral features",
      scope: "Acoustic + control behavior",
    },
    thermal: {
      title: "Thermal layer",
      detail: sensors?.hasTemperature
        ? "Color field follows the supplied temperature channel."
        : "Color field uses a clearly marked temperature proxy; import CFD temperature to validate it.",
      source: sensors?.hasTemperature ? "Source: supplied thermal channel" : "Source: derived temperature proxy",
      scope: "Thermal proxy + control behavior",
    },
    structural: {
      title: "Structural layer",
      detail: sensors?.hasAcceleration
        ? "Surface vibration is driven by the supplied structural acceleration channel."
        : "Surface vibration is a pressure-derived proxy; import FEA/accelerometer data to validate it.",
      source: sensors?.hasAcceleration ? "Source: supplied structural channel" : "Source: derived structural proxy",
      scope: "Structural proxy + control behavior",
    },
  }[state.physicsLayer];
  if (!copy) return;
  els.twinLayerTitle.textContent = copy.title;
  els.twinLayerDetail.textContent = copy.detail;
  els.twinLayerSource.textContent = copy.source;
  els.systemLayerScope.textContent = copy.scope;
}

function pushTelemetryLog(row) {
  if (state.externalFrame && !state.replayAdvanced) return;
  if (!state.externalFrame && state.frame % 4 !== 0) return;
  state.logRows.unshift(row);
  state.logRows = state.logRows.slice(0, 9);
  renderTelemetryLog();
}

function renderTelemetryLog() {
  els.telemetryBody.replaceChildren();
  state.logRows.forEach((row) => {
    const tr = document.createElement("tr");
    [
      row.packet,
      row.pressure,
      row.mixture,
      row.injector,
      row.frequency,
      row.risk,
      row.mode,
      row.action,
    ].forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    els.telemetryBody.appendChild(tr);
  });
}

function updateUI(analysis) {
  const riskPercent = Math.round(analysis.risk * 100);
  const riskDisplay = (analysis.risk * 100).toFixed(1);
  const color = riskColor(analysis.risk);
  const mode = analysis.dominant;
  const pressure = Number.isFinite(state.externalFrame?.pressure)
    ? state.externalFrame.pressure
    : state.telemetry.pressure + state.telemetry.sensorBias;
  const mixture = Number.isFinite(state.externalFrame?.mixture) ? state.externalFrame.mixture : state.telemetry.mixture;
  const injectorDeltaP = Number.isFinite(state.externalFrame?.injectorDp)
    ? state.externalFrame.injectorDp
    : state.telemetry.injectorDp;
  const displayFreq = Number.isFinite(state.externalFrame?.frequencyHz)
    ? state.externalFrame.frequencyHz
    : mode.freq + state.frequencyWalk + seededNoise() * 18;
  const pressureDelta = (state.waveform[state.waveform.length - 1] + state.telemetry.sensorBias) * 0.22;
  const measuredRate = state.telemetry.sampleRate;
  state.telemetry.margin = randomWalk(
    state.telemetry.margin,
    (1 - analysis.risk) * 100 - Math.abs(state.controlTrim) * 18,
    2.8,
    0.16,
    0,
    99,
  );
  const stabilityMargin = state.telemetry.margin;
  const research = computeResearchState(analysis, pressure, injectorDeltaP, displayFreq);
  state.research = research;

  els.riskGauge.style.setProperty("--risk", `${riskPercent}%`);
  els.riskGauge.style.setProperty("--risk-color", color);
  els.riskValue.textContent = riskDisplay;
  els.topRisk.textContent = `${riskDisplay}/100`;
  els.topRisk.style.color = color;
  els.modePill.textContent = state.externalFrame
    ? `CSV-seeded replay: ${mode.key} mode band`
    : scenarios[state.scenario].label;
  els.dominantMode.textContent = `${mode.name} (${(mode.freq / 1000).toFixed(2)} kHz)`;
  els.latency.textContent = state.edgeModel && Number.isFinite(state.inferenceMs)
    ? `${state.inferenceMs.toFixed(2)} ms`
    : "--";
  const correcting = els.armedToggle.checked && Math.abs(state.controlTrim) > 0.035;
  els.edgeState.textContent = !els.armedToggle.checked ? "MONITOR" : correcting ? "CORRECT" : "ARMED";
  els.edgeState.style.color = !els.armedToggle.checked ? "#f1b84d" : correcting ? "#57d9d0" : "#63d98f";
  els.telemetryRate.textContent = `${measuredRate.toFixed(2)} kSa/s`;

  const riskState =
    analysis.risk > 0.72 ? "Model score is in the high demonstration band." :
    analysis.risk > 0.45 ? "Model score is in the watch demonstration band." :
    "Model score is in the low demonstration band.";

  const responseLabel = state.scenario === "abort"
    ? "Shutdown path"
    : !els.armedToggle.checked
      ? "Monitor only"
      : Math.abs(state.controlTrim) > 0.035
        ? "Bounded trim"
        : "Hold setpoint";

  els.assessmentSignal.textContent = `${mode.key} · ${(displayFreq / 1000).toFixed(2)} kHz`;
  els.assessmentClassification.textContent = `${riskDisplay}/100 ${analysis.risk > 0.72 ? "high" : analysis.risk > 0.45 ? "watch" : "low"}`;
  els.assessmentClassification.style.color = color;
  els.assessmentResponse.textContent = responseLabel;

  els.dominantText.textContent = `${riskState} Highest modeled mode band: ${mode.fullName}. Bars show spectral energy, not formal feature attribution.`;

  if (state.scenario === "abort") {
    els.controlAction.textContent = "Simulated shutdown recommendation";
    els.controlReason.textContent = "This drill exceeds simulated correction authority; no hardware command is sent.";
  } else if (!els.armedToggle.checked) {
    els.controlAction.textContent = "Human-in-the-loop monitor only";
    els.controlReason.textContent = "Closed-loop correction is disabled; dashboard keeps reporting risk.";
  } else if (analysis.risk > 0.45) {
    els.controlAction.textContent = `Simulate dO/F ${state.controlTrim.toFixed(3)} micro-trim`;
    els.controlReason.textContent = "The software controller computes a bounded setpoint change; it is not sent to an actuator.";
  } else {
    els.controlAction.textContent = "Simulate holding injector setpoints";
    els.controlReason.textContent = "The displayed mode-band energy is inside this demo's nominal range.";
  }

  const scores = analysis.modeScores;
  els.barL2.style.width = `${Math.round(clamp(scores[0].score, 0.04, 1) * 100)}%`;
  els.barT1.style.width = `${Math.round(clamp(scores[1].score, 0.04, 1) * 100)}%`;
  els.barT2.style.width = `${Math.round(clamp(scores[2].score, 0.04, 1) * 100)}%`;

  els.pressureReadout.textContent = `${pressureDelta >= 0 ? "+" : ""}${pressureDelta.toFixed(3)} MPa`;
  els.trimReadout.textContent = `dO/F ${state.controlTrim.toFixed(3)}`;
  els.trimMetric.textContent = `dO/F ${state.controlTrim.toFixed(3)}`;
  els.pressureMetric.textContent = `${pressure.toFixed(3)} MPa`;
  els.mixtureMetric.textContent = `${mixture.toFixed(3)} O/F`;
  els.injectorMetric.textContent = `${injectorDeltaP.toFixed(3)} MPa`;
  els.frequencyMetric.textContent = `${(displayFreq / 1000).toFixed(3)} kHz`;
  els.growthMetric.textContent = `${analysis.growth >= 0 ? "+" : ""}${(analysis.growth * 16).toFixed(3)}/s`;
  const packetLabel = String(state.externalFrame?.packet ?? state.packets).padStart(6, "0");
  els.packetMetric.textContent = packetLabel;
  els.marginMetric.textContent = `${Math.round(stabilityMargin)}%`;
  els.streamClock.textContent = `T+${state.time.toFixed(2)} s`;
  els.overviewRisk.textContent = `${riskDisplay}/100`;
  els.overviewHeroMode.textContent = `${mode.key} · ${(displayFreq / 1000).toFixed(2)} kHz`;
  els.overviewSense.textContent = `Pch ${pressure.toFixed(3)} MPa`;
  els.overviewInference.textContent = `${mode.key} · ${riskDisplay}/100 score`;
  if (state.scenario === "abort") {
    els.overviewDecision.textContent = "Shutdown recommendation";
    els.overviewDecisionDetail.textContent = "Demonstration threshold exceeded; no command leaves the browser.";
  } else if (!els.armedToggle.checked) {
    els.overviewDecision.textContent = "Monitor only";
    els.overviewDecisionDetail.textContent = "Closed-loop correction is disabled for this replay.";
  } else if (Math.abs(state.controlTrim) > 0.035) {
    els.overviewDecision.textContent = `Simulate trim ${state.controlTrim.toFixed(3)}`;
    els.overviewDecisionDetail.textContent = "Bounded dO/F adjustment is calculated in the browser.";
  } else {
    els.overviewDecision.textContent = "Hold simulated setpoint";
    els.overviewDecisionDetail.textContent = "Mode energy remains inside the demonstration hold range.";
  }
  els.overviewMode.textContent = `${mode.name}`;
  els.overviewAction.textContent = state.scenario === "abort" ? "ABORT" : Math.abs(state.controlTrim) > 0.035 ? "TRIM" : "HOLD";
  els.overviewModel.textContent = state.edgeModel ? "Browser Tiny MLP" : "Fallback";
  els.systemPressure.textContent = `Pch ${pressure.toFixed(3)} MPa`;
  els.systemRisk.textContent = `${riskDisplay}/100`;
  els.systemTrim.textContent = `dO/F ${state.controlTrim.toFixed(3)}`;
  els.systemAction.textContent = state.scenario === "abort" ? "ABORT" : Math.abs(state.controlTrim) > 0.035 ? "TRIM" : "HOLD";
  els.systemMode.textContent = `${mode.key} mode at ${(displayFreq / 1000).toFixed(3)} kHz`;
  els.transparentRisk.textContent = `${riskDisplay}/100`;
  els.transparentRisk.style.color = color;
  els.transparentMode.textContent = `${mode.name} pressure lobe at ${(displayFreq / 1000).toFixed(3)} kHz.`;
  els.transparentTrim.textContent = `dO/F ${state.controlTrim.toFixed(3)}`;
  els.transparentAction.textContent = `${els.systemAction.textContent} command mirrors the edge safety loop.`;
  updateResearchInterface(research, analysis, displayFreq);
  updateTwinLayerInterface(research);
  state.previousDisplayFrequency = displayFreq;
  const blueprintRisk = document.getElementById("blueprintRisk");
  const blueprintMode = document.getElementById("blueprintMode");
  if (blueprintRisk) {
    blueprintRisk.textContent = `${riskDisplay}/100`;
    blueprintRisk.style.color = color;
    blueprintMode.textContent = `${mode.name} at ${(displayFreq / 1000).toFixed(3)} kHz.`;
    const modeOverlay = document.getElementById("blueprintModeOverlay");
    if (modeOverlay) modeOverlay.textContent = `${mode.key} / ${(displayFreq / 1000).toFixed(2)} kHz`;
    const hotspotDetail = document.getElementById("blueprintHotspotDetail");
    const modeShapeText = {
      L2: "2 AXIAL PRESSURE LOBES",
      T1: "2 OPPOSING TRANSVERSE LOBES",
      T2: "4 TRANSVERSE PRESSURE LOBES",
    };
    if (hotspotDetail) hotspotDetail.textContent = modeShapeText[mode.key] || "MODE HOTSPOTS";
  }
  const chamberRiskClass =
    analysis.risk > 0.72 ? "risk-critical" :
    analysis.risk > 0.42 ? "risk-watch" :
    "risk-safe";
  els.systemChamber.classList.remove("risk-idle", "risk-safe", "risk-watch", "risk-critical");
  els.systemChamber.classList.add(chamberRiskClass);
  const chamberIntensity = clamp(analysis.risk, 0.18, 1);
  els.systemChamber.style.setProperty("--risk-opacity", chamberIntensity.toFixed(3));
  els.systemChamber.style.setProperty("--core-opacity", (0.62 + chamberIntensity * 0.34).toFixed(3));
  els.systemChamber.style.setProperty("--hotspot-alpha", (chamberIntensity * 0.58).toFixed(3));
  els.systemChamber.style.setProperty("--ring-alpha", (chamberIntensity * 0.58).toFixed(3));
  els.systemChamber.style.setProperty("--ring-opacity", (0.18 + chamberIntensity * 0.6).toFixed(3));
  els.systemChamber.style.setProperty("--mode-position", `${clamp((displayFreq / maxFreq) * 100, 16, 86).toFixed(1)}%`);
  drawEngineTwin({
    risk: analysis.risk,
    mode,
    pressure,
    displayFreq,
    trim: state.controlTrim,
    action: els.systemAction.textContent,
  });
  drawTransparentEngineTwin({
    risk: analysis.risk,
    mode,
    pressure,
    displayFreq,
    trim: state.controlTrim,
    action: els.systemAction.textContent,
  });

  pushTelemetryLog({
    packet: packetLabel,
    pressure: pressure.toFixed(3),
    mixture: mixture.toFixed(3),
    injector: injectorDeltaP.toFixed(3),
    frequency: (displayFreq / 1000).toFixed(3),
    risk: `${riskDisplay}/100`,
    mode: mode.key,
    action: state.scenario === "abort" ? "ABORT" : Math.abs(state.controlTrim) > 0.035 ? "TRIM" : "HOLD",
  });

  els.sensitivityValue.textContent = `${els.sensitivity.value}%`;
  els.authorityValue.textContent = `${els.authority.value}%`;
  els.replayHoldValue.textContent = `${((Number(els.replayHold.value) * frameMs) / 1000).toFixed(1)} s`;
}

function tick() {
  if (!state.running || !state.replayReady) return;
  state.frame += 1;
  state.externalFrame = nextReplayFrame();
  const samples = generateSamples();
  const spectrum = computeSpectrum(samples);
  const baseAnalysis = analyze(samples, spectrum);
  const inferenceStartedAt = performance.now();
  const trainedAnalysis = runEdgeModel(samples, baseAnalysis);
  state.inferenceMs = performance.now() - inferenceStartedAt;
  const analysis = applyReplayAnalysis(trainedAnalysis);
  const displaySpectrum = alignSpectrumWithDecision(spectrum, analysis);
  updateControl(analysis);
  state.trend.push({ risk: analysis.risk, trim: state.controlTrim });
  if (state.trend.length > 220) state.trend.shift();
  drawWaterfall(displaySpectrum);
  drawWaveform();
  drawTrend();
  updateUI(analysis);
}

document.querySelectorAll("[data-scenario]").forEach((button) => {
  button.addEventListener("click", () => setScenario(button.dataset.scenario));
});

document.querySelectorAll("[data-twin-layer]").forEach((button) => {
  button.addEventListener("click", () => {
    state.physicsLayer = button.dataset.twinLayer;
    document.querySelectorAll("[data-twin-layer]").forEach((layerButton) => {
      layerButton.classList.toggle("active", layerButton.dataset.twinLayer === state.physicsLayer);
    });
    updateTwinLayerInterface(state.research);
    drawEngineTwin();
    drawTransparentEngineTwin();
  });
});

function parseCsvLine(line) {
  const cells = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += char;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function normalizeKey(key) {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function readNumber(row, keys) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== "") {
      const numeric = Number(String(value).replace(/%/g, ""));
      if (Number.isFinite(numeric)) return numeric;
    }
  }
  return undefined;
}

function parseTelemetryCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map(normalizeKey);
  const rows = [];

  lines.slice(1).forEach((line) => {
    const cells = parseCsvLine(line);
    const raw = {};
    headers.forEach((header, index) => {
      raw[header] = cells[index] ?? "";
    });

    const freqHz = readNumber(raw, ["frequencyhz", "freqhz", "dominantfrequencyhz", "dominantfreqhz", "modefrequencyhz"]);
    const freqKHz = readNumber(raw, ["frequencykhz", "freqkhz", "dominantfrequencykhz", "dominantfreqkhz", "modefrequencykhz"]);

    const frame = {
      pressure: readNumber(raw, ["pressure", "pressurempa", "pch", "pchmpa", "chamberpressure", "chamberpressurempa"]),
      mixture: readNumber(raw, ["mixture", "mixtureof", "of", "ofratio", "mixtureratio"]),
      injectorDp: readNumber(raw, ["injectordp", "injectordpmpa", "injectordeltap", "injectordeltapmpa", "dpinjector"]),
      frequencyHz: Number.isFinite(freqHz) ? freqHz : Number.isFinite(freqKHz) ? freqKHz * 1000 : undefined,
      sampleRate: readNumber(raw, ["samplerate", "samplerateksa", "telemetry", "telemetryksa", "ksamplerate"]),
      growth: readNumber(raw, ["growth", "growthrate", "growthrates"]),
      temperatureK: readNumber(raw, ["temperaturek", "temperaturekproxy", "chambertemperaturek", "thermalfieldk"]),
      accelerationG: readNumber(raw, ["accelerationg", "accelerationgproxy", "accelg", "structuralaccelerationg"]),
      heatReleaseProxy: readNumber(raw, ["heatreleaseproxy", "heatrelease", "qprimeproxy", "heatfluxproxy"]),
      rayleighIndex: readNumber(raw, ["rayleighindex", "rayleighproxy"]),
      sensorOrigin: raw.sensororigin || raw.fieldsource || raw.source || "",
    };

    if (
      Object.values(frame).some((value) => Number.isFinite(value))
    ) {
      rows.push(frame);
    }
  });

  return rows;
}

els.csvButton.addEventListener("click", () => {
  els.csvInput.click();
});

function loadReplayRows(rows, sourceLabel, autoStart = false) {
  state.replayRows = rows;
  state.replayIndex = 0;
  state.replayHoldTicks = 0;
  state.replayFrame = null;
  state.replayPacket = 0;
  state.replayReady = true;
  state.running = autoStart;
  state.logRows = [];
  state.heatRows = [];
  state.trend = [];
  state.packets = 0;
  state.time = 0;
  state.frame = 0;
  state.externalFrame = null;
  state.previousModelRms = 0;
  state.previousModeEnergy = 0.18;
  els.dataSource.textContent = sourceLabel;
  els.runToggle.disabled = false;
  els.runIcon.textContent = autoStart ? "Pause" : "Start";
  els.edgeState.textContent = autoStart ? "ARMED" : "READY";
  els.edgeState.style.color = autoStart ? "#63d98f" : "#57d9d0";
  els.streamClock.textContent = "T+0.00 s";
  renderTelemetryLog();
  drawEngineTwin({ action: autoStart ? "HOLD" : "READY" });
  drawTransparentEngineTwin({ action: autoStart ? "HOLD" : "READY" });
}

async function loadReplayText(text, sourceLabel, autoStart = false) {
  const rows = parseTelemetryCsv(text);
  if (!rows.length) {
    els.dataSource.textContent = "CSV rejected: no telemetry columns";
    return false;
  }

  loadReplayRows(rows, sourceLabel, autoStart);
  return true;
}

async function loadBundledReplay(fileName, autoStart = false) {
  try {
    const response = await fetch(fileName, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const loaded = await loadReplayText(await response.text(), `Built-in replay: ${fileName}`, autoStart);
    if (loaded) setView("console");
  } catch (error) {
    els.dataSource.textContent = `Built-in replay unavailable: ${fileName}`;
    setView("console");
  }
}

els.csvInput.addEventListener("change", async () => {
  const file = els.csvInput.files?.[0];
  if (!file) return;

  const text = await file.text();
  await loadReplayText(text, `CSV replay: ${file.name}`);
});

document.querySelectorAll("[data-replay-source]").forEach((button) => {
  button.addEventListener("click", () => {
    loadBundledReplay(button.dataset.replaySource, button.dataset.replayAutostart === "true");
  });
});

els.runToggle.addEventListener("click", () => {
  if (!state.replayReady) return;
  state.running = !state.running;
  els.runIcon.textContent = state.running ? "Pause" : "Start";
});

els.sensitivity.addEventListener("input", () => {
  els.sensitivityValue.textContent = `${els.sensitivity.value}%`;
});

els.authority.addEventListener("input", () => {
  els.authorityValue.textContent = `${els.authority.value}%`;
});

els.replayHold.addEventListener("input", () => {
  els.replayHoldValue.textContent = `${((Number(els.replayHold.value) * frameMs) / 1000).toFixed(1)} s`;
});

function setView(viewName) {
  document.querySelectorAll(".view-page").forEach((page) => {
    page.classList.toggle("active", page.id === `view-${viewName}`);
  });
  document.querySelectorAll("[data-view-target]").forEach((button) => {
    button.classList.toggle("active", button.dataset.viewTarget === viewName);
  });

  if (viewName === "overview") {
    requestAnimationFrame(() => {
      initEngineCad();
      renderEngineCad();
    });
  } else if (viewName === "console") {
    requestAnimationFrame(() => {
      drawWaterfall(computeSpectrum(state.waveform));
      drawWaveform();
      drawTrend();
    });
  } else if (viewName === "system") {
    requestAnimationFrame(() => {
      initEngineCad();
      drawEngineTwin();
    });
  } else if (viewName === "transparent") {
    requestAnimationFrame(() => {
      initEngineCad();
      if (state.engineCad.ready) renderEngineCad({ transparent: true });
      else drawTransparentEngineTwin();
    });
  } else if (viewName === "blueprint") {
    requestAnimationFrame(() => {
      initEngineCad();
      renderEngineCad();
    });
  } else if (viewName === "training") {
    requestAnimationFrame(() => {
      if (state.research?.forecast) {
        drawForecastTrajectory(state.research.forecast, state.research.uncertainty);
        drawControlComparison(state.research.controlComparison);
      }
    });
  }
}

document.querySelectorAll("[data-view-target]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.viewTarget));
});

function bindEngineViewportControls() {
  const targets = [els.engine, els.engineCad, els.transparentEngine, document.getElementById("blueprintEngineCanvas")].filter(Boolean);
  if (!targets.length) return;

  const stopDrag = (event) => {
    if (!state.engineView.dragging) return;
    state.engineView.dragging = false;
    targets.forEach((canvas) => {
      canvas.closest(".engine-schematic, .transparent-viewport")?.classList.remove("is-dragging");
    });
    const target = event?.currentTarget;
    if (event?.pointerId !== undefined && target?.hasPointerCapture?.(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
  };

  targets.forEach((canvas) => {
    canvas.addEventListener("pointerdown", (event) => {
      canvas.focus();
      state.engineView.dragging = true;
      state.engineView.lastX = event.clientX;
      state.engineView.lastY = event.clientY;
      canvas.closest(".engine-schematic, .transparent-viewport")?.classList.add("is-dragging");
      canvas.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!state.engineView.dragging) return;
      const dx = event.clientX - state.engineView.lastX;
      const dy = event.clientY - state.engineView.lastY;
      state.engineView.lastX = event.clientX;
      state.engineView.lastY = event.clientY;
      state.engineView.yaw += dx * 0.0075;
      state.engineView.pitch = clamp(state.engineView.pitch + dy * 0.0055, -0.58, 0.58);
      updateEngineViewReadout();
      drawEngineTwin();
      drawTransparentEngineTwin();
    });

    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    canvas.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const scale = event.deltaY > 0 ? 0.92 : 1.08;
        state.engineView.zoom = clamp(state.engineView.zoom * scale, 0.72, 1.55);
        updateEngineViewReadout();
        drawEngineTwin();
        drawTransparentEngineTwin();
      },
      { passive: false },
    );

    canvas.addEventListener("dblclick", resetEngineView);
    canvas.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 0.12 : 0.06;
      let handled = true;
      if (event.key === "ArrowLeft") state.engineView.yaw -= step;
      else if (event.key === "ArrowRight") state.engineView.yaw += step;
      else if (event.key === "ArrowUp") state.engineView.pitch = clamp(state.engineView.pitch - step, -0.58, 0.58);
      else if (event.key === "ArrowDown") state.engineView.pitch = clamp(state.engineView.pitch + step, -0.58, 0.58);
      else if (event.key === "+" || event.key === "=") state.engineView.zoom = clamp(state.engineView.zoom * 1.08, 0.72, 1.55);
      else if (event.key === "-" || event.key === "_") state.engineView.zoom = clamp(state.engineView.zoom * 0.92, 0.72, 1.55);
      else if (event.key === "0") resetEngineView();
      else handled = false;

      if (handled) {
        event.preventDefault();
        updateEngineViewReadout();
        drawEngineTwin();
        drawTransparentEngineTwin();
      }
    });
  });

  els.engineReset?.addEventListener("click", resetEngineView);
  els.transparentReset?.addEventListener("click", resetEngineView);
  document.getElementById("blueprintReset")?.addEventListener("click", resetEngineView);
  updateEngineViewReadout();
}

async function loadTrainedEdgeModel() {
  try {
    const response = await fetch("aeroguard_edge_model.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    state.edgeModel = await response.json();
    const training = state.edgeModel.training;
    els.edgeModelName.textContent = state.edgeModel.name || "CFD-trained edge model";
    const modelKind = state.edgeModel.riskHead?.type === "tiny-mlp-regression" ? "Tiny MLP" : "Edge model";
    els.edgeModelMeta.textContent = `${modelKind} runs in this browser. ${training?.windowCount ?? "?"} overlapping windows from ${
      training?.sourceFiles?.length ?? 4
    } traces; ${(training?.riskMae ?? 0).toFixed(3)} training-fit MAE (weak targets, no held-out set).`;
    els.trainingModelName.textContent = state.edgeModel.name || "AeroGuard CFD Edge Model";
    els.trainingModelMeta.textContent = `Tiny MLP inference runs locally in the browser. Training used weak targets derived from the same pressure-feature family; runtime replay is synthetic, not raw CFD streaming.`;
    els.trainingFiles.textContent = String(training?.sourceFiles?.length ?? 4);
    els.trainingWindows.textContent = String(training?.windowCount ?? "?");
    els.trainingMae.textContent = (training?.riskMae ?? 0).toFixed(3);
    els.trainingHead.textContent =
      state.edgeModel.riskHead?.type === "tiny-mlp-regression" ? "Tiny MLP + spectral mode" : "Risk + mode";
    const validation = state.edgeModel.forecastHead?.validation;
    const validationClass = validation?.weakTargetClassification;
    els.validationMethod.textContent = validation?.method === "leave-one-source-trace-out"
      ? "Source-wise holdout"
      : "Validation unavailable";
    els.validationFolds.textContent = String(validation?.folds?.length ?? 0);
    els.validationMae.textContent = Number.isFinite(validation?.weakTargetMae)
      ? validation.weakTargetMae.toFixed(3)
      : "--";
    els.validationF1.textContent = Number.isFinite(validationClass?.f1)
      ? validationClass.f1.toFixed(2)
      : "--";
    els.validationFalseAlarms.textContent = String(validationClass?.falseAlarms ?? "--");
    els.validationCaveat.textContent = validation?.caveat || "No source-wise validation metadata is available.";
    document.getElementById("overviewTraces").textContent = String(training?.sourceFiles?.length ?? 4);
    document.getElementById("overviewWindows").textContent = String(training?.windowCount ?? "?");
    document.getElementById("overviewFeatures").textContent = String(state.edgeModel.featureKeys?.length ?? "?");
    document.getElementById("overviewMae").textContent = (training?.riskMae ?? 0).toFixed(3);
    const labels = training?.weakLabelCounts ?? {};
    document.getElementById("overviewClasses").textContent =
      `STABLE ${labels.STABLE ?? 0} · L2 ${labels.L2 ?? 0} · T1 ${labels.T1 ?? 0} · T2 ${labels.T2 ?? 0}`;
    updateTwinLayerInterface(state.research);
  } catch (error) {
    state.edgeModel = null;
    els.edgeModelName.textContent = "Heuristic fallback";
    els.edgeModelMeta.textContent = "Run through Live Server/localhost so the trained JSON model can be loaded.";
    els.trainingModelName.textContent = "Model not loaded";
    els.trainingModelMeta.textContent = "Run through localhost or Live Server to fetch aeroguard_edge_model.json.";
    els.validationMethod.textContent = "Model unavailable";
    els.validationCaveat.textContent = "Run through a static web server so the trained model artifact and validation metadata can load.";
  }
}

window.addEventListener("resize", () => {
  drawWaterfall(computeSpectrum(state.waveform));
  drawWaveform();
  drawTrend();
  if (state.research?.forecast) {
    drawForecastTrajectory(state.research.forecast, state.research.uncertainty);
    drawControlComparison(state.research.controlComparison);
  }
  drawEngineTwin();
  drawTransparentEngineTwin();
});

bindEngineViewportControls();
initEngineCad();
setScenario("nominal");
loadTrainedEdgeModel();
requestAnimationFrame(() => drawEngineTwin());
requestAnimationFrame(() => drawTransparentEngineTwin());
setInterval(tick, frameMs);
