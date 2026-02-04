# 🛡️ Cloud-Native SOC for Kubernetes

A cloud-native Security Operations Center (SOC) built on Kubernetes that detects real container runtime threats, maps them to MITRE ATT&CK, and visualizes alerts live in a React dashboard.

This project simulates how modern SOC teams monitor Kubernetes workloads, investigate suspicious activity, and assess risk in real time.

---

## ✨ Features

- Runtime threat detection with Falco  
- Real-time alert forwarding via Falcosidekick  
- Alert normalization and MITRE ATT&CK mapping  
- Risk-based alert scoring and MITRE heatmap  
- Live WebSocket-driven SOC dashboard  
- Kubernetes-native architecture  

---

## 🏗️ Architecture

Falco → Falcosidekick → FastAPI SOC Backend → React Dashboard


---

## 🧰 Tech Stack

Kubernetes (kind) · Falco · Falcosidekick · FastAPI · WebSockets · React · MITRE ATT&CK · Docker

---

## 🚀 Quick Start

### 1️⃣ Create Kubernetes Cluster
```bash
kind create cluster --name soc
2️⃣ Install Falco + Falcosidekick
helm repo add falcosecurity https://falcosecurity.github.io/charts
helm repo update

helm install falco falcosecurity/falco \
  --namespace falco \
  --create-namespace \
  --set falcosidekick.enabled=true
3️⃣ Deploy SOC Backend
cd soc_backend
docker build -t soc-backend:latest .
kind load docker-image soc-backend:latest --name soc

kubectl apply -f soc-backend.yaml
kubectl rollout status deployment/soc-backend
Port-forward backend:

kubectl port-forward svc/soc-backend 8000:8000
4️⃣ Configure Falcosidekick Webhook
kubectl set env -n falco deployment/falco-falcosidekick \
  WEBHOOK_ADDRESS=http://soc-backend.default.svc.cluster.local:8000/alerts/falco

kubectl rollout restart deployment/falco-falcosidekick -n falco
5️⃣ Start SOC Dashboard
cd soc_frontend
npm install
npm run dev
Open:

http://localhost:5173
🧪 Trigger a Security Alert
kubectl run attacker --rm -it --image=busybox -- sh
Inside the container:

sh
exit
This triggers a Falco alert mapped to the MITRE Execution tactic and appears live in the dashboard.

📡 API Endpoints
/health – Backend health check

/alerts – All SOC alerts

/alerts/falco – Falco webhook ingest

/metrics/mitre – MITRE heatmap data

/ws/alerts – Live WebSocket alerts

🎯 Why This Project
This project demonstrates real SOC engineering skills:

Cloud-native runtime threat detection

MITRE ATT&CK–driven analysis

Live alert ingestion and visualization

Kubernetes security operations

👤 Author
Liji Varghese
