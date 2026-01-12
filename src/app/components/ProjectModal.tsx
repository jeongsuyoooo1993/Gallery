import React, { useEffect } from 'react';
import { X, ArrowRight, MapPin } from 'lucide-react';
import { Project } from '../data/projects';

interface ProjectModalProps {
  project: Project;
  index: number;
  onClose: () => void;
}

export function ProjectModal({ project, index, onClose }: ProjectModalProps) {
  // ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-12 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full h-full max-w-7xl bg-[#111] border border-white/10 flex flex-col md:flex-row shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-50 p-2 bg-black/50 rounded-full border border-white/20 hover:bg-white text-white hover:text-black transition-all duration-300 group"
        >
          <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
        </button>

        {/* Left: Image Area */}
        <div className="w-full md:w-2/3 h-[40vh] md:h-full relative overflow-hidden bg-gray-900 group">
          <img
            src={project.img}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-[2s] ease-in-out group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent pointer-events-none" />

          {/* Overlay Text on Image (Mobile only) */}
          <div className="absolute bottom-6 left-6 md:hidden">
            <h2 className="text-3xl font-bold uppercase tracking-tighter text-white">{project.title}</h2>
          </div>
        </div>

        {/* Right: Content Area */}
        <div className="w-full md:w-1/3 h-[60vh] md:h-full p-8 md:p-12 flex flex-col bg-[#0a0a0a] relative">
          {/* Decorative Number */}
          <span className="absolute top-4 right-6 text-[10rem] font-bold text-white/[0.03] leading-none select-none -z-0">
            {String(index + 1).padStart(2, '0')}
          </span>

          <div className="relative z-10 flex flex-col h-full">
            <div className="mb-auto mt-12 md:mt-0">
              <span className="inline-block px-3 py-1 mb-6 border border-blue-500/30 text-blue-400 text-[10px] font-bold tracking-[0.2em] uppercase rounded-full">
                {project.category}
              </span>

              <h2 className="hidden md:block text-5xl font-light leading-none mb-6 uppercase tracking-tighter text-white">
                {project.title.split(' ').map((word, i) => (
                  <span key={i} className="block">{word}</span>
                ))}
              </h2>

              <div className="flex flex-col gap-3 text-sm text-gray-500 mb-8 border-l-2 border-white/10 pl-4 py-1">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{project.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 text-center text-gray-400 font-serif italic">Y</span>
                  <span>{project.year}</span>
                </div>
              </div>

              <p className="text-gray-300 leading-relaxed text-sm md:text-base font-light">
                {project.desc}
              </p>
            </div>


          </div>
        </div>

      </div>
    </div>
  );
}
