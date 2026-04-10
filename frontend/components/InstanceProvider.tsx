"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthProvider";

interface InstanceStats {
  temps_passe_minutes: 0;
  nombre_outils_utilises: 0;
  progression_pourcentage: 0;
  sessions_totales: 0;
}

interface ContainerMetrics {
  cpu: number;
  ram: number;
  ram_usage_mb: number;
  online: boolean;
}

interface InstanceContextType {
  instanceState: "stopped" | "starting" | "running";
  vncUrl: string;
  vncPassword: string;
  userStats: any;
  currentMetrics: ContainerMetrics;
  performanceHistory: any[];
  toggleInstance: () => Promise<void>;
  refreshStats: () => Promise<void>;
}

const InstanceContext = createContext<InstanceContextType>({} as InstanceContextType);

export const InstanceProvider = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuth();
  const [instanceState, setInstanceState] = useState<"stopped" | "starting" | "running">("stopped");
  const [vncUrl, setVncUrl] = useState<string>("");
  const [vncPassword, setVncPassword] = useState<string>("");
  
  const [userStats, setUserStats] = useState({
    temps_passe_minutes: 0,
    nombre_outils_utilises: 0,
    progression_pourcentage: 0,
    sessions_totales: 0
  });
  
  const [currentMetrics, setCurrentMetrics] = useState<ContainerMetrics>({
    cpu: 0,
    ram: 0,
    ram_usage_mb: 0,
    online: false
  });

  const [performanceHistory, setPerformanceHistory] = useState<any[]>([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const fetchUserStats = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/stats/me`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) setUserStats(await res.json());
    } catch (err) { console.error("Error fetching stats", err); }
  }, [token, API_URL]);

  const fetchContainerMetrics = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/stats/container`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const metrics = await res.json();
        setCurrentMetrics(metrics);
        
        if (metrics.online) {
          setInstanceState("running");
          const now = new Date();
          const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
          
          setPerformanceHistory(prev => {
            const newData = [...prev, { time: timeStr, cpu: metrics.cpu, ram: metrics.ram }];
            return newData.slice(-20); // Keep last 20 points
          });
        } else if (instanceState === "running") {
          setInstanceState("stopped");
        }
      }
    } catch (err) { console.error("Error fetching metrics", err); }
  }, [token, instanceState]);

  const toggleInstance = async () => {
    if (!token) return;
    
    if (instanceState === "stopped") {
      setInstanceState("starting");
      try {
        const response = await fetch(`${API_URL}/api/instances/start`, {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.status === "success" || data.status === "already_running") {
            setVncUrl(data.vnc_url);
            setVncPassword(data.vnc_password);
            setInstanceState("running");
            fetchUserStats();
          }
        } else {
          setInstanceState("stopped");
          alert("Erreur lors du lancement de l'instance");
        }
      } catch (error) {
        setInstanceState("stopped");
      }
    } else {
      setInstanceState("starting");
      try {
        await fetch(`${API_URL}/api/instances/stop`, {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}` }
        });
        setInstanceState("stopped");
        setVncUrl("");
        setVncPassword("");
        fetchUserStats();
      } catch (error) {
        setInstanceState("running");
      }
    }
  };

  useEffect(() => {
    if (!token) return;
    
    fetchUserStats();
    fetchContainerMetrics();
    
    const statsInterval = setInterval(fetchUserStats, 10000);
    const metricsInterval = setInterval(fetchContainerMetrics, 5000);
    
    return () => {
      clearInterval(statsInterval);
      clearInterval(metricsInterval);
    };
  }, [token, fetchUserStats, fetchContainerMetrics]);

  return (
    <InstanceContext.Provider value={{ 
      instanceState, vncUrl, vncPassword, userStats, 
      currentMetrics, performanceHistory, toggleInstance,
      refreshStats: fetchUserStats 
    }}>
      {children}
    </InstanceContext.Provider>
  );
};

export const useInstance = () => useContext(InstanceContext);
