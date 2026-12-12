import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender, staticFile } from "remotion";

const WEIGHTS: Array<[string, string]> = [
  ["Regular", "400"],
  ["Medium", "500"],
  ["SemiBold", "600"],
  ["Bold", "700"],
  ["ExtraBold", "800"],
];

const handle = delayRender("Loading Pretendard");
Promise.all(
  WEIGHTS.map(([name, weight]) =>
    loadFont({
      family: "Pretendard",
      url: staticFile(`fonts/Pretendard-${name}.woff2`),
      weight,
    }),
  ),
)
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
