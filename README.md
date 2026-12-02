# AeroGuard Twin

Software-in-the-loop research demonstrator for an aero-acoustic digital-twin workflow. It shows pressure-feature extraction, a small neural-network estimate, and a bounded simulated control response. It does not establish validated early-instability detection or engine-control capability.

## Concept

AeroGuard Twin explores an edge-AI safety-layer concept for high-performance propulsion. The browser prototype demonstrates pressure/acoustic feature processing, a model risk estimate, and operator visualization. The Three.js/WebGL engine is an illustrative CE-20-inspired layout, not verified engineering CAD. The model and control loop remain software-in-the-loop only.

The prototype includes:

- CFD pressure-monitor traces used for training, plus separate CSV-seeded synthetic replay.
- Edge-style acoustic feature extraction using Goertzel/FFT-like spectral energy estimates.
- A tiny MLP trained to reproduce heuristic, weakly labeled risk targets.
- Highest-scoring acoustic mode band across L2, T1, and T2.
- Mode-band energy indicators that show the spectral content behind the displayed mode (not formal post-hoc XAI attribution).
- A bounded, simulated `dO/F` correction output; no command is sent to hardware.
- A multi-page dashboard with overview, interactive CAD-style system view, CFD/AI model status, and operator console.

## How To Run Locally

Recommended local method:

1. Open this folder in VS Code.
2. Start the project with the Live Server extension.
3. Open the local URL, usually:

```text
http://127.0.0.1:5500/index.html
```

The app is static and uses only HTML, CSS, and JavaScript. No npm install is required for the dashboard.

Running through Live Server, GitHub Pages, or another static host is recommended because the dashboard loads `aeroguard_edge_model.json` with `fetch()`.

## Replay Workflow

Built-in replay:

1. Open `Operator Console`.
2. Click `Load unstable replay` or `Load stable replay`.
3. The bundled CSV telemetry loads automatically and replay starts.
4. Watch the model score, dominant mode, waterfall intensity, synthetic pressure waveform, and bounded simulated `dO/F` correction update.
5. Open `System View` to rotate, zoom, and inspect the illustrative rocket-engine model and browser-side SIL decision.

Manual CSV replay:

1. Go to `Operator Console`.
2. Click `Load CSV`.
3. Select one of the included CSV files or your own compatible telemetry export:

```text
stable.CSV
Unstable.CSV
telemetry_cfd_model_replay.csv
```

4. Click `Start`.
5. Move between `System View`, `CFD + AI Model`, and `Operator Console` to inspect the full safety loop.

The replay does not run before telemetry is loaded and `Start` is pressed.

## Dashboard Pages

- `Overview`: explains the end-to-end SIL architecture.
- `System View`: shows an interactive Three.js/WebGL illustrative CE-20-inspired cryogenic rocket layout with metallic shading, turbopump housings, feed lines, flange bolts, cooling-channel ribs, copper liner, and graphite bell nozzle; it is not verified engineering CAD and risk colors are simulated acoustic overlays.
- `CFD + AI Model`: summarizes the CFD traces, weak-label training windows, model type, and in-sample fit metric.
- `Operator Console`: shows the simulated spectral waterfall, pressure waveform, model risk score, dominant mode band, simulated dO/F correction, and replay packet log.

## AI Model

The current model is a lightweight edge-AI model stored in:

```text
aeroguard_edge_model.json
```

Model type:

```text
tiny-mlp-regression
```

Training data:

- 4 CFD pressure-monitor `.out` traces.
- 47 pressure-window training samples.
- Weak labels calculated from pressure amplitude, growth, slope, and spectral concentration. These are proxy targets, not expert-confirmed instability events.

Input features:

- Mean chamber pressure
- Acoustic RMS
- Peak-to-peak pressure variation
- Absolute pressure slope
- Growth rate
- Spectral concentration
- L2 acoustic energy
- T1 acoustic energy
- T2 acoustic energy

Outputs:

- Model risk estimate from 0 to 1 (not calibrated probability)
- Highest-scoring acoustic mode band
- Input to a bounded simulated `dO/F` correction

Current training-set fit (not independent validation):

```text
Risk MAE: 0.0296 against the same weak targets used for fitting
Training windows: 47
Hidden neurons: 8
```

The 47 windows overlap and come from only four source traces. Weak labels are imbalanced (6 stable, 36 L2, 5 T1, 0 T2); no held-out test set or independently confirmed event labels are included. The reported MAE is fit consistency on training data, not detection accuracy on unseen conditions. The current engine concept is a liquid-propellant rocket-combustor demonstrator; it is not an aircraft hydrogen-air turbine-combustor model. Any transfer to aviation requires new physics, data, and validation.

At runtime, replay CSV fields seed a browser-generated acoustic signal, and the model runs on features extracted from that generated signal. The CSV does not supply a risk label, but this replay path is also not raw sample-by-sample CFD inference. The browser's nominal replay rate is 48 kSa/s, while the source traces are sampled at approximately 100-500 kSa/s; sample-rate and feature-domain alignment remain validation tasks. The displayed inference time is measured in the browser and is not edge-hardware latency.

## Retraining

To retrain after adding or replacing CFD pressure-monitor `.out` files:

```powershell
node train_edge_model.js
```

This regenerates:

```text
aeroguard_edge_model.json
telemetry_cfd_model_replay.csv
```

## CSV Format

Expected replay columns:

```csv
pressure_mpa,mixture_of,injector_dp_mpa,frequency_hz,sample_rate_ksa,growth_rate
```

The dashboard uses these telemetry columns to seed a synthesized pressure/acoustic stream and then runs the model on features extracted from that stream. It does not replay raw CFD pressure samples at runtime.

## Repository Files

```text
index.html                      Dashboard structure
styles.css                      Dashboard and WebGL/CAD-style system view styling
app.js                          Telemetry replay, feature extraction, AI inference, visualization
train_edge_model.js             CFD training script for the tiny MLP model
aeroguard_edge_model.json       Trained edge-AI model artifact
stable.CSV                      Stable replay example
Unstable.CSV                    Instability replay example
telemetry_cfd_model_replay.csv  CFD-derived replay
*.out                           CFD pressure-monitor traces
```

## Prototype Status

This is a software-in-the-loop research prototype. It is suitable for demonstrating a candidate digital architecture and operator workflow, not for making an operational safety claim. The current visualization is not coupled to a CFD solver; the live signal is synthesized; labels are weak; and the engine graphic is illustrative. Before claiming detection performance, the work needs sample-rate/unit verification, raw-window replay, more diverse CFD cases, independently labeled held-out data, calibrated uncertainty, robustness/fault testing, hardware-in-the-loop, and propulsion safety review. No physical engine, sensor, edge SoC, valve, or shutdown system is connected.
