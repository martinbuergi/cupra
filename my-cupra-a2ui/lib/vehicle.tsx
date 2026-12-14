"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type DepartureTimer = {
  id: string;
  time: string;
  days: string[];
  enabled: boolean;
  climate: boolean;
  chargeTo: number;
};

export type ChargeSession = {
  id: string;
  date: string;
  location: string;
  kwh: number;
  minutes: number;
  type: "AC" | "DC";
};

export type Notification = {
  id: string;
  at: number;
  title: string;
  body: string;
};

export type VehicleState = {
  model: string;
  nickname: string;
  plate: string;
  vin: string;
  locked: boolean;
  trunkClosed: boolean;
  windowsClosed: boolean;
  lightsOff: boolean;
  battery: number;
  plugged: boolean;
  charging: boolean;
  chargeLimit: number;
  plugAndCharge: boolean;
  batteryCare: boolean;
  climaOn: boolean;
  climaTarget: number;
  seatHeatLeft: boolean;
  seatHeatRight: boolean;
  windowHeating: boolean;
  outsideTemp: number;
  insideTemp: number;
  mileage: number;
  nextInspectionDays: number;
  nextInspectionKm: number;
  tyrePressure: [number, number, number, number];
  speedAlert: { enabled: boolean; limit: number };
  areaAlert: { enabled: boolean; radiusKm: number };
  antiTheft: boolean;
  timers: DepartureTimer[];
  chargeHistory: ChargeSession[];
  notifications: Notification[];
  parking: { address: string; since: number };
  sentRoute: string | null;
  tribePoints: number;
  redeemed: string[];
};

const KM_PER_PERCENT = 4.5;

const initialState: VehicleState = {
  model: "CUPRA Born VZ",
  nickname: "Night Rider",
  plate: "4821 MCK",
  vin: "VSSZZZK1ZRP000001",
  locked: true,
  trunkClosed: true,
  windowsClosed: true,
  lightsOff: true,
  battery: 68,
  plugged: true,
  charging: false,
  chargeLimit: 80,
  plugAndCharge: true,
  batteryCare: false,
  climaOn: false,
  climaTarget: 21,
  seatHeatLeft: false,
  seatHeatRight: false,
  windowHeating: false,
  outsideTemp: 9,
  insideTemp: 11,
  mileage: 12480,
  nextInspectionDays: 214,
  nextInspectionKm: 17520,
  tyrePressure: [2.6, 2.6, 2.5, 2.7],
  speedAlert: { enabled: false, limit: 120 },
  areaAlert: { enabled: false, radiusKm: 10 },
  antiTheft: true,
  timers: [
    {
      id: "t1",
      time: "07:30",
      days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      enabled: true,
      climate: true,
      chargeTo: 80,
    },
    {
      id: "t2",
      time: "09:00",
      days: ["Sat"],
      enabled: false,
      climate: false,
      chargeTo: 100,
    },
  ],
  chargeHistory: [
    { id: "c1", date: "2026-12-12", location: "Home wallbox", kwh: 31.4, minutes: 290, type: "AC" },
    { id: "c2", date: "2026-12-09", location: "Ionity · AP-7 Martorell", kwh: 42.0, minutes: 31, type: "DC" },
    { id: "c3", date: "2026-12-05", location: "Home wallbox", kwh: 18.7, minutes: 175, type: "AC" },
    { id: "c4", date: "2026-12-01", location: "Mall car park · Diagonal", kwh: 12.2, minutes: 95, type: "AC" },
  ],
  notifications: [],
  parking: { address: "Carrer de Pallars 193, 08005 Barcelona", since: Date.now() - 1000 * 60 * 95 },
  sentRoute: null,
  tribePoints: 1340,
  redeemed: [],
};

type Ctx = {
  state: VehicleState;
  rangeKm: number;
  pending: string | null;
  toast: string | null;
  update: (patch: Partial<VehicleState>) => void;
  /** Simulates a round-trip to the car: shows a pending state, then applies the patch. */
  command: (label: string, patch: Partial<VehicleState> | ((s: VehicleState) => Partial<VehicleState>), done?: string) => void;
  notify: (title: string, body: string) => void;
  showToast: (msg: string) => void;
  reset: () => void;
};

const VehicleContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "my-cupra-mock-v1";

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<VehicleState>(initialState);
  const [pending, setPending] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const hydrated = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate once from localStorage
      if (raw) setState({ ...initialState, ...JSON.parse(raw) });
    } catch {
      /* ignore corrupt storage */
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (hydrated.current) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const notify = useCallback((title: string, body: string) => {
    setState((s) => ({
      ...s,
      notifications: [{ id: crypto.randomUUID(), at: Date.now(), title, body }, ...s.notifications].slice(0, 30),
    }));
  }, []);

  const update = useCallback((patch: Partial<VehicleState>) => setState((s) => ({ ...s, ...patch })), []);

  const command = useCallback<Ctx["command"]>(
    (label, patch, done) => {
      setPending(label);
      setTimeout(() => {
        setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
        setPending(null);
        const msg = done ?? `${label} — done`;
        showToast(msg);
        notify(label, msg);
      }, 1400);
    },
    [notify, showToast],
  );

  // Simulated charging and cabin temperature drift.
  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => {
        let next = s;
        if (s.charging) {
          const battery = Math.min(s.chargeLimit, s.battery + 1);
          next = { ...next, battery, charging: battery < s.chargeLimit };
        }
        if (s.climaOn && s.insideTemp !== s.climaTarget) {
          const step = s.insideTemp < s.climaTarget ? 0.5 : -0.5;
          next = { ...next, insideTemp: Math.round((s.insideTemp + step) * 2) / 2 };
        }
        return next;
      });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...initialState, parking: { ...initialState.parking, since: Date.now() - 1000 * 60 * 95 } });
    showToast("Demo data reset");
  }, [showToast]);

  const value = useMemo<Ctx>(
    () => ({
      state,
      rangeKm: Math.round(state.battery * KM_PER_PERCENT),
      pending,
      toast,
      update,
      command,
      notify,
      showToast,
      reset,
    }),
    [state, pending, toast, update, command, notify, showToast, reset],
  );

  return <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>;
}

export function useVehicle() {
  const ctx = useContext(VehicleContext);
  if (!ctx) throw new Error("useVehicle must be used inside VehicleProvider");
  return ctx;
}

export { KM_PER_PERCENT };
