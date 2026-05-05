import React, { useState, useEffect } from 'react';
import slide1 from './images/slide1.jpg';
import slide2 from './images/slide2.jpg';
import slide3 from './images/slide3.jpg';
import slide4 from './images/slide4.jpg';

const images = [slide1, slide2, slide3, slide4];

function Slider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex(prev => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(id);
  }, []);

  function prev() {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  }

  function next() {
    setIndex((prev) => (prev + 1) % images.length);
  }

  return (
    <div className="slider">
      <div className="slider-inner">
        <img src={images[index]} alt="Слайд" className="slider-image" />
        <button className="slider-btn slider-btn-left" onClick={prev}>{'<'}</button>
        <button className="slider-btn slider-btn-right" onClick={next}>{'>'}</button>
      </div>
      <div className="slider-dots">
        {images.map((_, i) => (
          <span
            key={i}
            className={
              'slider-dot ' + (i === index ? 'slider-dot-active' : '')
            }
          />
        ))}
      </div>
    </div>
  );
}

export default Slider;