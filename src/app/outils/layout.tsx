import "./atelier-workbench.css";
import RelatedTools from "@/components/RelatedTools";
import ShareButtons from "@/components/ShareButtons";
import FavoriteButton from "@/components/FavoriteButton";
import ToolJsonLd from "@/components/ToolJsonLd";
import Link from "next/link";
import ToolUseTracker from "@/components/ToolUseTracker";
import AffiliateSlot from "@/components/AffiliateSlot";

export default function OutilsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="tool-shelf no-print"><div className="atelier-wrap">
        <Link href="/#outils">← Tous les outils</Link>
        <FavoriteButton />
      </div></div>
      {children}
      <AffiliateSlot />
      <ShareButtons />
      <RelatedTools />
      <ToolJsonLd />
      <ToolUseTracker />
    </>
  );
}
