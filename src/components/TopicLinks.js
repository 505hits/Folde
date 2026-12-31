import Link from "next/link";
import { PAGE_SLUGS, pagePath } from "@/lib/routes.mjs";
import { TOPIC_KEYS, topicLabels, topicUi } from "@/lib/topic-content";
import styles from "./topic-page.module.css";

// Links between the search landing pages of one language.
export default function TopicLinks({ locale, current }) {
  const keys = ["landing", ...TOPIC_KEYS].filter((key) => key !== current && PAGE_SLUGS[key][locale] !== undefined);
  return (
    <nav className={styles.links} aria-label={topicUi[locale].more}>
      <h2>{topicUi[locale].more}</h2>
      <ul className={styles.more}>
        {keys.map((key) => <li key={key}><Link href={pagePath(locale, key)}>{topicLabels[key][locale]}</Link></li>)}
      </ul>
    </nav>
  );
}
