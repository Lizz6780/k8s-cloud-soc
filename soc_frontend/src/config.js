const envApiBase = import.meta?.env?.VITE_API_BASE;
const envWsBase = import.meta?.env?.VITE_WS_BASE;

export const API_BASE = envApiBase || "http://localhost:8000";
export const WS_BASE = envWsBase || "ws://localhost:8000";
