from fastapi import FastAPI, File, UploadFile, Depends
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from PIL import Image
import io
import os
import sqlite3
import torch
import torch.nn as nn
import torch.nn.functional as F
import timm
import pandas as pd

from torchvision import transforms



from auth.auth import router as auth_router, get_current_user
# ================= METADATA =================

IMAGEWISE_CSV = "data/Imagewise_Data.csv"
PATIENTWISE_CSV = "data/Patientwise_Data.csv"


def build_metadata_lookup():

    img_df = pd.read_csv(IMAGEWISE_CSV)

    pat_df = pd.read_csv(PATIENTWISE_CSV)

    pat_df.columns = pat_df.columns.str.strip()

    # Normalize age
    age_min = pat_df["Age"].min()
    age_max = pat_df["Age"].max()

    pat_df["age_norm"] = (
        (pat_df["Age"] - age_min)
        /
        (age_max - age_min)
    )

    # Encode metadata
    pat_df["gender_enc"] = (
        pat_df["Gender"] == "M"
    ).astype(float)

    pat_df["smoking_enc"] = (
        pat_df["Smoking"] == "Yes"
    ).astype(float)

    pat_df["betel_enc"] = (
        pat_df["Chewing_Betel_Quid"] == "Yes"
    ).astype(float)

    pat_df["alcohol_enc"] = (
        pat_df["Alcohol"] == "Yes"
    ).astype(float)

    # Patient lookup
    pat_lookup = {}

    for _, row in pat_df.iterrows():

        pid = row["Patient ID"]

        pat_lookup[pid] = [
            row["age_norm"],
            row["gender_enc"],
            row["smoking_enc"],
            row["betel_enc"],
            row["alcohol_enc"]
        ]

    # Image lookup
    meta_lookup = {}

    default_meta = [0.5, 0.5, 0.0, 0.0, 0.0]

    for _, row in img_df.iterrows():

        img_name = str(row["Image Name"]).strip()

        parts = img_name.split("-")

        patient_id = f"{parts[0]}-{parts[1]}"

        meta_lookup[img_name] = pat_lookup.get(
            patient_id,
            default_meta
        )

    return meta_lookup


META_LOOKUP = build_metadata_lookup()

print("Metadata loaded successfully")

class CrossAttentionFusion(nn.Module):
    def __init__(self, dim_a, dim_b, num_heads=8, dropout=0.1):
        super().__init__()

        self.proj_a = nn.Linear(dim_a, 512)
        self.proj_b = nn.Linear(dim_b, 512)

        self.attn_a2b = nn.MultiheadAttention(
            512,
            num_heads,
            dropout=dropout,
            batch_first=True
        )

        self.attn_b2a = nn.MultiheadAttention(
            512,
            num_heads,
            dropout=dropout,
            batch_first=True
        )

        self.norm_a = nn.LayerNorm(512)
        self.norm_b = nn.LayerNorm(512)

        self.dropout = nn.Dropout(dropout)

    def forward(self, fa, fb):

        a = self.proj_a(fa)
        b = self.proj_b(fb)

        a_seq = a.unsqueeze(1)
        b_seq = b.unsqueeze(1)

        a2b, _ = self.attn_a2b(a_seq, b_seq, b_seq)
        b2a, _ = self.attn_b2a(b_seq, a_seq, a_seq)

        a_out = self.norm_a(a + self.dropout(a2b.squeeze(1)))
        b_out = self.norm_b(b + self.dropout(b2a.squeeze(1)))

        return a_out, b_out


class MetadataMLP(nn.Module):

    def __init__(self, in_dim=5, out_dim=64):
        super().__init__()

        self.net = nn.Sequential(
            nn.Linear(in_dim, 32),
            nn.ReLU(),
            nn.Dropout(0.3),

            nn.Linear(32, out_dim),
            nn.ReLU(),
        )

    def forward(self, x):
        return self.net(x)


class HybridOralCancerModel(nn.Module):

    def __init__(self, num_classes=4, dropout=0.5):
        super().__init__()

        self.convnext = timm.create_model(
            "convnext_small.fb_in22k_ft_in1k",
            pretrained=False,
            num_classes=0,
            global_pool="avg"
        )

        self.swin = timm.create_model(
            "swin_base_patch4_window7_224.ms_in22k_ft_in1k",
            pretrained=False,
            num_classes=0,
            global_pool="avg"
        )

        dim_a = self.convnext.num_features
        dim_b = self.swin.num_features

        self.fusion = CrossAttentionFusion(dim_a, dim_b)

        self.meta_mlp = MetadataMLP(
            in_dim=5,
            out_dim=64
        )

        self.classifier = nn.Sequential(

            nn.Linear(1024 + 64, 512),
            nn.GELU(),
            nn.Dropout(dropout),

            nn.Linear(512, 256),
            nn.GELU(),
            nn.Dropout(dropout * 0.6),

            nn.Linear(256, 128),
            nn.GELU(),
            nn.Dropout(dropout * 0.4),

            nn.Linear(128, num_classes)
        )
        # Auxiliary heads
        self.aux_a = nn.Linear(dim_a, num_classes)
        self.aux_b = nn.Linear(dim_b, num_classes)

    def forward(self, img, meta):

        fa = self.convnext(img)
        fb = self.swin(img)

        ca, cb = self.fusion(fa, fb)

        img_feat = torch.cat([ca, cb], dim=1)

        meta_feat = self.meta_mlp(meta)

        combined = torch.cat([img_feat, meta_feat], dim=1)

        out = self.classifier(combined)

        return out

