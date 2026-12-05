import { HeroSlider } from "../features/home/HeroSlider";
import { Ticker } from "../features/home/Ticker";
import { Manifesto } from "../features/home/Manifesto";
import { Numbers } from "../features/home/Numbers";
import { Roster } from "../features/home/Roster";
import { Villages } from "../features/home/Villages";
import { Sides } from "../features/home/Sides";
import { Squads } from "../features/home/Squads";
import { OutlineMarquee } from "../features/home/OutlineMarquee";
import { Versus } from "../features/home/Versus";
import { Beasts } from "../features/home/Beasts";
import { Timeline } from "../features/home/Timeline";
import { Rivals } from "../features/home/Rivals";
import { Quotes } from "../features/home/Quotes";
import { DailyShinobi } from "../features/home/DailyShinobi";
import { DrawAFile } from "../features/home/DrawAFile";
import { Join } from "../features/home/Join";
import { useTitle } from "../hooks/useTitle";

export function Home() {
  useTitle();
  return (
    <>
      <h1 className="sr-only">Naruto Shippuden Archive: characters, jutsu, squads, story arcs and games</h1>
      <HeroSlider />
      <Ticker />
      <Manifesto />
      <Numbers />
      <Roster />
      <Villages />
      <Sides />
      <Squads />
      <OutlineMarquee />
      <Versus />
      <Beasts />
      <Timeline />
      <Rivals />
      <Quotes />
      <DailyShinobi />
      <DrawAFile />
      <Join />
    </>
  );
}
