import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './index.css';

import Navigation from './sections/Navigation';
import Hero from './sections/Hero';
import FeaturedRelease from './sections/FeaturedRelease';
import Discography from './sections/Discography';
import Live from './sections/Live';
import Story from './sections/Story';
import Press from './sections/Press';
import Film from './sections/Film';
import Newsletter from './sections/Newsletter';
import Contact from './sections/Contact';

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) {
      const snapTrigger = ScrollTrigger.create({
        snap: {
          snapTo: (value: number, self) => {
            const maxScroll = ScrollTrigger.maxScroll(window);
            const direction = self?.direction ?? 0;
            if (!maxScroll || !direction) return value;

            const position = value * maxScroll;
            const sections = Array.from(
              document.querySelectorAll<HTMLElement>('main > section')
            ).map(section => ({
              top: section.getBoundingClientRect().top + window.scrollY,
              height: section.offsetHeight,
            }));
            const previous = [...sections].reverse().find(section => section.top <= position + 1);
            const next = sections.find(section => section.top > position + 1);

            if (!previous || previous.height > window.innerHeight * 1.15) return value;

            const threshold = Math.min(window.innerHeight * 0.16, ((next?.top ?? position) - previous.top) * 0.5);
            const target = direction > 0
              ? position - previous.top >= threshold
                ? next?.top ?? position
                : previous.top
              : !next
                ? value
                : next.height > window.innerHeight * 1.15
                  ? previous.top
                  : next.top - position >= threshold
                    ? previous.top
                    : next.top;

            return target / maxScroll;
          },
          duration: { min: 0.25, max: 0.55 },
          delay: 0.15,
          inertia: false,
          ease: 'power2.out',
        },
      });

      return () => snapTrigger.kill();
    }

    // Wait for all ScrollTriggers to be created
    const timeout = setTimeout(() => {
      const pinned = ScrollTrigger.getAll()
        .filter(st => st.vars.pin)
        .sort((a, b) => a.start - b.start);
      
      const maxScroll = ScrollTrigger.maxScroll(window);
      
      if (!maxScroll || pinned.length === 0) return;

      // Build ranges and snap targets from pinned sections
      const pinnedRanges = pinned.map(st => ({
        start: st.start / maxScroll,
        end: (st.end ?? st.start) / maxScroll,
        center: (st.start + ((st.end ?? st.start) - st.start) * 0.5) / maxScroll,
      }));

      // Global snap configuration
      ScrollTrigger.create({
        snap: {
          snapTo: (value: number, self) => {
            // Check if within any pinned range (with buffer)
            const inPinned = pinnedRanges.some(
              r => value >= r.start - 0.02 && value <= r.end + 0.02
            );
            
            // If not in a pinned section, allow free scroll
            if (!inPinned) return value;

            // Snap in the current scroll direction so a downward scroll never
            // gets pulled back to a section the user has already passed.
            const direction = self?.direction ?? 0;
            const directionalTarget = direction > 0
              ? pinnedRanges.find(r => r.center >= value)?.center
              : direction < 0
                ? [...pinnedRanges].reverse().find(r => r.center <= value)?.center
                : undefined;

            if (direction && directionalTarget === undefined) return value;

            // With no scroll direction, use the nearest pinned center.
            const target = pinnedRanges.reduce(
              (closest, r) =>
                Math.abs(r.center - value) < Math.abs(closest - value)
                  ? r.center
                  : closest,
              directionalTarget ?? pinnedRanges[0]?.center ?? 0
            );

            return directionalTarget ?? target;
          },
          duration: { min: 0.25, max: 0.65 },
          delay: 0.2,
          inertia: false,
          ease: 'power2.out',
        },
      });
    }, 500);

    return () => {
      clearTimeout(timeout);
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);

  return (
    <div className="relative bg-forest">
      {/* Grain Overlay */}
      <div className="grain-overlay" />
      
      {/* Navigation */}
      <Navigation />
      
      {/* Main Content */}
      <main className="relative">
        {/* Section 1: Hero - z-10 */}
        <Hero />
        
        {/* Section 2: Featured Release - z-20 */}
        <FeaturedRelease />
        
        {/* Section 3: Discography - z-30 */}
        <Discography />
        
        {/* Section 4: Live - z-40 */}
        <Live />
        
        {/* Section 5: Story - z-50 */}
        <Story />
        
        {/* Section 6: Press - z-60 (flowing) */}
        <Press />
        
        {/* Section 7: Film - z-70 */}
        <Film />
        
        {/* Section 8: Newsletter - z-80 */}
        <Newsletter />
        
        {/* Section 9: Contact - z-90 (flowing) */}
        <Contact />
      </main>
    </div>
  );
}

export default App;
