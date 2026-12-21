// Public API of the submarine scene. Owned by the scene agent; other code imports only from here.
import "./scene.css";

export { CabinScene } from "./CabinScene";
export type { CabinSceneProps } from "./CabinScene";
export { CabinFrame } from "./CabinFrame";
export type { CabinFrameProps } from "./CabinFrame";
export { PortholeBanner } from "./PortholeBanner";
export type { PortholeBannerProps } from "./PortholeBanner";
export { Lamp, CoffeeMug, DigitalClock, Books, Headphones, Lantern, Radio, GoalsNote, SoundToggle } from "./DeskProps";
export type { PropProps } from "./DeskProps";
export { Cat } from "./Cat";
export type { CatProps } from "./Cat";
export { Porthole } from "./Porthole";
export type { PortholeProps } from "./Porthole";
export { useSoundOn, setSoundOn } from "./sound";
