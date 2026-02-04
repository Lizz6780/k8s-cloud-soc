import { useEffect, useState } from "react";
import { API_BASE, WS_BASE } from "../config";

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [wsStatus, setWsStatus] = useState("disconnected");
  const [criticalPing, setCriticalPing] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    // Initial load
    fetch(`${API_BASE}/alerts`)
      .then(res => res.json())
      .then(data => setAlerts(data))
      .catch(err => console.error("Fetch alerts failed", err));

    // WebSocket
    const ws = new WebSocket(`${WS_BASE}/ws/alerts`);

    ws.onopen = () => {
      setWsStatus("connected");
    };

    ws.onmessage = (event) => {
      const alert = JSON.parse(event.data);
      console.log("WS ALERT:", alert);
      setAlerts(prev => [alert, ...prev]);
      if ((alert.severity || "").toLowerCase() === "critical") {
        setCriticalPing((v) => v + 1);
      }
    };

    ws.onerror = (e) => {
      console.error("WS error", e);
      setWsStatus("error");
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    if (!soundEnabled || criticalPing === 0) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 180);
  }, [criticalPing, soundEnabled]);

  return { alerts, wsStatus, criticalPing, soundEnabled, setSoundEnabled };
}