# ================= DATABASE =================

DB_PATH = "database/predictions.db"

def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT,
        email TEXT UNIQUE,
        password_hash TEXT,
        age INTEGER,
        gender TEXT,
        created_at TEXT
    )
    """)

    try:
        cursor.execute("ALTER TABLE users ADD COLUMN age INTEGER")
    except:
        pass

    try:
        cursor.execute("ALTER TABLE users ADD COLUMN gender TEXT")
    except:
        pass

    # ================= PREDICTIONS TABLE =================

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        filename TEXT,
        prediction TEXT,
        confidence REAL,
        class_0_prob REAL,
        class_1_prob REAL,
        class_2_prob REAL,
        class_3_prob REAL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()
    print("Database initialized successfully")

init_db()

# ================= FASTAPI =================

app = FastAPI(title="OPMD API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

# ================= MODEL =================

CLASS_NAMES = ["Healthy", "Benign", "OPMD", "OCA"]

MODEL_PATH = os.path.join(
    "models",
    "oral_cancer_model.pth"
)

print("Loading PyTorch model...")

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

model = None

if os.path.exists(MODEL_PATH):

    model = HybridOralCancerModel(
        num_classes=4,
        dropout=0.5
    )

    checkpoint = torch.load(
       MODEL_PATH,
       map_location=device,
       weights_only=False
    )

    model.load_state_dict(
        checkpoint["model_state"]
    )

    model.to(device)

    model.eval()

    print("PyTorch model loaded successfully")

else:
    print("Model not found")

# ================= HEALTH =================

@app.get("/health")
def health():
    return {
        "status": "online",
        "model_loaded": model is not None
    }


# ================= STATS =================

@app.get("/stats")
def get_stats(current_user: dict = Depends(get_current_user)):

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT COUNT(*) FROM predictions WHERE user_id=?",
        (current_user["id"],)
    )

    total = cursor.fetchone()[0]

    cursor.execute("""
        SELECT prediction, COUNT(*) as count
        FROM predictions
        WHERE user_id=?
        GROUP BY prediction
    """, (current_user["id"],))

    rows = cursor.fetchall()

    class_counts = {row["prediction"]: row["count"] for row in rows}

    conn.close()

    return {
        "total_predictions": total,
        "class_counts": class_counts
    }


# ================= PREDICTIONS =================

@app.get("/predictions")
def get_predictions(current_user: dict = Depends(get_current_user)):

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT *
        FROM predictions
        WHERE user_id=?
        ORDER BY timestamp DESC
        LIMIT 20
    """, (current_user["id"],))

    rows = cursor.fetchall()

    conn.close()

    return [dict(r) for r in rows]


# ================= PREDICT =================

@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):

    if model is None:
        return {"error": "Model not loaded"}

    contents = await file.read()

    image = Image.open(io.BytesIO(contents)).convert("RGB")

    transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

    input_tensor = transform(image)

    input_tensor = input_tensor.unsqueeze(0).to(device)

    # Image name without extension
    image_name = os.path.splitext(
        file.filename
    )[0]

    # Fetch metadata from CSV
    meta_values = META_LOOKUP.get(
        image_name,
        [0.5, 0.5, 0.0, 0.0, 0.0]
    )

    meta_tensor = torch.tensor(
        [meta_values],
        dtype=torch.float32
    ).to(device)

    with torch.no_grad():

        outputs = model(
            input_tensor,
            meta_tensor
        )

    probabilities = torch.softmax(
        outputs,
        dim=1
    )[0]

    predictions = probabilities.cpu().numpy()

    class_index = int(np.argmax(predictions))

    prediction_label = CLASS_NAMES[class_index]

    confidence = float(predictions[class_index])
   
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO predictions (
            user_id,
            filename,
            prediction,
            confidence,
            class_0_prob,
            class_1_prob,
            class_2_prob,
            class_3_prob
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        current_user["id"],
        file.filename,
        prediction_label,
        confidence,
        float(predictions[0]),
        float(predictions[1]),
        float(predictions[2]),
        float(predictions[3])
    ))

    conn.commit()
    conn.close()

    return {
        "prediction": prediction_label,
        "confidence": confidence,
        "probabilities": predictions.tolist()
    }