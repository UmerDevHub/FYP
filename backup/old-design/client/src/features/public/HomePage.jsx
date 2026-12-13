import HomeCars from './HomeCars.jsx';
import HomeHero from './HomeHero.jsx';
import HomeInspection from './HomeInspection.jsx';
import { Branches, SellSteps } from './HomeSections.jsx';

// The public home page (Proposal, asked for by Umer): search, newest cars, inspection, selling.
export default function HomePage() {
  return (
    <>
      <title>AK Motors | Inspected used cars</title>
      <HomeHero />
      <HomeCars />
      <HomeInspection />
      <SellSteps />
      <Branches />
    </>
  );
}
