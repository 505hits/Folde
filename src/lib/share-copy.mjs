// Texts guests see when a couple shares the invitation: the prefilled WhatsApp,
// email and text messages and the link preview card. They follow the invitation language.
export const SHARE_COPY = {
  en: { subject: "Wedding Invitation", email: "We would love for you to join us on our special day! View details & RSVP here:", sms: "Check out our wedding website and RSVP here:",
    message: "You are warmly invited to our wedding! View details and RSVP online here:", title: "You're Invited! | Wedding Invitation", description: "You are warmly invited to our wedding celebration. Click to view our details and RSVP." },
  fr: { subject: "Invitation à notre mariage", email: "Nous serions très heureux de vous compter parmi nous le jour de notre mariage ! Retrouvez les informations et répondez ici :", sms: "Découvrez notre faire-part de mariage et répondez ici :",
    message: "Vous êtes chaleureusement invités à notre mariage ! Retrouvez toutes les informations et répondez en ligne ici :", title: "Vous êtes invités ! | Invitation de mariage", description: "Vous êtes chaleureusement invités à notre mariage. Touchez pour voir les informations et répondre en ligne." },
  es: { subject: "Invitación a nuestra boda", email: "¡Nos haría mucha ilusión que nos acompañarais en nuestro gran día! Ved los detalles y confirmad asistencia aquí:", sms: "Aquí tenéis nuestra invitación de boda para confirmar asistencia:",
    message: "¡Nos encantaría contar con vuestra presencia en nuestra boda! Aquí tenéis todos los detalles y podéis confirmar asistencia:", title: "¡Estáis invitados! | Invitación de boda", description: "Nos encantaría celebrar nuestra boda con vosotros. Tocad para ver los detalles y confirmar asistencia." },
  it: { subject: "Invito al nostro matrimonio", email: "Saremmo felici di avervi con noi nel nostro giorno speciale! Trovate i dettagli e potete confermare la presenza qui:", sms: "Ecco il nostro invito di matrimonio, confermate qui la vostra presenza:",
    message: "Siete invitati con gioia al nostro matrimonio! Qui trovate tutti i dettagli e potete confermare la vostra presenza:", title: "Siete invitati! | Invito di matrimonio", description: "Siete invitati con gioia al nostro matrimonio. Toccate per vedere i dettagli e confermare la presenza." },
  de: { subject: "Einladung zu unserer Hochzeit", email: "Wir würden uns sehr freuen, unseren großen Tag mit euch zu feiern! Alle Details und die Zusage findet ihr hier:", sms: "Hier ist unsere Hochzeitseinladung, bitte antwortet über diesen Link:",
    message: "Wir laden euch herzlich zu unserer Hochzeit ein! Alle Details und die Online-Zusage findet ihr hier:", title: "Ihr seid eingeladen! | Hochzeitseinladung", description: "Wir laden euch herzlich zu unserer Hochzeit ein. Tippt hier für alle Details und eure Antwort." },
  pt: { subject: "Convite para o nosso casamento", email: "Adoraríamos contar convosco no nosso dia especial! Vejam os detalhes e confirmem a presença aqui:", sms: "Vejam o nosso convite de casamento e confirmem a presença aqui:",
    message: "Temos o prazer de vos convidar para o nosso casamento! Vejam os detalhes e confirmem a presença online aqui:", title: "Estão convidados! | Convite de casamento", description: "Temos o prazer de vos convidar para o nosso casamento. Toquem para ver os detalhes e confirmar a presença." },
  ar: { subject: "دعوة لحضور حفل زفافنا", email: "يسعدنا أن تشاركونا يومنا المميز! يمكنكم الاطلاع على التفاصيل وتأكيد الحضور هنا:", sms: "إليكم دعوة زفافنا، يرجى تأكيد الحضور هنا:",
    message: "يسعدنا دعوتكم لحضور حفل زفافنا! يمكنكم الاطلاع على التفاصيل وتأكيد الحضور عبر هذا الرابط:", title: "أنتم مدعوون! | دعوة زفاف", description: "يسعدنا دعوتكم لحضور حفل زفافنا. اضغطوا لعرض التفاصيل وتأكيد الحضور." },
  ru: { subject: "Приглашение на нашу свадьбу", email: "Будем рады видеть вас в наш особенный день! Подробности и форма ответа здесь:", sms: "Наше свадебное приглашение и форма ответа здесь:",
    message: "Приглашаем вас на нашу свадьбу! Все подробности и форма ответа здесь:", title: "Вы приглашены! | Приглашение на свадьбу", description: "Приглашаем вас на нашу свадьбу. Нажмите, чтобы узнать подробности и ответить на приглашение." },
};

export function shareCopy(language) {
  return Object.hasOwn(SHARE_COPY, language ?? '') ? SHARE_COPY[language] : SHARE_COPY.en;
}

// Guests see the published version, so its language comes before the draft's.
export function invitationLanguage(details) {
  return (details?.publishedData || details)?.language || 'en';
}
