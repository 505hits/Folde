// Texts guests see when a couple shares the invitation: the prefilled WhatsApp
// message and the link preview card. They follow the invitation language.
export const SHARE_COPY = {
  en: { message: "You are warmly invited to our wedding! View details and RSVP online here:", title: "You're Invited! | Wedding Invitation", description: "You are warmly invited to our wedding celebration. Click to view our details and RSVP." },
  fr: { message: "Vous êtes chaleureusement invités à notre mariage ! Retrouvez toutes les informations et répondez en ligne ici :", title: "Vous êtes invités ! | Invitation de mariage", description: "Vous êtes chaleureusement invités à notre mariage. Touchez pour voir les informations et répondre en ligne." },
  es: { message: "¡Nos encantaría contar con vuestra presencia en nuestra boda! Aquí tenéis todos los detalles y podéis confirmar asistencia:", title: "¡Estáis invitados! | Invitación de boda", description: "Nos encantaría celebrar nuestra boda con vosotros. Tocad para ver los detalles y confirmar asistencia." },
  it: { message: "Siete invitati con gioia al nostro matrimonio! Qui trovate tutti i dettagli e potete confermare la vostra presenza:", title: "Siete invitati! | Invito di matrimonio", description: "Siete invitati con gioia al nostro matrimonio. Toccate per vedere i dettagli e confermare la presenza." },
  de: { message: "Wir laden euch herzlich zu unserer Hochzeit ein! Alle Details und die Online-Zusage findet ihr hier:", title: "Ihr seid eingeladen! | Hochzeitseinladung", description: "Wir laden euch herzlich zu unserer Hochzeit ein. Tippt hier für alle Details und eure Antwort." },
  pt: { message: "Temos o prazer de vos convidar para o nosso casamento! Vejam os detalhes e confirmem a presença online aqui:", title: "Estão convidados! | Convite de casamento", description: "Temos o prazer de vos convidar para o nosso casamento. Toquem para ver os detalhes e confirmar a presença." },
  ar: { message: "يسعدنا دعوتكم لحضور حفل زفافنا! يمكنكم الاطلاع على التفاصيل وتأكيد الحضور عبر هذا الرابط:", title: "أنتم مدعوون! | دعوة زفاف", description: "يسعدنا دعوتكم لحضور حفل زفافنا. اضغطوا لعرض التفاصيل وتأكيد الحضور." },
  ru: { message: "Приглашаем вас на нашу свадьбу! Все подробности и форма ответа здесь:", title: "Вы приглашены! | Приглашение на свадьбу", description: "Приглашаем вас на нашу свадьбу. Нажмите, чтобы узнать подробности и ответить на приглашение." },
};

export function shareCopy(language) {
  return Object.hasOwn(SHARE_COPY, language ?? '') ? SHARE_COPY[language] : SHARE_COPY.en;
}

// Guests see the published version, so its language comes before the draft's.
export function invitationLanguage(details) {
  return (details?.publishedData || details)?.language || 'en';
}
