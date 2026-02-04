from fastapi import FastAPI, Request, WebSocket
from typing import List
from uuid import uuid4
from datetime import datetime
from collections import defaultdict
import json
from fastapi.middleware.cors import CORSMiddleware
import logging
import os

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)
logger = logging.getLogger("soc-backend")
from mitre_mapping import MITRE_MAP, SEVERITY_BASE_SCORE

app = FastAPI(title="Cloud-Native SOC Backend")

cors_origins_raw = os.getenv("CORS_ALLOW_ORIGINS", "http://localhost:5173")
cors_origins = [o.strip() for o in cors_origins_raw.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory stores (lab/demo)
ALERTS: List[dict] = []
CLIENTS: List[WebSocket] = []

# -------------------
# Health
# -------------------
@app.get("/health")
def health():
    return {"status": "healthy", "service": "cloud-soc-backend"}

# -------------------
# Alerts REST API
# -------------------
@app.get("/alerts")
def get_alerts():
    return ALERTS

# -------------------
# WebSocket for live SOC alerts
# -------------------
@app.websocket("/ws/alerts")
async def alerts_ws(ws: WebSocket):
    await ws.accept()
    CLIENTS.append(ws)
    try:
        while True:
            await ws.receive_text()  # keep-alive
    except:
        CLIENTS.remove(ws)

# -------------------
# Falco Webhook Ingest
# -------------------
@app.post("/alerts/falco")
async def falco_webhook(request: Request):
    payload = await request.json()

    rule = payload.get("rule", "unknown")
    severity = payload.get("priority", "Notice")

    mitre = MITRE_MAP.get(rule, {
        "tactic": "Unknown",
        "technique": "N/A",
        "name": "Unknown",
        "risk": 30
    })

    alert = {
        "id": str(uuid4()),
        "source": "falco",
        "rule": rule,
        "severity": severity,
        "risk_score": max(
            mitre["risk"],
            SEVERITY_BASE_SCORE.get(severity, 30)
        ),
        "mitre": {
            "tactic": mitre["tactic"],
            "technique": mitre["technique"],
            "name": mitre["name"]
        },
        "stage": mitre["tactic"],
        "actor": {
            "user": payload.get("user", "unknown"),
            "uid": payload.get("user_uid", -1)
        },
        "target": {
            "pod": payload.get("k8s_pod_name"),
            "namespace": payload.get("k8s_ns_name"),
            "container": payload.get("container_name")
        },
        "timestamp": payload.get("time", datetime.utcnow().isoformat()),
        "raw": payload.get("output")
    }

    ALERTS.insert(0, alert)  # newest first

    # 🔴 Push live alerts to dashboard
    for client in CLIENTS:
        await client.send_text(json.dumps(alert))

    logger.warning("🚨 NORMALIZED SOC ALERT 🚨 %s", alert)


    return {"status": "normalized", "id": alert["id"]}

# -------------------
# MITRE Heatmap Metrics
# -------------------
@app.get("/metrics/mitre")
def mitre_heatmap():
    heatmap = defaultdict(int)

    for alert in ALERTS:
        mitre = alert.get("mitre", {})
        tactic = alert.get("stage", "Unknown")
        technique = mitre.get("technique", "UNKNOWN")

        key = f"{tactic}:{technique}"

        # 🔥 THIS IS THE IMPORTANT LINE
        heatmap[key] += alert.get("risk_score", 0)
    return [
        {
            "tactic": k.split(":")[0],
            "technique": k.split(":")[1],
            "value": v  # ⬅️ RISK SUM (NOT COUNT)
        }
        for k, v in heatmap.items()
    ]
# -------------------
# SOC Summary Metrics
# -------------------
@app.get("/metrics/alerts")
def alert_metrics():
    return {
        "total_alerts": len(ALERTS),
        "critical": len([a for a in ALERTS if a["risk_score"] >= 80]),
        "execution": len([a for a in ALERTS if a["stage"] == "Execution"])
    }
