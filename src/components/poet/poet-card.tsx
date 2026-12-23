"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { poetEra, toFaDigits, type Poet } from "@/lib/ganjoor";
import { Icon } from "@/components/icon";

interface BioState {
  status: "idle" | "loading" | "loaded" | "error";
  text: string;
}

export function PoetCard({ poet }: { poet: Poet }) {
  const cardRef = useRef<HTMLLIElement>(null);
  const [bio, setBio] = useState<BioState>({ status: "idle", text: "" });

  const loadBio = useCallback(async () => {
    setBio({ status: "loading", text: "" });
    try {
      const res = await fetch(`/api/poet/${poet.id}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json() as { poet: { description: string | null } };
      setBio({ status: "loaded", text: (data.poet.description ?? "").trim() });
    } catch {
      setBio({ status: "error", text: "" });
    }
  }, [poet.id]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void loadBio();
      }
    }, { rootMargin: "400px" });
    observer.observe(card);
    return () => observer.disconnect();
  }, [loadBio]);

  const places = [poet.birthPlace, poet.deathPlace && poet.deathPlace !== poet.birthPlace ? poet.deathPlace : null]
    .filter(Boolean)
    .join("، ");

  return (
    <li ref={cardRef} className="poet-item">
      <article className="poet-card">
        <Link href={`/poet/${poet.id}`} className="poet-card-main">
          <span className="poet-card-heading">
            <span className="poet-name">{poet.nickname || poet.name}</span>
            <Icon name="chevron" size={16} />
          </span>
          <span className="poet-meta fa-nums">{poetEra(poet)}</span>
          {places && <span className="poet-places">{places}</span>}
        </Link>
        <div className="poet-bio">
          {bio.status === "loaded" && bio.text ? (
            <p title={bio.text}>{bio.text}</p>
          ) : bio.status === "error" ? (
            <p>
              زندگینامه در دسترس نیست.{" "}
              <button type="button" onClick={() => void loadBio()} className="text-button">دوباره تلاش کن</button>
            </p>
          ) : (
            <div className="space-y-2" aria-hidden="true">
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-5/6" />
            </div>
          )}
        </div>
        {poet.pinOrder > 0 && (
          <span className="poet-pin">از برگزیدگان <span className="fa-nums">{toFaDigits(poet.pinOrder)}</span></span>
        )}
      </article>
    </li>
  );
}
