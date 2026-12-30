import { CSSProperties, Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { spineTone } from '@/lib/spineTone';
import { Book } from '@/types/book';
import { EndWindow, GlobePendant, LeafyPlant, RoundTree, Staircase, WallGlobe, WallPicture } from './HallwayDecor';
import '@/styles/hallway.css';

const GLIMPSE_ROWS = 3;
const GLIMPSE_PER_ROW = 6;

type Move = { kind: 'door'; year: number; slot: number } | { kind: 'up' } | { kind: 'down' };

interface HallwayProps {
  /** Hung on the wall facing the viewer, beside the corridor of doors. */
  frontWall: ReactNode;
  /** Takes the corridor's place, for example search results. */
  instead?: ReactNode;
  books: Book[];
  /** One door each, newest first. */
  years: number[];
  /** The room just left: start in its hallway, at its door. */
  returnedFrom?: number;
  onEnter: (year: number) => void;
}

/** What you see past the open door: the room's own books, in miniature. */
function Glimpse({ books }: { books: Book[] }) {
  const perRow = Math.min(GLIMPSE_PER_ROW, Math.ceil(books.length / GLIMPSE_ROWS));
  return (
    <span className="door-glimpse">
      {Array.from({ length: GLIMPSE_ROWS }, (_, row) => (
        <span key={row} className="glimpse-shelf">
          {books.slice(row * perRow, (row + 1) * perRow).map((book, i) => (
            <i key={book.id ?? i} className={spineTone(book)} style={{ height: `${66 + (book.title.length % 5) * 7}%` }} />
          ))}
        </span>
      ))}
    </span>
  );
}

export function Hallway({ frontWall, instead, books, years, returnedFrom, onEnter }: HallwayProps) {
  const perHall = useIsMobile() ? 2 : 3;
  // Held as a door, not a hallway number, so it survives a change of perHall.
  const [firstDoor, setFirstDoor] = useState(() => Math.max(0, years.indexOf(returnedFrom)));
  const [move, setMove] = useState<Move | null>(null);
  const hallRef = useRef<HTMLElement>(null);
  const returnDoor = useRef<HTMLButtonElement>(null);

  const hall = Math.floor(firstDoor / perHall);
  const doors = years.slice(hall * perHall, (hall + 1) * perHall);
  const upstairs = years.slice((hall + 1) * perHall, (hall + 2) * perHall);
  const upstairsYears = upstairs.length > 1 ? `${upstairs[0]} – ${upstairs[upstairs.length - 1]}` : `${upstairs[0]}`;

  useEffect(() => {
    if (!returnDoor.current) return;
    hallRef.current.scrollIntoView({ block: 'nearest' });
    returnDoor.current.focus({ preventScroll: true });
  }, []);

  const finish = (done: Move) => {
    if (done.kind === 'door') {
      onEnter(done.year);
      return;
    }
    setFirstDoor((hall + (done.kind === 'up' ? 1 : -1)) * perHall);
    setMove(null);
    // The button that was pressed belongs to the hallway we just left.
    hallRef.current.focus({ preventScroll: true });
  };

  const start = (next: Move) => {
    if (move) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish(next);
    else setMove(next);
  };

  const camera = move?.kind === 'door' ? { '--slot': move.slot } as CSSProperties : undefined;

  return (
    <div className="hallway">
      <div className="hall-front" data-move={move?.kind}>{frontWall}</div>

      {instead ? <div className="hall-instead">{instead}</div> : (
        <nav ref={hallRef} className="hall-stage" tabIndex={-1} aria-label={`Hallway ${hall + 1} of ${Math.ceil(years.length / perHall)}`}>
          <div className="hall-scene">
            <div key={hall} className="hall-world" data-move={move?.kind} style={camera}>
              <div className="hall-ceiling" />
              <div className="hall-floor"><div className="hall-rug" /></div>
              <div className="hall-back">
                {upstairs.length > 0 ? (
                  <button
                    type="button"
                    className="hall-stairs"
                    aria-label={`Take the stairs to the next hallway, ${upstairsYears}`}
                    onClick={() => start({ kind: 'up' })}
                  >
                    <span className="stairs-sign">
                      {upstairsYears}
                    </span>
                    <Staircase />
                  </button>
                ) : <EndWindow />}
              </div>
              <div className="hall-wall hall-wall-left" />
              <div className="hall-wall hall-wall-right">
                {Array.from({ length: perHall }, (_, slot) => {
                  const year = doors[slot];
                  const style = { '--slot': slot } as CSSProperties;
                  if (year === undefined) {
                    return <div key={slot} className="door-gap" style={style}><WallPicture /></div>;
                  }
                  const yearBooks = books.filter((book) => book.year === year);
                  const count = `${yearBooks.length} ${yearBooks.length === 1 ? 'book' : 'books'}`;
                  return (
                    <button
                      key={year}
                      ref={year === returnedFrom ? returnDoor : undefined}
                      type="button"
                      className="door"
                      style={style}
                      data-open={move?.kind === 'door' && move.year === year}
                      aria-label={`Open the ${year} room, ${count}`}
                      title={`${year}: ${count}`}
                      onClick={() => start({ kind: 'door', year, slot })}
                    >
                      <Glimpse books={yearBooks} />
                      <span className="door-leaf">
                        <span className="door-year">{year}</span>
                        <span className="door-panels"><i /><i /></span>
                        <span className="door-knob" />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="hall-props">
                <GlobePendant x={0} z={0.9} width={11} />
                <GlobePendant x={0} z={0.45} width={11} />
                <GlobePendant x={0} z={0.08} width={11} />
                {/* Farthest first, so nearer globes are painted over them. */}
                {Array.from({ length: perHall }, (_, i) => perHall - 1 - i).map((gap) => (
                  <Fragment key={gap}>
                    <WallGlobe side="left" gap={gap} />
                    <WallGlobe side="right" gap={gap} />
                  </Fragment>
                ))}
                <LeafyPlant x={-39} z={0.94} width={18} />
                <RoundTree x={39} z={0.94} width={17} />
              </div>
            </div>
          </div>
          {hall > 0 && (
            <button type="button" className="leave-room" onClick={() => start({ kind: 'down' })}>
              <ArrowDown aria-hidden="true" />
              Downstairs
            </button>
          )}
        </nav>
      )}
      <div
        className="hall-veil"
        data-move={move?.kind}
        onAnimationEnd={() => move && finish(move)}
      />
    </div>
  );
}
