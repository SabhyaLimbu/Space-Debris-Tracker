import React from "react";

const Stars = ({ count = 100 }) => {
  const stars = Array.from({ length: count }).map((_, i) => {
    const size = Math.random() * 3 + 1;
    const top = Math.random() * 100;
    const left = Math.random() * 100;
    const duration = Math.random() * 3 + 2;
    const opacity = Math.random();

    return (
      <div
        key={i}
        className="absolute rounded-full bg-white pointer-events-none"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          top: `${top}%`,
          left: `${left}%`,
          opacity,
          animation: `twinkle ${duration}s infinite alternate`,
        }}
      />
    );
  });

  return <>{stars}</>;
};

export default Stars;