"use client";

import dynamic from "next/dynamic";
import { Component, ReactNode, useCallback, useRef, useState } from "react";
import { ActivityName, activities, apertures, finishes } from "./content";
import ApertureSection from "./sections/ApertureSection";
import BatterySection from "./sections/BatterySection";
import ChipSection from "./sections/ChipSection";
import FinishSection from "./sections/FinishSection";
import Header from "./sections/Header";
import Hero from "./sections/Hero";
import IslandSection from "./sections/IslandSection";
import LensesSection from "./sections/LensesSection";
import SiteFooter from "./sections/SiteFooter";
import SpecsSection from "./sections/SpecsSection";
import "./showcase.css";

// WebGL only works in the browser. The text is readable before the 3D arrives.
const Stage = dynamic(() => import("./stage/Stage"), { ssr: false });

/** Without WebGL the page still works, just without the 3D objects. */
class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The complete iPhone 18 Pro page. Holds the few choices the 3D stage reacts to. */
export default function Showcase() {
  const [finish, setFinish] = useState(finishes[0]);
  const [aperture, setAperture] = useState(apertures[1].f);
  const [shown, setShown] = useState<ActivityName[]>(activities.map(({ name }) => name));

  // Rotation lives in a ref because it changes many times per second.
  const spin = useRef(0);
  const requestFrame = useCallback(() => window.dispatchEvent(new Event("scroll")), []);

  // Keeps the activities in their original order
  const toggleActivity = (name: ActivityName) =>
    setShown((current) =>
      activities
        .map((activity) => activity.name)
        .filter((item) => (item === name ? !current.includes(item) : current.includes(item)))
    );

  return (
    <div className="ip18" data-finish={finish.name}>
      <div className="ip18-stage" aria-hidden="true">
        <StageBoundary>
          <Stage finish={finish} aperture={aperture} shown={shown} spin={spin} />
        </StageBoundary>
      </div>
      <Header />
      <main>
        <Hero finish={finish} onFinish={setFinish} />
        <ApertureSection value={aperture} onChange={setAperture} />
        <LensesSection />
        <IslandSection shown={shown} onToggle={toggleActivity} />
        <ChipSection />
        <BatterySection />
        <FinishSection finish={finish} onFinish={setFinish} spin={spin} onSpin={requestFrame} />
        <SpecsSection />
      </main>
      <SiteFooter />
    </div>
  );
}
