import type { Metadata } from "next";
import { getCenturies } from "@/lib/ganjoor";
import { PoetCard } from "@/components/poet/poet-card";
import { ErrorState } from "@/components/states";
import { toFaDigits } from "@/lib/ganjoor";

export const metadata: Metadata = {
  title: "شاعران",
  description: "فهرست شاعران شعر پارسی، به ترتیب قرن",
};

export const revalidate = 604800;

export default async function PoetsPage() {
  let centuries;
  try {
    centuries = await getCenturies();
  } catch {
    return <ErrorState title="شاعران نیامدند" message="دریافت فهرست شاعران ناکام ماند. دوباره تلاش کنید." />;
  }

  const pinned = centuries.find((group) => group.id === 0)?.poets ?? [];
  const pinnedIds = new Set(pinned.map((poet) => poet.id));
  const groups = centuries
    .filter((group) => group.id !== 0 && group.poets && group.poets.length > 0)
    .map((group) => ({
      ...group,
      poets: group.poets!.filter((poet) => !pinnedIds.has(poet.id)),
    }))
    .filter((group) => group.poets!.length > 0);
  const total = pinned.length + groups.reduce((count, group) => count + group.poets!.length, 0);

  return (
    <div>
      <header className="page-header page-header-row">
        <div>
          <p className="page-kicker">کتابخانه</p>
          <h1 className="page-title">شاعران</h1>
          <p className="page-description">شاعران را از برگزیدگان تا سده‌های دورتر بخوانید.</p>
        </div>
        <p className="section-note fa-nums">{toFaDigits(total)} شاعر</p>
      </header>

      {pinned.length > 0 && (
        <section className="poet-section" aria-labelledby="pinned-heading">
          <div className="section-heading">
            <h2 id="pinned-heading">برگزیدگان</h2>
          </div>
          <ul className="poet-grid">
            {pinned.map((poet) => <PoetCard key={poet.id} poet={poet} />)}
          </ul>
        </section>
      )}

      {groups.map((group) => (
        <section key={group.id} className="poet-section" aria-labelledby={`century-${group.id}`}>
          <div className="section-heading">
            <h2 id={`century-${group.id}`}>{group.name}</h2>
            <span className="section-note fa-nums">{toFaDigits(group.poets!.length)} شاعر</span>
          </div>
          <ul className="poet-grid">
            {group.poets!.map((poet) => <PoetCard key={poet.id} poet={poet} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}
