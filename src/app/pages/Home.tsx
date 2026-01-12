import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { Project } from '../data/projects';
import { GalleryItem } from '../components/GalleryItem';
import { ProjectModal } from '../components/ProjectModal';
import { useData } from '../context/DataContext';
import { Link } from 'react-router-dom';

// --- Utility: Linear Interpolation (Lerp) ---
const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;

export default function Home() {
  const { projects, serviceContent } = useData();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollPos, setScrollPos] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null); // Modal State

  // Physics State
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const touchStartRef = useRef(0);
  const maxScrollRef = useRef(0);

  // --- Smooth Scroll Logic ---
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;

    // Calculate max scrollable width
    const containerWidth = scrollContainerRef.current.scrollWidth;
    const windowWidth = window.innerWidth;
    maxScrollRef.current = containerWidth - windowWidth;

    // Lerp: Move current towards target smoothly
    currentScrollRef.current = lerp(currentScrollRef.current, targetScrollRef.current, 0.08);

    // Apply transform
    setScrollPos(currentScrollRef.current);

    requestAnimationFrame(handleScroll);
  }, []);

  useEffect(() => {
    const animationFrame = requestAnimationFrame(handleScroll);
    return () => cancelAnimationFrame(animationFrame);
  }, [handleScroll]);

  // --- Event Listeners (Wheel & Touch) ---
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Modal이 열려있으면 스크롤 막기 (옵션)
      if (selectedProject) return;

      if (window.innerWidth >= 768) {
        const delta = e.deltaY * 0.8;
        targetScrollRef.current += delta;
        targetScrollRef.current = Math.max(0, Math.min(targetScrollRef.current, maxScrollRef.current));
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (selectedProject) return;
      touchStartRef.current = e.touches[0].clientX;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (selectedProject) return;
      if (window.innerWidth >= 768) {
        const touchDelta = touchStartRef.current - e.touches[0].clientX;
        targetScrollRef.current += touchDelta * 1.5;
        targetScrollRef.current = Math.max(0, Math.min(targetScrollRef.current, maxScrollRef.current));
        touchStartRef.current = e.touches[0].clientX;
      }
    };

    window.addEventListener('wheel', handleWheel);
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [selectedProject]);


  return (
    <div className="relative w-full h-screen bg-[#111] text-[#e0e0e0] overflow-hidden font-sans selection:bg-white selection:text-black">

      {/* Header / Nav */}
      <header className="fixed top-0 left-0 w-full z-40 px-6 py-6 flex justify-between items-center mix-blend-difference pointer-events-none md:pointer-events-auto">
        <div className="flex flex-col pointer-events-auto">
          <h1 className="text-xl font-bold tracking-tighter uppercase">Aristide Gallery</h1>
          <span className="text-xs text-gray-400 tracking-widest mt-1">EST. 2026</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium tracking-wide pointer-events-auto">
          <a href="#" className="hover:opacity-50 transition-opacity">WORK</a>
        </nav>
        <button className="md:hidden pointer-events-auto">
          <Plus className="w-6 h-6" />
        </button>
      </header>

      {/* Main Gallery Container */}
      <div
        className="w-full h-full md:flex md:items-center overflow-y-auto md:overflow-hidden"
        style={{ cursor: 'grab' }}
      >
        <div
          ref={scrollContainerRef}
          className="flex flex-col md:flex-row md:items-end h-auto md:h-[80vh] px-0 md:px-[10vw] gap-0 md:gap-0 transition-transform duration-75 ease-linear will-change-transform"
          style={{
            transform: typeof window !== 'undefined' && window.innerWidth >= 768
              ? `translateX(${-scrollPos}px)`
              : 'none'
          }}
        >
          {/* Intro Text Block (Service Content) */}
          <div className="shrink-0 w-full md:w-[30vw] px-6 py-20 md:py-0 flex flex-col justify-center items-start z-10 bg-[#111] md:bg-transparent">
            <h2 className="text-5xl md:text-7xl font-light leading-[1.1] mb-8">
              {serviceContent.title} <br />
              <span className="font-serif italic text-gray-400">{serviceContent.subtitle}</span>
            </h2>
            <p className="max-w-xs text-sm text-gray-400 leading-relaxed mb-8">
              {serviceContent.description}
            </p>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest border-b border-white/20 pb-1">
              <span>Scroll to Explore</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Gallery Items */}
          {projects.map((project, index) => (
            <GalleryItem
              key={project.id}
              data={project}
              index={index}
              hoveredIndex={hoveredIndex}
              setHoveredIndex={setHoveredIndex}
              onClick={() => setSelectedProject(project)}
            />
          ))}

          {/* End Spacer */}
          <div className="shrink-0 w-full md:w-[20vw] flex items-center justify-center px-6 py-20 md:py-0">
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">Next Exhibition</p>
              <h3 className="text-2xl font-serif italic">Coming Soon</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Progress */}
      <div className="fixed bottom-6 left-6 right-6 flex justify-between items-end mix-blend-difference pointer-events-none z-30">
        <div className="text-[10px] md:text-xs tracking-widest text-gray-400">
          SCROLL VELOCITY: {Math.abs(currentScrollRef.current - targetScrollRef.current).toFixed(0)}
        </div>
        <div className="text-[10px] md:text-xs tracking-widest text-gray-400 flex gap-4 pointer-events-auto">
          <Link to="/admin" className="hover:opacity-50 transition-opacity">ADMIN</Link>
        </div>
      </div>

      {/* MODAL POPUP */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          index={projects.findIndex(p => p.id === selectedProject.id)}
          onClose={() => setSelectedProject(null)}
        />
      )}

      {/* Decorative Grain Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-50 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat mix-blend-overlay"></div>
    </div>
  );
}
