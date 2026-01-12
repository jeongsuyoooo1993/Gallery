import React from 'react';
import { MapPin } from 'lucide-react';
import { Project } from '../data/projects';

interface GalleryItemProps {
  data: Project;
  index: number;
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  onClick: () => void;
}

export function GalleryItem({ data, index, hoveredIndex, setHoveredIndex, onClick }: GalleryItemProps) {
  const isHovered = hoveredIndex === index;
  const isSomeoneHovered = hoveredIndex !== null;
  const isDimmed = isSomeoneHovered && !isHovered;

  return (
    <div
      onMouseEnter={() => setHoveredIndex(index)}
      onMouseLeave={() => setHoveredIndex(null)}
      onClick={onClick}
      className={`
        relative group
        w-full h-[60vh] md:h-full 
        md:w-[20vw] /* Default Width */
        shrink-0 
        border-b md:border-b-0 md:border-l border-white/10 
        overflow-hidden 
        transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]
        cursor-pointer
        ${isHovered ? 'md:w-[45vw]' : ''} /* Expand on Hover */
      `}
    >
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-gray-900 pointer-events-none">
        <img
          src={data.img}
          alt={data.title}
          className={`
            w-full h-full object-cover transition-all duration-1000 ease-out
            ${isHovered ? 'scale-105 saturate-100 opacity-100' : 'scale-125 saturate-0 opacity-60'}
            ${isDimmed ? 'opacity-30 blur-[2px]' : ''}
          `}
        />
        <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 transition-opacity duration-500 ${isHovered ? 'opacity-60' : 'opacity-80'}`} />
      </div>

      <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-between z-10 pointer-events-none">
        <div className={`
          text-4xl md:text-6xl font-light tracking-tighter opacity-80 mix-blend-overlay transition-transform duration-700
          ${isHovered ? 'translate-y-0 opacity-100' : '-translate-y-4'}
        `}>
          {String(index + 1).padStart(2, '0')}
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center mix-blend-difference">
          <h2 className={`
            font-bold uppercase tracking-tighter transition-all duration-700 ease-out
            ${isHovered ? 'text-5xl md:text-8xl opacity-100 translate-y-0' : 'text-2xl opacity-0 translate-y-10'}
          `}>
            {data.title}
          </h2>
        </div>

        <div className={`
          flex flex-col md:flex-row md:items-end justify-between gap-4 transition-all duration-500
          ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-60 translate-y-4'}
        `}>
          <div className="flex flex-col">
            <span className="text-xs text-blue-300 font-medium tracking-widest mb-1">{data.category} — {data.year}</span>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <MapPin className="w-3 h-3" />
              {data.location}
            </div>
          </div>
          <div className={`
            max-w-xs text-sm text-gray-300 leading-relaxed hidden md:block transition-all delay-100 duration-700
            ${isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}
          `}>
            {data.desc}
          </div>
        </div>
      </div>

      <div className={`absolute bottom-0 left-0 h-[2px] bg-blue-400 transition-all duration-700 ease-in-out ${isHovered ? 'w-full' : 'w-0'}`} />
    </div>
  );
}
