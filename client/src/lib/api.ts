import axios from "axios";

// In production, this would be an env var
const API_URL = "http://localhost:3000/api";

export const api = axios.create({
  baseURL: API_URL,
});

export interface Alert {
  id: number;
  type: string;
  severity: string;
  location_name: string;
  lat: string | null;
  lng: string | null;
  timestamp: string;
  status: string;
}

export interface Log {
  id: number;
  content: string;
  timestamp: string;
}

export const getAlerts = async (): Promise<Alert[]> => {
  const { data } = await api.get("/alerts");
  return data;
};

export const getLogs = async (): Promise<Log[]> => {
  const { data } = await api.get("/logs");
  return data;
};

export const dispatchService = async (serviceType: string, location: string) => {
  const { data } = await api.post("/dispatch", { serviceType, location });
  return data;
};

export const analyzeImage = async (image: string) => {
  const { data } = await api.post("/analyze", { image });
  return data;
};
