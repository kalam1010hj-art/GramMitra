import HomeHero from "../components/home/HomeHero";
import HomeUtilities from "../components/home/HomeUtilities";
import HomeSchemes from "../components/home/HomeSchemes";
import HomeNotices from "../components/home/HomeNotices";
import HomeHelp from "../components/home/HomeHelp";
import styles from "../modules/Home.module.css";

// Keep the public landing page small; each section owns its own data and UI.
export default function Home() {
  return <div className={styles.home}><main>
    <HomeHero/>
    <HomeUtilities/>
    <HomeSchemes/>
    <HomeNotices/>
    <HomeHelp/>
  </main></div>;
}
