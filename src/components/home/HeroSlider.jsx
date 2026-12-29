import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { optimizedImageUrl, optimizedImageSrcSet } from '../../utils/imageUrl';

export default function HeroSlider({ banners, settings }) {
  const autoplay = settings?.autoplay !== false;
  const savedInterval = Number(settings?.intervalMs ?? 5000);
  const interval = Number.isFinite(savedInterval) ? Math.min(30000, Math.max(2000, savedInterval)) : 5000;
  const [current, setCurrent] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);
  const dragRef = useRef({ startX: 0, startY: 0, moved: false });

  useEffect(() => {
    if (banners.length <= 1 || !autoplay || isDragging) return;
    const timer = setInterval(() => setCurrent(c => (c + 1) % banners.length), interval);
    return () => clearInterval(timer);
  }, [banners.length, autoplay, interval, isDragging]);

  const goToSlide = (index) => {
    if (!banners.length) return;
    setCurrent((index + banners.length) % banners.length);
  };

  const handleTouchStart = (event) => {
    if (banners.length <= 1) return;
    const touch = event.touches[0];
    dragRef.current = { startX: touch.clientX, startY: touch.clientY, moved: false };
    setIsDragging(true);
    setDragOffset(0);
  };

  const handleTouchMove = (event) => {
    if (!isDragging || banners.length <= 1) return;
    const touch = event.touches[0];
    const deltaX = touch.clientX - dragRef.current.startX;
    const deltaY = touch.clientY - dragRef.current.startY;

    if (Math.abs(deltaX) > 8) dragRef.current.moved = true;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      setDragOffset(deltaX);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    const width = sliderRef.current?.offsetWidth || 0;
    const threshold = Math.max(50, width * 0.14);

    if (dragOffset <= -threshold) {
      goToSlide(current + 1);
    } else if (dragOffset >= threshold) {
      goToSlide(current - 1);
    }

    setIsDragging(false);
    setDragOffset(0);
  };

  const handleMouseDown = (event) => {
    if (event.button !== 0 || banners.length <= 1) return;
    event.preventDefault();
    dragRef.current = { startX: event.clientX, startY: event.clientY, moved: false };
    setIsDragging(true);
    setDragOffset(0);
  };

  const handleMouseMove = (event) => {
    if (!isDragging || banners.length <= 1) return;
    const deltaX = event.clientX - dragRef.current.startX;
    const deltaY = event.clientY - dragRef.current.startY;

    if (Math.abs(deltaX) > 8) dragRef.current.moved = true;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      setDragOffset(deltaX);
    }
  };

  const handleLinkClick = (event) => {
    if (dragRef.current.moved) {
      event.preventDefault();
      dragRef.current.moved = false;
    }
  };

  if (banners.length === 0) return null;

  return (
    <section
      ref={sliderRef}
      aria-label="Homepage banners"
      className="softy-home-banner relative overflow-hidden touch-pan-y"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
    >
      <div
        className={`flex h-full ${isDragging ? '' : 'transition-transform duration-700 ease-out'}`}
        style={{ transform: `translateX(calc(-${current * 100}% + ${dragOffset}px))` }}
      >
        {banners.map((b, i) => (
          <div key={b._id || i} className="relative grid w-full min-w-0 shrink-0 items-center" inert={i !== current}>
            <picture className="col-start-1 row-start-1 block self-center">
              {b.mobileImage && <source media="(max-width: 767px)" srcSet={optimizedImageUrl(b.mobileImage, { width: 1000, quality: 'auto:good' })} />}
              <img src={optimizedImageUrl(b.image, { width: 2000, quality: 'auto:good' })} srcSet={optimizedImageSrcSet(b.image, [1000, 1600, 2000], { quality: 'auto:good' })} sizes="100vw" alt={b.title || 'Homepage banner'} className="block h-auto w-full" />
            </picture>
            {(b.subtitle || b.description || (b.linkText && (b.linkUrl || b.link))) && <>
            <div className="absolute inset-0 bg-gradient-to-r from-charcoal/60 via-charcoal/10 to-transparent" />
            <div className="relative z-10 col-start-1 row-start-1 text-white max-w-lg px-8 sm:px-14">
              <span className="text-xs tracking-[0.28em] uppercase text-blush mb-4 block">{b.title}</span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.08] mb-5">{b.subtitle}</h1>
              <p className="text-sm leading-relaxed mb-7 max-w-sm text-[#EFE7DD]">{b.description}</p>
              {b.linkText && (b.linkUrl || b.link) && <Link
                to={b.linkUrl || b.link}
                onClick={handleLinkClick}
                className="inline-block border border-white text-white px-8 py-3.5 text-xs tracking-[0.16em] uppercase hover:bg-white hover:text-charcoal transition-all"
              >
                {b.linkText}
              </Link>}
            </div></>}
          </div>
        ))}
      </div>
      {banners.length > 1 && <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
        {banners.map((_, i) => (
          <button key={i} type="button" aria-label={`Show banner ${i + 1}`} aria-pressed={i === current} onClick={() => goToSlide(i)} className={`h-3 rounded-full border border-white transition-all duration-300 ${i === current ? 'bg-oxblood w-7' : 'bg-white w-3'}`} />
        ))}
      </div>}
    </section>
  );
}
