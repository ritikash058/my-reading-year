import { ReactNode } from 'react';

export function LibraryRoom({ children, wall, bin }: { children: ReactNode; wall: ReactNode; bin: ReactNode }) {
  return <div className="library-room">
    <div className="room-wall" aria-hidden="true">
      <div className="room-window window-left"><div className="window-sky"><span className="window-cloud" /><span className="window-hills" /></div><span className="window-cross" /><span className="window-sill" /></div>
      <div className="room-window window-right"><div className="window-sky"><span className="window-cloud" /><span className="window-hills" /></div><span className="window-cross" /><span className="window-sill" /></div>
      <div className="wall-picture"><span /></div>
      <div className="room-lamp"><div className="lamp-shade" /><div className="lamp-stem" /><div className="lamp-base" /></div>
      <div className="room-plant"><span className="plant-stem" /><i /><i /><i /><i /><i /><div className="plant-pot" /></div>
    </div>
    <div className="room-lettering">{wall}</div>
    <div className="room-bookcase">{children}<div className="bookcase-feet" aria-hidden="true"><span /><span /></div></div>
    <div className="bin-track">{bin}</div>
    <div className="room-floor" aria-hidden="true"><div className="room-rug" /></div>
  </div>;
}
