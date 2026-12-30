import { ReactNode } from 'react';
import { fitResults, useFit } from '@/hooks/useFitBooks';
import '@/styles/shelf-fit.css';

/** Search matches on their year shelves, in place of the hallway's corridor. */
export function SearchResults({ children, bin }: { children: ReactNode; bin: ReactNode }) {
  const ref = useFit(fitResults);
  return (
    <div ref={ref} className="instead-shelves">
      <div className="room-bookcase">{children}</div>
      <div className="bin-track">{bin}</div>
    </div>
  );
}
