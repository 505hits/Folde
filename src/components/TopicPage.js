import Image from "next/image";
import Link from "next/link";
import { absolute, localizeHref, pagePath } from "@/lib/routes.mjs";
import { breadcrumbSchema, faqSchema, productSchema } from "@/lib/seo";
import { openings, topicContent, topicImage, topicLabels, topicUi } from "@/lib/topic-content";
import TopicLinks from "./TopicLinks";
import article from "@/app/blog/blog.module.css";
import styles from "./topic-page.module.css";

function Table({ head, rows, caption }) {
  return (
    <div className={article.tableWrap} tabIndex={0} role="region" aria-label={caption}>
      <table>
        <thead><tr>{head.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map(([first, ...rest]) => <tr key={first}><th scope="row">{first}</th>{rest.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Openings({ locale }) {
  return (
    <ul className={styles.gallery}>
      {openings(locale).map((item) => (
        <li key={item.name}>
          <Link href={item.href} aria-label={`${topicUi[locale].tap} : ${item.name}`}>
            <span className={styles.still}><Image src={item.src} alt={item.text} fill sizes="(max-width: 640px) 45vw, 180px" /></span>
            <strong>{item.name}</strong>
            <small>{item.text}</small>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function TopicPage({ topic, locale = "en" }) {
  const c = topicContent[locale][topic];
  const ui = topicUi[locale];
  const path = pagePath(locale, topic);
  const schemas = [
    ...(["landing", "cost"].includes(topic) ? [productSchema({ name: `FOLDÈ ${topicLabels.landing[locale]}`, description: c.description, url: absolute(path), inLanguage: locale })] : []),
    faqSchema(c.faqs),
    breadcrumbSchema([[ui.home, pagePath(locale, "home")], [topicLabels[topic][locale], path]]),
  ];
  return (
    <div className={article.articlePage}>
      {schemas.map((schema, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />)}
      <nav className={article.breadcrumb} aria-label={ui.crumbs}><Link href={pagePath(locale, "home")}>{ui.home}</Link><span>/</span><span>{topicLabels[topic][locale]}</span></nav>
      <header className={`${article.articleHero} ${styles.hero}`}>
        <div>
          <p className={article.eyebrow}>{c.eyebrow}</p>
          <h1>{c.h1}</h1>
          <p className={article.lede}>{c.lede}</p>
          <div className={article.introActions}>
            <Link className={article.primaryButton} href={localizeHref(locale, "/checkout")}>{ui.primary}</Link>
            <Link className={article.secondaryButton} href={pagePath(locale, "collections")}>{ui.secondary}</Link>
          </div>
          <p className={article.byline}>{ui.reassurance}<br />{ui.updated}</p>
        </div>
        <div className={styles.phone}><Image src={topicImage(topic)} alt={c.imageAlt} fill priority sizes="270px" /></div>
      </header>
      <div className={`${article.articleContent} ${styles.body}`}>
        <section className={article.quickAnswer}><p className={article.label}>{ui.short}</p><p>{c.short}</p></section>
        {c.sections.map((section) => {
          const List = section.ordered ? "ol" : "ul";
          return (
            <section key={section.h}>
              <h2>{section.h}</h2>
              {section.body && <div dangerouslySetInnerHTML={{ __html: section.body }} />}
              {section.list && <List>{section.list.map((item) => <li key={item}>{item}</li>)}</List>}
              {section.table && <Table {...section.table} caption={section.h} />}
              {section.gallery && <Openings locale={locale} />}
            </section>
          );
        })}
        <section className={article.faq}>
          <h2>{ui.faq}</h2>
          {c.faqs.map(([q, answer]) => <details key={q}><summary>{q}</summary><p>{answer}</p></details>)}
        </section>
        <section className={article.inlineCta}>
          <h2 className={article.inlineCtaTitle}>{ui.finalTitle}</h2>
          <p>{ui.finalText}</p>
          <div className={article.introActions}><Link className={article.primaryButton} href={localizeHref(locale, "/checkout")}>{ui.primary}</Link></div>
        </section>
        <TopicLinks locale={locale} current={topic} />
      </div>
    </div>
  );
}
