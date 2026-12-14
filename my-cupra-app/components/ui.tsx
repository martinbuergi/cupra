"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import Icon from "./Icon";

export function Header({ title, back = true, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const router = useRouter();
  return (
    <header className="screen-header">
      {back ? (
        <button className="icon-btn" onClick={() => router.back()} aria-label="Back">
          <Icon name="back" />
        </button>
      ) : (
        <span className="icon-btn-spacer" />
      )}
      <h1>{title}</h1>
      {right ?? <span className="icon-btn-spacer" />}
    </header>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle ${checked ? "on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

export function Row({
  icon,
  title,
  sub,
  href,
  right,
}: {
  icon?: string;
  title: string;
  sub?: ReactNode;
  href?: string;
  right?: ReactNode;
}) {
  const inner = (
    <>
      {icon && (
        <span className="row-icon">
          <Icon name={icon} size={20} />
        </span>
      )}
      <span className="row-text">
        <span className="row-title">{title}</span>
        {sub && <span className="row-sub">{sub}</span>}
      </span>
      {right ?? (href && <Icon name="chevron" size={18} className="muted" />)}
    </>
  );
  return href ? (
    <Link href={href} className="row">
      {inner}
    </Link>
  ) : (
    <div className="row">{inner}</div>
  );
}

export function Stepper({ value, onChange, min, max, step = 1, unit }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; unit?: string }) {
  return (
    <div className="stepper">
      <button className="icon-btn" aria-label="Decrease" onClick={() => onChange(Math.max(min, +(value - step).toFixed(1)))}>
        <Icon name="minus" />
      </button>
      <output>
        {value}
        {unit && <small>{unit}</small>}
      </output>
      <button className="icon-btn" aria-label="Increase" onClick={() => onChange(Math.min(max, +(value + step).toFixed(1)))}>
        <Icon name="plus" />
      </button>
    </div>
  );
}

export function BatteryBar({ value, limit }: { value: number; limit?: number }) {
  return (
    <div className="battery-bar" aria-label={`Battery ${value}%`}>
      <span style={{ width: `${value}%` }} />
      {limit !== undefined && <i style={{ left: `${limit}%` }} title={`Charge limit ${limit}%`} />}
    </div>
  );
}
