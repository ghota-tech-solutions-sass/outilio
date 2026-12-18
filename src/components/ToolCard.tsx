import Link from "next/link";
import type { Tool } from "@/data/tools";
import { categoryLabel } from "@/data/categories";

const marks: Record<string, string> = {
  Immobilier: "m²",
  Finance: "€",
  Emploi: "h",
  Business: "HT",
  Dev: "{ }",
  Image: "px",
  Sante: "+",
  Securite: "✳",
  Conversion: "⇄",
  Texte: "Aa",
  Outils: "□",
};

export default function ToolCard({ title, description, href, category, badge }: Tool) {
  return (
    <Link href={href} className="workshop-row">
      <span aria-hidden="true" className="row-mark" data-kind={category}>
        {marks[category] || "◦"}
      </span>
      <div className="row-body">
        <span className="row-category">
          {categoryLabel(category)}
          {badge && <small className="row-badge"> · {badge}</small>}
        </span>
        <h3>{title}</h3>
        <span className="row-description">{description}</span>
      </div>
      <span aria-hidden="true" className="row-arrow">
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 15.5l11-11m-9 0h9v9" />
        </svg>
      </span>
    </Link>
  );
}
