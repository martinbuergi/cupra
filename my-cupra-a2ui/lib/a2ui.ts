"use client";

// Which A2UI screen the app shows: the cohort (?cohort= or the Profile switch, kept on the device).

import { useSyncExternalStore } from "react";

const KEY = "my-cupra-a2ui-cohort";
const EVENT = "a2ui-cohort";

export interface Cohort {
  key: string;
  label: string;
  rule: string;
  doc: string;
}

export interface A2uiMessage {
  version: string;
  [kind: string]: unknown;
}

export interface Screen {
  cohort: Cohort;
  cohorts: Cohort[];
  messages: A2uiMessage[] | null;
}

export interface A2uiAction {
  name: string;
  context?: Record<string, unknown>;
}

/** public/a2ui/runtime.js, loaded in the browser (it imports the A2UI renderer from esm.sh). */
export interface Runtime {
  settings(): Promise<{ surface: string; cohorts: Cohort[] }>;
  screen(cohort: string): Promise<Screen>;
  mount(el: HTMLElement, onAction: (a: A2uiAction) => void): { render(m: A2uiMessage[]): void; dispose(): void };
}

let runtime: Promise<Runtime> | null = null;
export function loadRuntime(): Promise<Runtime> {
  runtime ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${location.origin}/a2ui/runtime.js`) as Promise<Runtime>;
  return runtime;
}

function fromQuery(name: string, storageKey: string) {
  const v = new URLSearchParams(location.search).get(name);
  if (v) localStorage.setItem(storageKey, v);
  return localStorage.getItem(storageKey) ?? "";
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** The chosen cohort key ("" until one is chosen: the first cohort in the settings). */
export function useCohort(): [string, (key: string) => void] {
  const key = useSyncExternalStore(subscribe, () => fromQuery("cohort", KEY), () => "");
  const set = (k: string) => {
    localStorage.setItem(KEY, k);
    window.dispatchEvent(new Event(EVENT));
  };
  return [key, set];
}
