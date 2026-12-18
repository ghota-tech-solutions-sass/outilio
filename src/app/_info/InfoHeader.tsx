import type { ReactNode } from "react";
import s from "./info.module.css";

export default function InfoHeader({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <header className={s.hero}>
      <div className={s.wrap}>
        <p className={s.eyebrow}>{label}</p>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
