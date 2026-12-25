"use client";

import dynamic from "next/dynamic";
import { Component, ReactNode, useRef, useState } from "react";
import { CurrentChapter } from "./Chapter";
import { ActivityName, activities, finishes, ModelName } from "./content";
import ApertureSection from "./sections/ApertureSection";
import BuySection from "./sections/BuySection";
import CameraSection from "./sections/CameraSection";
import ChipSection from "./sections/ChipSection";
import Header from "./sections/Header";
import Hero from "./sections/Hero";
import IslandSection from "./sections/IslandSection";
import PowerSection from "./sections/PowerSection";
import SiteFooter from "./sections/SiteFooter";
import SpecsSection from "./sections/SpecsSection";
import ZoomSection from "./sections/ZoomSection";
import useChapters from "./useChapters";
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
  const [model, setModel] = useState<ModelName>("pro");
  const { position, chapter } = useChapters();
  const [shown, setShown] = useState<ActivityName[]>(activities.map(({ name }) => name));

  // These change many times per second, so they live outside of React's state
  const zoom = useRef(1);
  const spin = useRef({ angle: 0, held: false });
  const film = useRef(0); // Seconds of the camera film

  // Keeps the activities in their original order
  const toggleActivity = (name: ActivityName) =>
    setShown((current) =>
      activities
        .map((activity) => activity.name)
        .filter((item) => (item === name ? !current.includes(item) : current.includes(item)))
    );

  return (
    <div className="ip18" data-finish={finish.name}>
      <div className="ip18-air" aria-hidden="true">
        <i /> <i /> <i />
      </div>
      <div className="ip18-stage" aria-hidden="true">
        <StageBoundary>
          <Stage finish={finish} shown={shown} model={model} chapter={chapter} position={position} zoom={zoom} spin={spin} film={film} />
        </StageBoundary>
      </div>
      <Header />
      <CurrentChapter value={chapter}>
        <main>
          <Hero finish={finish} onFinish={setFinish} />
          <CameraSection finish={finish} clock={film} />
          <ApertureSection />
          <ZoomSection zoom={zoom} />
          <IslandSection shown={shown} onToggle={toggleActivity} />
          <ChipSection />
          <PowerSection finish={finish} onFinish={setFinish} spin={spin} />
          <BuySection finish={finish} onFinish={setFinish} model={model} onModel={setModel} />
          <SpecsSection />
        </main>
      </CurrentChapter>
      <SiteFooter />
    </div>
  );
}
