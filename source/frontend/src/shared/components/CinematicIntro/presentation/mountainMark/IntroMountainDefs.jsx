import { MOUNTAIN_GRADIENTS } from "./data/mountainGradients.js";
import { MOUNTAIN_REVEAL_MASKS } from "./data/mountainMasks.js";

export default function IntroMountainDefs() {
  return (
    <defs>
      {MOUNTAIN_GRADIENTS.map((gradient) => (
        <linearGradient id={gradient.id} key={gradient.id} {...gradient.attrs}>
          {gradient.stops.map((stop) => (
            <stop key={gradient.id + "-" + stop.offset} {...stop} />
          ))}
        </linearGradient>
      ))}
      {MOUNTAIN_REVEAL_MASKS.map((mask) => (
        <mask id={mask.id} key={mask.id} maskUnits="userSpaceOnUse">
          <rect {...mask.rect} />
        </mask>
      ))}
    </defs>
  );
}
