import { ReactNode } from 'react';
import { fitRoom, useFit } from '@/hooks/useFitBooks';
import '@/styles/night.css';
import '@/styles/shelf-fit.css';

interface LibraryRoomProps {
  children: ReactNode;
  wall: ReactNode;
  bin: ReactNode;
  isNight: boolean;
  onToggleLamp: () => void;
}

export function LibraryRoom({ children, wall, bin, isNight, onToggleLamp }: LibraryRoomProps) {
  const roomRef = useFit(fitRoom);

  return <div ref={roomRef} className="library-room" data-night={isNight}>
    <div className="room-wall" aria-hidden="true">
      <div className="room-window window-left"><div className="window-sky"><span className="window-cloud" /><span className="window-hills" /></div><span className="window-cross" /><span className="window-sill" /></div>
      <div className="room-window window-right"><div className="window-sky"><span className="window-cloud" /><span className="window-hills" /></div><span className="window-cross" /><span className="window-sill" /></div>
      <div className="wall-picture"><span /></div>
      <div className="room-plant"><span className="plant-stem" /><i /><i /><i /><i /><i /><div className="plant-pot" /></div>
    </div>
    <div className="room-floor" aria-hidden="true"><div className="room-rug" /></div>
    <div className="room-lettering">{wall}</div>
    <div className="room-bookcase">
      {children}
      <div className="bookcase-feet" aria-hidden="true"><span /><span /></div>
      <div className="lamp-spot">
        <span className="lamp-glow" aria-hidden="true" />
        <button type="button" className="lamp" aria-label="Lamp" aria-pressed={isNight} title={isNight ? 'Turn the lamp off' : 'Turn the lamp on'} onClick={onToggleLamp}>
          <span className="lamp-shade" />
          <span className="lamp-stem" />
          <span className="lamp-base" />
          <span className="lamp-chain" />
        </button>
      </div>
    </div>
    <div className="room-dark" aria-hidden="true" />
    <div className="bin-track">{bin}</div>
  </div>;
}
