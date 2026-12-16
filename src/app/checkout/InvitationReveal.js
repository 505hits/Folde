import styles from './mobile-building.module.css';

export const revealDuration = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2600;

const titles = {
  en: 'Creating your invitation',
  fr: 'Création de votre invitation',
  es: 'Creando vuestra invitación',
};

function Sprig({ mirrored }) {
  return (
    <g transform={mirrored ? 'translate(240 0) scale(-1 1)' : undefined}>
      <path d="M88 116 Q29 103 46 44" fill="none" stroke="currentColor" />
      <path d="M46 46 Q38 35 51 22 Q53 39 46 46 M43 64 Q26 56 29 40 Q42 50 43 64 M44 78 Q57 71 58 51 Q44 59 44 78 M52 94 Q34 92 26 73 Q45 79 52 94 M62 102 Q56 86 66 75 Q71 88 62 102 M75 112 Q54 121 43 107 Q62 104 75 112 M82 114 Q70 106 77 93 Q87 101 82 114"/>
      <circle cx="34" cy="67" r="2"/><circle cx="57" cy="36" r="2"/><circle cx="51" cy="123" r="2"/>
    </g>
  );
}

export default function InvitationReveal({ account, locale, date }) {
  const initials = [account.name, account.partnerName].map(name => Array.from(name.trim())[0]);
  const stamp = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').reverse().join('  ·  ') : 'F O L D È';
  return (
    <div className={styles.reveal} role="status" data-invitation-reveal="">
      <div className={styles.art} aria-hidden="true">
        <div className={styles.envelope}>
          <div className={styles.flap} />
          <div className={styles.paper}>
            <svg viewBox="0 0 240 140" fill="currentColor"><Sprig /><Sprig mirrored /></svg>
            <div>{initials[0]}<em>&amp;</em>{initials[1]}</div>
            <small>{stamp}</small>
          </div>
          <div className={styles.pocket} />
          <div className={styles.seal}>F</div>
        </div>
      </div>
      <strong>{titles[locale] || titles.en}</strong>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
