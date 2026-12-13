import Link from "next/link";
import { samples, workspaceSamples } from "./samples";
import styles from "./page.module.css";

export const dynamic = "force-static";

export const metadata = {
  title: "Connections",
  description: "See how Labit connects lab equipment, reports and patient delivery.",
  alternates: { canonical: "/connections" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

function SampleImage({ id, caption }) {
  return (
    <a className={styles.sample} href={`/connection-samples/${id}.png`}>
      <img src={`/connection-samples/${id}-preview.webp`} width={720} height={400} alt="" />
      <span>{caption} <span aria-hidden="true">↗</span></span>
    </a>
  );
}

export default function ConnectionsPage() {
  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/platform" className={styles.brand}>Labit</Link>
          <Link href="/partner">Partner with us <span aria-hidden="true">↗</span></Link>
        </nav>

        <header className={styles.hero}>
          <h1>Connections</h1>
          <p>See what Labit takes in from lab equipment and what it sends back to staff and patients.</p>
        </header>

        <section aria-labelledby="samples-heading">
          <div className={styles.sectionHeading}>
            <h2 id="samples-heading">From device to patient</h2>
            <p>Sample outputs use fictional patient data.</p>
          </div>
          <div className={styles.grid}>
            {samples.map(({ id, title, input, output, caption }) => (
              <article key={id} id={id} className={styles.card}>
                <h3>{title}</h3>
                <dl className={styles.flow}>
                  <div><dt>In</dt><dd>{input}</dd></div>
                  <div><dt>Out</dt><dd>{output}</dd></div>
                </dl>
                <SampleImage id={id} caption={caption} />
              </article>
            ))}
          </div>
        </section>

        <section className={styles.workspaces} aria-labelledby="workspaces-heading">
          <div className={styles.sectionHeading}>
            <h2 id="workspaces-heading">Desk and Hub workflows</h2>
            <p>Illustrated screens with fictional data.</p>
          </div>
          <div className={styles.grid}>
            {workspaceSamples.map(({ id, caption }) => <SampleImage key={id} id={id} caption={caption} />)}
          </div>
        </section>

        <footer className={styles.footer}>
          <Link href="/partner">Explore Labit partnerships <span aria-hidden="true">↗</span></Link>
        </footer>
      </div>
    </main>
  );
}
