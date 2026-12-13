import type { CaseStudy } from "./types";

export const caseStudiesPart2: Record<string, CaseStudy> = {
  "drive-safe-ai": {
    slug: "drive-safe-ai",
    title: "Drive Safe AI",
    subtitle: "Stationary Driver Drowsiness & Landmark Research Lab",
    status: "Experimental Research",
    categories: ["Computer Vision", "Artificial Intelligence", "Research"],
    previewKind: "drive-safe-ai",
    problemStatement:
      "Demonstrate real-time geometric drowsiness indicators (eye closure, yawning, head turns) locally while strictly separating working landmark inference from dataset-gated YOLO object detection.",
    solution:
      "Built an Andhra University B.Tech CSE internship research prototype around MediaPipe Face Landmarker (`driver/geometry.py`, `driver/temporal.py`), 3-second forward-pose calibration, escalating alerts, and SQLite trip rubrics.",
    overview:
      "MediaPipe landmark mode runs out of the box on loopback (`http://127.0.0.1:5002`) with verified asset hashes (`fetch_assets.py`). YOLOv8s phone-distraction mode intentionally halts unless a reviewed 5-class Roboflow export (`review.json`) is supplied.",
    architectureSummary:
      "Camera capture (`driver/camera.py`) feeds MediaPipe landmarks (`inference.py`) -> geometric EAR/MAR/yaw extraction (`geometry.py`) -> temporal episode rules (`temporal.py`) -> Flask UI & SQLite trip logs (`storage.py`).",
    architectureNodes: [
      { id: "cam", label: "Camera Feed", sublabel: "driver/camera.py", x: 30, y: 80, w: 155, accent: "neutral" },
      { id: "mp", label: "MediaPipe Landmarks", sublabel: "driver/inference.py", x: 225, y: 80, w: 185, accent: "cyan" },
      { id: "geom", label: "EAR / MAR / Yaw", sublabel: "geometry.py + temporal.py", x: 450, y: 80, w: 195, accent: "blue" },
      { id: "flask", label: "Flask Trip Lab", sublabel: "SQLite + Audio Alert", x: 685, y: 80, w: 175, accent: "blue" },
    ],
    architectureEdges: [
      { from: "cam", to: "mp", label: "RGB" },
      { from: "mp", to: "geom", label: "478 pts" },
      { from: "geom", to: "flask", label: "episodes" },
    ],
    technologySelection: [
      { tech: "MediaPipe Face Landmarker", role: "Facial mesh geometry", rationale: "Deterministic Eye Aspect Ratio (EAR), Mouth Aspect Ratio (MAR), and head yaw without unverified custom weights." },
      { tech: "Temporal episode state machine", role: "Alert debouncing", rationale: "Prevents single-frame blinks from triggering false drowsiness alarms." },
      { tech: "Dataset audit gate (`audit_data.py`)", role: "YOLO training safety", rationale: "Refuses to fit YOLOv8s until `review.json` confirms class-mapping review." },
    ],
    implementationDetails: [
      "3-second forward-pose calibration establishes individual baseline EAR/head pose at trip start.",
      "Escalating audio warnings paired with post-trip SQLite grading rubric.",
      "Snapshot deletion control restricted strictly to stopped trips.",
    ],
    dataFlow: [
      "Seated participant calibrates forward pose for 3 seconds.",
      "Per-frame landmarks compute EAR, MAR, and yaw angle relative to calibrated baseline.",
      "Sustained threshold breaches trigger temporal alert episodes logged to local SQLite.",
    ],
    engineeringDecisions: [
      { decision: "Hard gate before YOLO training", reasoning: "Avoids training on unreviewed Roboflow labels or claiming unverified phone-detection capability." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Real-world vehicle lighting & occlusion vs. stationary demo", tradeoff: "Explicitly scoped and documented as a stationary educational research lab rather than a road-safety-certified product." },
    ],
    testingAndEvaluation: "Unit `pytest` checks cover timing, geometry, and episode rules; `scripts/smoke_model.py` benchmarked 30 frames.",
    actualResults: [
      { metric: "Smoke Latency (Median / p95)", value: "3.33 ms / 5.54 ms", context: "Measured across 30 blank frames via scripts/smoke_model.py" },
      { metric: "YOLO Mode Gate", value: "Blocked cleanly", context: "Stops before fitting when review.json is absent (STATUS.md)" },
    ],
    limitations: [
      "Stationary webcam demonstration only—NOT a certified automotive driver-assistance system.",
      "YOLOv8s phone detection requires supplying and reviewing a 5-class dataset export.",
    ],
    futureImprovements: [
      "Validate EAR/MAR/yaw thresholds across varied lighting with consented participants.",
      "Complete reviewed 5-class Roboflow training run for distraction detection.",
    ],
    visualAssets: [
      { label: "Driver Monitoring Workflow", src: "https://raw.githubusercontent.com/MauryaKandula/drive-safe-ai/main/docs/diagrams/workflow.svg", note: "Verified workflow SVG from docs/diagrams/workflow.svg" },
    ],
    links: { repo: "https://github.com/MauryaKandula/drive-safe-ai" },
  },

  chocotreat: {
    slug: "chocotreat",
    title: "ChocoTreat",
    subtitle: "Mobile-First Artisan Chocolate Boutique & Box Configurator",
    status: "Deployed",
    categories: ["Full-Stack", "Android and Mobile"],
    previewKind: "chocotreat",
    problemStatement:
      "A small-batch artisan chocolate boutique needed interactive gift-box personalization and serviceable delivery verification without forcing shoppers into complex account signups.",
    solution:
      "Built and deployed a React + TypeScript + Tailwind + Motion SPA on GitHub Pages featuring live catalog filtering, a 6/12/24-piece custom gift box builder, pincode checker, and formatted WhatsApp checkout.",
    overview:
      "ChocoTreat translates boutique visual warmth into crisp frontend state management: persistent `localStorage` inquiry cart, reduced-motion compliant transitions, and instant Demo Mode clipboard fallback.",
    architectureSummary:
      "Static Vite + React SPA deployed automatically via GitHub Actions (`deploy.yml`) to GitHub Pages, managing catalog state, custom box math, and WhatsApp URL deep-link formatting purely client-side.",
    architectureNodes: [
      { id: "catalog", label: "Flavor Catalog", sublabel: "Filter, Search, Sort", x: 35, y: 80, w: 175, accent: "neutral" },
      { id: "builder", label: "Custom Box Builder", sublabel: "6 / 12 / 24 pcs + Foil", x: 255, y: 80, w: 195, accent: "cyan" },
      { id: "cart", label: "Inquiry Bag + Pincode", sublabel: "localStorage State", x: 495, y: 80, w: 185, accent: "blue" },
      { id: "wa", label: "WhatsApp Checkout", sublabel: "Formatted Order / Copy", x: 720, y: 80, w: 175, accent: "blue" },
    ],
    architectureEdges: [
      { from: "catalog", to: "cart", label: "add" },
      { from: "builder", to: "cart", label: "custom box" },
      { from: "cart", to: "wa", label: "dispatch" },
    ],
    technologySelection: [
      { tech: "React + TypeScript + Vite", role: "Static storefront SPA", rationale: "Zero server hosting cost with fast bundle delivery on GitHub Pages." },
      { tech: "Motion (`motion/react`)", role: "Section & tab transitions", rationale: "Smooth tactile transitions respecting `prefers-reduced-motion`." },
      { tech: "WhatsApp deep-link checkout", role: "Order inquiry dispatch", rationale: "Matches real small-batch boutique fulfillment without storing payment card data." },
    ],
    implementationDetails: [
      "Custom vector SVG primary wordmark and vintage scalloped seal with Owner Config toggle.",
      "Interactive 6/12/24-piece assortment steppers, 4 foil wrapper themes, event date picker, and note preview.",
      "Configurable serviceable pincode verifier before order dispatch.",
    ],
    dataFlow: [
      "Shopper filters flavors or builds a 6/12/24-piece custom box with chosen foil wrapper.",
      "Cart persists to `localStorage` and validates delivery pincode.",
      "Checkout builds an itemized WhatsApp `wa.me` inquiry message (with clipboard Demo fallback).",
    ],
    engineeringDecisions: [
      { decision: "Inquiry-based WhatsApp flow over mock credit-card forms", reasoning: "Reflects authentic small-batch fulfillment honestly without pretending to process payments." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Static deployment vs. online payment gateway", tradeoff: "Enables free zero-maintenance GitHub Pages hosting; payment confirmation happens directly via WhatsApp inquiry." },
    ],
    testingAndEvaluation: "Automated GitHub Actions Pages build & deployment pipeline passing (`deploy.yml`); live site verified online.",
    actualResults: [
      { metric: "Live Production URL", value: "GitHub Pages", context: "Deployed at mauryakandula.github.io/Choco-Treats/" },
      { metric: "Configurator Tiers", value: "6 / 12 / 24 pcs", context: "Flavor steppers, 4 foil wrappers, and gift notes" },
    ],
    limitations: [
      "Inquiry-based WhatsApp ordering workflow rather than an automated online card/UPI checkout.",
    ],
    futureImprovements: [
      "Optional headless CMS product sync if seasonal SKU volume grows.",
    ],
    visualAssets: [
      { label: "ChocoTreat Vintage Seal", src: "https://raw.githubusercontent.com/MauryaKandula/MauryaKandula/main/assets/choco-treats-logo.png", note: "Published seal asset" },
    ],
    links: {
      repo: "https://github.com/MauryaKandula/Choco-Treats",
      live: "https://mauryakandula.github.io/Choco-Treats/",
    },
  },

  "duplicate-cleaner": {
    slug: "duplicate-cleaner",
    title: "DuplicateCleaner",
    subtitle: "Zero-Dependency Threaded SHA-256 Windows Utility",
    status: "Released",
    categories: ["Desktop", "Automation", "Developer Tools"],
    previewKind: "duplicate-cleaner",
    problemStatement:
      "Hashing every file across large directories is slow, and matching by filename alone risks deleting distinct files while freezing single-threaded GUIs.",
    solution:
      "Implemented a pure Python standard-library utility (`tkinter`, `hashlib`, `threading`) that groups files by exact byte size first, hashes only size-colliding candidates with SHA-256 on worker threads, and previews recoverable space.",
    overview:
      "MIT-licensed open-source desktop utility requiring zero `pip install` packages—ready to run on any stock Python 3 installation on Windows.",
    architectureSummary:
      "Tkinter main thread dispatches directory walks and SHA-256 digests onto a background worker thread, posting grouped duplicate sets and byte-reclaim totals back to the UI.",
    architectureNodes: [
      { id: "walk", label: "Recursive Walk", sublabel: "os.walk Directory Tree", x: 35, y: 80, w: 170, accent: "neutral" },
      { id: "size", label: "Size Pre-Filter", sublabel: "Skip unique byte sizes", x: 245, y: 80, w: 185, accent: "cyan" },
      { id: "hash", label: "SHA-256 Thread", sublabel: "hashlib chunked digest", x: 470, y: 80, w: 185, accent: "blue" },
      { id: "gui", label: "Tkinter Preview", sublabel: "Keep 1 & Selective Delete", x: 695, y: 80, w: 185, accent: "blue" },
    ],
    architectureEdges: [
      { from: "walk", to: "size", label: "stat" },
      { from: "size", to: "hash", label: "candidates" },
      { from: "hash", to: "gui", label: "groups" },
    ],
    technologySelection: [
      { tech: "Python Standard Library Only", role: "GUI, threading & crypto", rationale: "Zero third-party dependencies simplifies distribution and security auditing." },
      { tech: "Size Pre-Filter + SHA-256", role: "Exact deduplication", rationale: "Eliminates >90% of unnecessary disk reads on typical folders while guaranteeing byte-identical matches." },
    ],
    implementationDetails: [
      "Background worker thread keeps dark Tkinter window responsive during recursive scans.",
      "Bulk controls allow marking all except one file per duplicate hash group.",
      "Calculates exact recoverable disk bytes before user triggers deletion.",
    ],
    dataFlow: [
      "Recursive walk buckets file paths by `os.path.getsize`.",
      "Only buckets with >= 2 files undergo chunked SHA-256 hashing.",
      "Matching SHA-256 groups render in dark UI with recoverable-space counter.",
    ],
    engineeringDecisions: [
      { decision: "Byte-size pre-filtering before hashing", reasoning: "Two files with different byte lengths can never be byte-identical, cutting disk I/O dramatically." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Direct file deletion simplicity vs. undo safety", tradeoff: "Executes direct deletion after previewing marked items rather than implementing a custom recycle-bin staging layer." },
    ],
    testingAndEvaluation: "MIT-licensed source published and documented in repository (`duplicate_cleaner.py`).",
    actualResults: [
      { metric: "External Dependencies", value: "0 packages", context: "Runs strictly on Python 3 standard library" },
      { metric: "Integrity Check", value: "SHA-256", context: "Byte-for-byte duplicate guarantee after size pre-filter" },
    ],
    limitations: [
      "Direct filesystem deletion—users must verify selections in preview before deleting.",
    ],
    futureImprovements: [
      "Optional move-to-Trash (`send2trash`) mode while preserving zero-dependency fallback.",
    ],
    visualAssets: [
      { label: "Two-Stage Hashing Pipeline", note: "Interactive SHA-256 simulation included in Engineering Lab" },
    ],
    links: { repo: "https://github.com/MauryaKandula/DuplicateCleaner" },
  },

  "digit-recognition": {
    slug: "digit-recognition",
    title: "Handwritten Digit Recognition",
    subtitle: "Five-Model Benchmark & Author-Separated Evaluation",
    status: "Academic Project",
    categories: ["Machine Learning", "Computer Vision", "Research"],
    previewKind: "digit-recognition",
    problemStatement:
      "Random train/test splits of handwritten digits allow the same writer's style to appear in both training and test sets, artificially inflating classification accuracy.",
    solution:
      "Evaluated five classifier families strictly on UCI's official writer-separated split (`3,823` train / `1,797` held-out test), selecting the winner solely via 5-fold stratified CV Macro F1 on training data.",
    overview:
      "Calibrated RBF SVM led 5-fold CV (`0.9852 ± 0.0038` Macro F1) and generalized to `97.11%` accuracy (`97.10%` Macro F1) on the untouched writer-separated test set, paired with an interactive Streamlit upload & error-analysis gallery.",
    architectureSummary:
      "`train.py` runs 5-fold stratified CV across 5 pipelines, exports the top calibrated model (`joblib`) and reproducible JSON/CSV/PNG reports under `results/`, and serves `app.py` (Streamlit) + `predict.py`.",
    architectureNodes: [
      { id: "data", label: "UCI Optdigits Split", sublabel: "3,823 Train / 1,797 Test", x: 35, y: 80, w: 180, accent: "neutral" },
      { id: "cv", label: "5-Fold Stratified CV", sublabel: "5 Model Families (Train)", x: 255, y: 80, w: 190, accent: "cyan" },
      { id: "eval", label: "Held-Out Test Eval", sublabel: "97.11% Acc / 97.10% F1", x: 485, y: 80, w: 190, accent: "blue" },
      { id: "app", label: "Streamlit App", sublabel: "Upload + Error Gallery", x: 715, y: 80, w: 165, accent: "blue" },
    ],
    architectureEdges: [
      { from: "data", to: "cv", label: "train only" },
      { from: "cv", to: "eval", label: "best model" },
      { from: "eval", to: "app", label: "artifacts" },
    ],
    technologySelection: [
      { tech: "scikit-learn Pipelines + Calibration", role: "5-model benchmark", rationale: "Compares Calibrated RBF SVM, Random Forest, KNN, MLP, and Logistic Regression under identical folds and `random_state=42`." },
      { tech: "Streamlit", role: "Inference & error inspection", rationale: "Lets reviewers upload PNG/JPG/BMP digits and inspect misclassified official test samples." },
    ],
    implementationDetails: [
      "Model leaderboard (5-fold CV Macro F1): Calibrated RBF SVM `0.9852`, Random Forest `0.9817`, KNN `0.9762`, MLP `0.9749`, Logistic Regression `0.9715`.",
      "Exports `results/metrics.json`, `results/model_comparison.csv`, `results/confusion_matrix.csv`, and `results/misclassified_examples.csv`.",
    ],
    dataFlow: [
      "3,823 training 8x8 digit vectors pass through 5-fold stratified cross-validation.",
      "Top CV model (Calibrated RBF SVM) evaluates once on the untouched 1,797-writer test set.",
      "Artifacts drive CLI inference (`predict.py`) and Streamlit upload cropping (`app.py`).",
    ],
    engineeringDecisions: [
      { decision: "Touch test split only once after model selection", reasoning: "Preserves true generalization measurement across unseen writers." },
    ],
    challengesAndTradeoffs: [
      { challenge: "8x8 UCI feature resolution vs. arbitrary phone photos", tradeoff: "Uploaded high-res images are cropped and downsampled to 0–16 8x8 pixel grids, making clean dark-on-light contrast important." },
    ],
    testingAndEvaluation: "Reproducible `python train.py` generates verified `results/metrics.json` and CSV tables checked into repository.",
    actualResults: [
      { metric: "Held-Out Test Accuracy", value: "97.11%", context: "Calibrated RBF SVM on 1,797 writer-separated test digits" },
      { metric: "Balanced Accuracy / Macro F1", value: "97.09% / 97.10%", context: "Log loss 0.3183 on official UCI test set" },
      { metric: "Top 5-Fold CV Macro F1", value: "0.9852 ± 0.0038", context: "Selected ahead of Random Forest (0.9817), KNN (0.9762), MLP (0.9749), LogReg (0.9715)" },
    ],
    limitations: [
      "Trained on 8x8 downsampled optical digits rather than 28x28 MNIST or unconstrained natural-scene digits.",
    ],
    futureImprovements: [
      "Add automated skew/deskew centering for noisy user uploads in Streamlit.",
    ],
    visualAssets: [
      { label: "Official Test Confusion Matrix", src: "https://raw.githubusercontent.com/MauryaKandula/aiml-internship-digit-recognition/main/results/confusion_matrix.png", note: "Generated from results/confusion_matrix.png" },
      { label: "Five-Fold Model Comparison", src: "https://raw.githubusercontent.com/MauryaKandula/aiml-internship-digit-recognition/main/results/model_comparison.png", note: "Generated from results/model_comparison.png" },
    ],
    links: { repo: "https://github.com/MauryaKandula/aiml-internship-digit-recognition" },
  },

  "customer-segmentation": {
    slug: "customer-segmentation",
    title: "Wholesale Customer Segmentation",
    subtitle: "K-Means vs. Gaussian Mixture Clustering & Stability Analysis",
    status: "Academic Project",
    categories: ["Machine Learning", "Research"],
    previewKind: "customer-segmentation",
    problemStatement:
      "Raw wholesale spending distributions are heavily right-skewed, causing Euclidean clustering to react to outliers while single-seed runs mask unstable partitions.",
    solution:
      "Applied `log1p` + `StandardScaler` preprocessing across 6 spend features (`n = 440` UCI accounts), swept K-Means and GMM from `k = 2..8` (14 configs), measured 5-seed ARI stability, and surfaced honest modest-separation metrics.",
    overview:
      "K-Means at `k = 2` achieved the highest silhouette (`0.2903`) and `1.0000` 5-seed ARI stability, yet the documentation explicitly marks separation as modest and exploratory rather than over-claiming commercial proof.",
    architectureSummary:
      "`train.py` loads `Wholesale customers data.csv` (holding out `Channel` and `Region` from fitting for post-hoc profiling), runs `log1p` + `StandardScaler`, evaluates 14 K-Means/GMM configs, and outputs PCA maps + Streamlit dashboard.",
    architectureNodes: [
      { id: "csv", label: "UCI Wholesale (n=440)", sublabel: "6 Annual Spend Features", x: 35, y: 80, w: 185, accent: "neutral" },
      { id: "prep", label: "log1p + StandardScaler", sublabel: "Exclude Channel / Region", x: 260, y: 80, w: 195, accent: "cyan" },
      { id: "sweep", label: "K-Means & GMM (k=2..8)", sublabel: "Silhouette, DB, CH, ARI", x: 495, y: 80, w: 195, accent: "blue" },
      { id: "pca", label: "PCA Map + Streamlit", sublabel: "Hard & Soft Assignment", x: 730, y: 80, w: 170, accent: "blue" },
    ],
    architectureEdges: [
      { from: "csv", to: "prep", label: "clean" },
      { from: "prep", to: "sweep", label: "14 runs" },
      { from: "sweep", to: "pca", label: "export" },
    ],
    technologySelection: [
      { tech: "log1p + StandardScaler", role: "Skew normalization", rationale: "Tames extreme high-spend wholesale orders before Euclidean/Gaussian distance calculations." },
      { tech: "5-Seed Adjusted Rand Index (ARI)", role: "Partition reproducibility", rationale: "Verifies whether clusters reflect consistent structure rather than random centroid initialization." },
      { tech: "PCA 2D Projection", role: "Visual cluster inspection", rationale: "Allows analysts to visually inspect overlap alongside numerical internal scores." },
    ],
    implementationDetails: [
      "14-row evaluation exported cleanly in `results/cluster_model_selection.csv`.",
      "Gaussian Mixture provides soft component probabilities while K-Means provides hard cluster labels.",
      "Streamlit supports custom CSV upload and downloadable assignment exports.",
    ],
    dataFlow: [
      "Six numeric spend columns undergo `log1p` compression and z-score standardization.",
      "K-Means and GMM fit for `k = 2..8`; five alternate seeds compute mean/std ARI.",
      "Metrics, profiles, and 2D PCA coordinates export to `results/` for Streamlit exploration.",
    ],
    engineeringDecisions: [
      { decision: "Explicitly report modest cluster separation (`0.2903`)", reasoning: "Internal cluster indices measure geometric compactness, not proof of revenue lift." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Continuous spending manifold vs. discrete segments", tradeoff: "Wholesale spend forms a continuum with gradual density shifts; `k = 2` maximizes silhouette (`0.2903`) cleanly while higher `k` values trade separation (`0.18–0.26`) for finer granularity." },
    ],
    testingAndEvaluation: "Verified `results/metrics.json` and 14-row `results/cluster_model_selection.csv` checked into repository.",
    actualResults: [
      { metric: "Best Silhouette (K-Means k=2)", value: "0.2903", context: "Davies-Bouldin 1.3515 · Calinski-Harabasz 189.05 · ARI 1.0000" },
      { metric: "GMM k=2 Comparison", value: "0.2656", context: "Davies-Bouldin 1.3908 · BIC 6434.36 · Stability ARI 1.0000" },
      { metric: "Dataset Scope", value: "440 accounts", context: "6 annual spend features across 14 evaluated configurations" },
    ],
    limitations: [
      "Small historical sample from a single wholesale distributor; monetary units do not generalize blindly.",
      "Modest silhouette (`0.2903`) indicates exploratory segmentation, not a validated marketing policy.",
    ],
    futureImprovements: [
      "Validate cluster stability against longitudinal repeat-order cohorts if multi-year data becomes available.",
    ],
    visualAssets: [
      { label: "PCA Segment Map", src: "https://raw.githubusercontent.com/MauryaKandula/aiml-internship-customer-segmentation/main/results/segment_map.png", note: "Generated from results/segment_map.png" },
      { label: "Cluster Diagnostic Comparison", src: "https://raw.githubusercontent.com/MauryaKandula/aiml-internship-customer-segmentation/main/results/model_comparison.png", note: "Generated from results/model_comparison.png" },
    ],
    links: { repo: "https://github.com/MauryaKandula/aiml-internship-customer-segmentation" },
  },
};

export const digitCvLeaderboard = [
  { model: "Calibrated RBF SVM", cvMacroF1: 0.9852, std: 0.0038, fitSec: 0.92 },
  { model: "Random Forest", cvMacroF1: 0.9817, std: 0.0051, fitSec: 2.01 },
  { model: "K-Nearest Neighbors", cvMacroF1: 0.9762, std: 0.0069, fitSec: 0.01 },
  { model: "Neural Network (MLP)", cvMacroF1: 0.9749, std: 0.0053, fitSec: 0.86 },
  { model: "Logistic Regression", cvMacroF1: 0.9715, std: 0.0063, fitSec: 0.08 },
];

export const clusteringSweepData = [
  { algorithm: "K-Means", k: 2, silhouette: 0.2903, daviesBouldin: 1.3515, ari: 1.0 },
  { algorithm: "K-Means", k: 3, silhouette: 0.2592, daviesBouldin: 1.3444, ari: 0.9977 },
  { algorithm: "K-Means", k: 4, silhouette: 0.1885, daviesBouldin: 1.5408, ari: 0.9802 },
  { algorithm: "K-Means", k: 5, silhouette: 0.1916, daviesBouldin: 1.4843, ari: 0.9988 },
  { algorithm: "K-Means", k: 6, silhouette: 0.1929, daviesBouldin: 1.4421, ari: 0.87 },
  { algorithm: "K-Means", k: 7, silhouette: 0.1958, daviesBouldin: 1.3919, ari: 0.8416 },
  { algorithm: "K-Means", k: 8, silhouette: 0.192, daviesBouldin: 1.3973, ari: 0.8933 },
  { algorithm: "Gaussian Mixture", k: 2, silhouette: 0.2656, daviesBouldin: 1.3908, ari: 1.0 },
  { algorithm: "Gaussian Mixture", k: 3, silhouette: 0.1057, daviesBouldin: 2.0073, ari: 0.3072 },
  { algorithm: "Gaussian Mixture", k: 4, silhouette: 0.1717, daviesBouldin: 2.3411, ari: 0.932 },
  { algorithm: "Gaussian Mixture", k: 5, silhouette: 0.1075, daviesBouldin: 2.1792, ari: 0.7835 },
  { algorithm: "Gaussian Mixture", k: 6, silhouette: 0.178, daviesBouldin: 2.231, ari: 0.6325 },
  { algorithm: "Gaussian Mixture", k: 7, silhouette: 0.1284, daviesBouldin: 2.2619, ari: 0.652 },
  { algorithm: "Gaussian Mixture", k: 8, silhouette: 0.1373, daviesBouldin: 1.7413, ari: 0.6766 },
];
