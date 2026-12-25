"use client";
import { useEffect, useState } from "react";

export default function NameMark() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) return;

    const update = () => {
      setVisible(hero.getBoundingClientRect().bottom <= 0);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed left-5 top-5 z-50 leading-[0.78] mix-blend-difference md:left-8"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 0.5s ease" }}
    >
      <p className="font-display text-[1.9rem] font-normal uppercase text-white md:text-[2.4rem]">
        ABIYYU
      </p>
      <p className="text-[1.6rem] font-black uppercase text-white md:text-[2rem]">
        FAISAL
      </p>
    </div>
  );
}
