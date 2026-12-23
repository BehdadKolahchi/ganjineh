import { groupCouplets, toFaDigits, type Poem, type Verse } from "@/lib/ganjoor";
import { Icon } from "@/components/icon";

function VerseNumber({ value }: { value: number }) {
  return (
    <span className="beyt-number fa-nums" aria-label={`بیت ${toFaDigits(value)}`}>
      {toFaDigits(value)}
    </span>
  );
}

function VerseText({ verse, centered = false }: { verse: Verse; centered?: boolean }) {
  const prose = verse.versePosition === 4 || verse.versePosition === 5;
  return (
    <p className={`${prose ? "verse-text verse-text-prose" : "verse-text"} ${centered ? "verse-text-centered" : ""}`}>
      {verse.text}
    </p>
  );
}

function BeytMeaning({ summary, index }: { summary: string; index: number }) {
  return (
    <details className="beyt-meaning">
      <summary aria-label={`معنی بیت ${toFaDigits(index)}`}>
        <Icon name="chevron" size={13} className="meaning-chevron" />
        معنی بیت
      </summary>
      <p>{summary}</p>
    </details>
  );
}

export function VerseBody({ poem }: { poem: Poem }) {
  const couplets = groupCouplets(poem.verses ?? []);

  return (
    <div className="poem-body">
      {couplets.map((couplet, index) => {
        const first = couplet.verses[0];
        const isBeytRow = couplet.verses.length === 2 && (first.versePosition === 0 || first.versePosition === 1);
        const blockNumber = index + 1;
        const summary = couplet.verses.find((verse) => verse.coupletSummary)?.coupletSummary;
        const centered = !isBeytRow && (first.versePosition === 2 || first.versePosition === 3);

        if (isBeytRow) {
          return (
            <article key={`${couplet.index}-${first.vOrder}`} className="beyt">
              <div className="beyt-grid">
                <div className="beyt-first">
                  <VerseNumber value={blockNumber} />
                  <VerseText verse={couplet.verses[0]} />
                </div>
                <div className="beyt-second">
                  <VerseText verse={couplet.verses[1]} />
                </div>
              </div>
              {summary && <BeytMeaning summary={summary} index={blockNumber} />}
            </article>
          );
        }

        return (
          <article key={`${couplet.index}-${first.vOrder}`} className="single-verse">
            <div className="single-verse-row">
              {!centered && <VerseNumber value={blockNumber} />}
              <div className="single-verse-content"><VerseText verse={first} centered={centered} /></div>
            </div>
            {summary && <p className="featured-summary">{summary}</p>}
          </article>
        );
      })}
    </div>
  );
}
