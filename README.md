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
- A multi-page dashboard with overview, interactive CAD-style system view, research model/validation lab, and operator console.
- A separate ridge next-window forecast baseline at 100 ms, 250 ms, and 500 ms illustrative SIL horizons.
- Five bootstrapped MLP heads for an explicitly uncalibrated model-disagreement display.
- A normalized plant comparison for no intervention, threshold action, and predictive action.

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
5. Move between `System View`, `Model + Validation`, and `Operator Console` to inspect the full safety loop.

The replay does not run before telemetry is loaded and `Start` is pressed.

## Dashboard Pages

- `Overview`: explains the end-to-end SIL architecture.
- `System View`: shows an interactive CE-20-inspired illustrative cryogenic rocket layout. Acoustic, thermal, and structural layers state their source and distinguish independent input from a proxy. It is not verified engineering CAD or a live CFD model.
- `Model + Validation`: presents current-state inference, a separate temporal baseline, uncalibrated model spread, sensor-fusion architecture, a normalized control sandbox, and whole-source holdout metadata.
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

## Research Extensions

### Temporal forecast and uncertainty

The current-state tiny MLP remains the primary score model. A separate ridge-regression baseline uses current risk, prior risk, pressure growth, spectral concentration, dominant modal energy, and frequency drift to estimate the next weak-label risk window. The dashboard projects that baseline across illustrative 100 ms, 250 ms, and 500 ms horizons.

The uncertainty display uses five independently bootstrap-trained tiny MLP heads plus a feature-distance coverage check. Its interval is a model-disagreement guardrail only: it is **not calibrated** and it is not an operational confidence or safety probability. A future study should compare sequence models such as GRU/LSTM and calibrate uncertainty on independent data.

### Physics and digital-twin interpretation

The acoustic view uses pressure RMS, growth, modal energy, and frequency drift. Its lobe is illustrative rather than a CFD-resolved pressure field.

The thermal layer accepts `temperature_k` or `temperature_k_proxy`; the structural layer accepts `acceleration_g` or `acceleration_g_proxy`. A `sensor_origin` containing `proxy`, `derived`, or `synthetic` is displayed as a proxy and excluded from independent fusion evidence. The bundled replay creates such pressure-derived proxy columns solely to exercise the interface.

Rayleigh analysis requires fluctuating pressure `p'` and heat-release `q'` across space and time. The bundled traces contain pressure only, so AeroGuard reports Rayleigh as unavailable or proxy-only. A positive proxy is not evidence of combustion driving.

### Closed-loop sandbox and validation

The model page compares no intervention, threshold response, and predictive response through a normalized illustrative plant. This is a SIL control sandbox, not a CFD-calibrated suppression claim and not an actuator command.

The temporal baseline is evaluated by leaving out entire source traces, rather than randomly splitting overlapping windows. The artifact reports weak-target MAE, F1, and false alarms for that baseline. These are measurements against weak pressure-feature labels, not independently validated early-instability performance.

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

Optional sensor/field columns:

```csv
temperature_k,acceleration_g,heat_release_proxy,rayleigh_index,sensor_origin
```

Accepted aliases include `temperature_k_proxy`, `acceleration_g_proxy`, and `rayleigh_proxy`. Any proxy, derived, or synthetic source must be identified in `sensor_origin`; the dashboard will not treat it as an independent sensor channel.

The dashboard uses these telemetry columns to seed a synthesized pressure/acoustic stream and then runs the model on features extracted from that stream. It does not replay raw CFD pressure samples at runtime.

## Repository Files

```text
index.html                      Dashboard structure
styles.css                      Dashboard and WebGL/CAD-style system view styling
app.js                          Telemetry replay, feature extraction, AI inference, visualization
train_edge_model.js             CFD feature extraction, tiny MLP, bootstrap ensemble, and forecast trainer
aeroguard_edge_model.json       Trained model plus forecast, validation, physics, and fusion metadata
stable.CSV                      Stable replay example
Unstable.CSV                    Instability replay example
telemetry_cfd_model_replay.csv  CFD-pressure-derived replay with explicitly labelled proxy columns
*.out                           CFD pressure-monitor traces
```

## Prototype Status

This is a software-in-the-loop research prototype. It is suitable for demonstrating a candidate digital architecture and operator workflow, not for making an operational safety claim. The current visualization is not coupled to a CFD solver; the live signal is synthesized; labels are weak; the uncertainty is not calibrated; and the engine graphic is illustrative. Before claiming detection performance, the work needs raw-window replay, verified sample-rate/unit alignment, more operating conditions including stable/transition/unstable and T2 cases, physically justified labels, independent full-case holdouts, true heat-release/thermal/FEA inputs, uncertainty calibration, robustness testing, hardware-in-the-loop, and propulsion safety review. No physical engine, sensor, edge SoC, valve, or shutdown system is connected.
