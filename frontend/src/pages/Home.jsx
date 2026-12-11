import HomeHero from "../components/home/HomeHero";
import HomeUtilities from "../components/home/HomeUtilities";
import styles from "../modules/Home.module.css";

export default function Home() {
  return (
    <main className={styles.home}>
      <HomeHero />
      <HomeUtilities />
    </main>
  );
}
