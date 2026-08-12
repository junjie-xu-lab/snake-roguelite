const paths = {
  play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zm6 0h4v14h-4z', gear: 'M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5m9 3.5-2.1-1.2.1-2.4-2.4-2.4-2.4.1L12 3 10.8 6.1 8.4 6 6 8.4l.1 2.4L3 12l3.1 1.2L6 15.6 8.4 18l2.4-.1L12 21l1.2-3.1 2.4.1 2.4-2.4-.1-2.4z', help: 'M9.4 9a2.7 2.7 0 1 1 4.8 1.7c-1.2 1.1-2.2 1.4-2.2 3M12 18h.01', trophy: 'M8 4h8v5a4 4 0 0 1-8 0zm0 2H5v2a3 3 0 0 0 3 3m8-5h3v2a3 3 0 0 1-3 3M12 13v5m-4 2h8', download: 'M12 3v12m-5-5 5 5 5-5M5 20h14'
};
export function Icon({ name, size = 22 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>; }
