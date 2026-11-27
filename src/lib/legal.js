// Legal pages (legal notice, privacy policy, terms of sale) in EN / FR / ES.
//
// TO COMPLETE BEFORE PUBLISHING: the company details below. While any required
// field is empty, the three pages are served with "noindex" and show
// "[à compléter]" in place of the missing value.

export const LEGAL_INFO = {
  companyName: "",        // e.g. "FOLDÈ SAS" or "Prénom Nom, entrepreneur individuel"
  legalForm: "",          // e.g. "SAS au capital de 1 000 €" or "Entreprise individuelle (micro-entreprise)"
  siret: "",              // 14 digits
  rcs: "",                // e.g. "RCS Paris 123 456 789" (leave empty for a micro-entreprise not registered at the RCS)
  vat: "",                // intra-community VAT number, or "TVA non applicable, art. 293 B du CGI"
  address: "",            // registered office
  publicationDirector: "", // person responsible for the content
  mediator: "",           // consumer mediator (name + website), mandatory in France for B2C sales
  refundPolicy: {         // your refund rules, one sentence per language
    en: "",
    fr: "",
    es: "",
  },
  email: "folde.wedding@gmail.com",
  updated: "2026-11-27",
};

const REQUIRED = ["companyName", "legalForm", "siret", "address", "publicationDirector", "mediator"];
export const legalComplete = () => REQUIRED.every((key) => LEGAL_INFO[key]) && Object.values(LEGAL_INFO.refundPolicy).every(Boolean);

const value = (key, locale) => LEGAL_INFO[key] || (locale === "es" ? "[por completar]" : locale === "fr" ? "[à compléter]" : "[to be completed]");
const refund = (locale) => LEGAL_INFO.refundPolicy[locale] || value("", locale);

const HOST = "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA (vercel.com)";
const PROCESSORS = {
  en: [
    ["Vercel", "website hosting (United States)"],
    ["Supabase", "accounts, invitation content, guest replies and uploaded media"],
    ["Stripe", "payments (FOLDÈ never sees or stores your card details)"],
    ["Resend", "transactional emails (preview link, order, revision requests)"],
    ["Google", "Google sign-in if you choose it, and Google Analytics only if you accept cookies"],
    ["Kie.ai", "AI image and music generation, only when you use these tools"],
  ],
  fr: [
    ["Vercel", "hébergement du site (États-Unis)"],
    ["Supabase", "comptes, contenu des faire-part, réponses des invités et médias envoyés"],
    ["Stripe", "paiements (FOLDÈ ne voit ni ne conserve vos données de carte)"],
    ["Resend", "e-mails transactionnels (lien d’aperçu, commande, demandes de révision)"],
    ["Google", "connexion avec Google si vous la choisissez, et Google Analytics uniquement si vous acceptez les cookies"],
    ["Kie.ai", "génération d’images et de musiques par IA, uniquement si vous utilisez ces outils"],
  ],
  es: [
    ["Vercel", "alojamiento del sitio (Estados Unidos)"],
    ["Supabase", "cuentas, contenido de las invitaciones, respuestas de los invitados y archivos subidos"],
    ["Stripe", "pagos (FOLDÈ nunca ve ni guarda los datos de vuestra tarjeta)"],
    ["Resend", "correos transaccionales (enlace de vista previa, pedido, solicitudes de revisión)"],
    ["Google", "inicio de sesión con Google si lo elegís, y Google Analytics solo si aceptáis las cookies"],
    ["Kie.ai", "generación de imágenes y música con IA, solo si usáis estas herramientas"],
  ],
};
const list = (items) => `<ul>${items.map(([name, use]) => `<li><strong>${name}</strong> : ${use}</li>`).join("")}</ul>`;

// Each page: { title, description, sections: [{ heading, body (HTML) }] }.
export function legalPage(kind, locale = "en") {
  const v = (key) => value(key, locale);
  const email = `<a href="mailto:${LEGAL_INFO.email}">${LEGAL_INFO.email}</a>`;
  const L = {
    legal: {
      en: { title: "Legal notice", description: "Publisher, host and contact details of folde-wedding.com.", sections: [
        { heading: "Publisher", body: `<p>The website folde-wedding.com is published by <strong>${v("companyName")}</strong>, ${v("legalForm")}.</p><p>SIRET: ${v("siret")}${LEGAL_INFO.rcs ? ` · ${LEGAL_INFO.rcs}` : ""}<br>VAT: ${v("vat")}<br>Registered office: ${v("address")}<br>Email: ${email}</p><p>Publication director: ${v("publicationDirector")}.</p>` },
        { heading: "Hosting", body: `<p>${HOST}</p>` },
        { heading: "Intellectual property", body: "<p>The texts, illustrations, invitation designs and software of the site are protected. Any reproduction without prior written permission is prohibited. Couples keep the rights to the photos and texts they add to their invitation.</p>" },
        { heading: "Contact", body: `<p>For any question about the site: ${email}.</p>` },
      ] },
      fr: { title: "Mentions légales", description: "Éditeur, hébergeur et coordonnées du site folde-wedding.com.", sections: [
        { heading: "Éditeur du site", body: `<p>Le site folde-wedding.com est édité par <strong>${v("companyName")}</strong>, ${v("legalForm")}.</p><p>SIRET : ${v("siret")}${LEGAL_INFO.rcs ? ` · ${LEGAL_INFO.rcs}` : ""}<br>TVA : ${v("vat")}<br>Siège social : ${v("address")}<br>E-mail : ${email}</p><p>Directeur de la publication : ${v("publicationDirector")}.</p>` },
        { heading: "Hébergement", body: `<p>${HOST}</p>` },
        { heading: "Propriété intellectuelle", body: "<p>Les textes, illustrations, designs de faire-part et logiciels du site sont protégés. Toute reproduction sans autorisation écrite préalable est interdite. Les couples conservent leurs droits sur les photos et textes qu’ils ajoutent à leur faire-part.</p>" },
        { heading: "Contact", body: `<p>Pour toute question sur le site : ${email}.</p>` },
      ] },
      es: { title: "Aviso legal", description: "Titular, alojamiento y datos de contacto de folde-wedding.com.", sections: [
        { heading: "Titular del sitio", body: `<p>El sitio folde-wedding.com pertenece a <strong>${v("companyName")}</strong>, ${v("legalForm")}.</p><p>SIRET: ${v("siret")}${LEGAL_INFO.rcs ? ` · ${LEGAL_INFO.rcs}` : ""}<br>IVA: ${v("vat")}<br>Domicilio social: ${v("address")}<br>Correo: ${email}</p><p>Responsable de la publicación: ${v("publicationDirector")}.</p>` },
        { heading: "Alojamiento", body: `<p>${HOST}</p>` },
        { heading: "Propiedad intelectual", body: "<p>Los textos, ilustraciones, diseños de invitaciones y el software del sitio están protegidos. Queda prohibida su reproducción sin autorización previa por escrito. Las parejas conservan sus derechos sobre las fotos y textos que añaden a su invitación.</p>" },
        { heading: "Contacto", body: `<p>Para cualquier pregunta sobre el sitio: ${email}.</p>` },
      ] },
    },
    privacy: {
      en: { title: "Privacy policy", description: "What personal data FOLDÈ collects, why, who processes it and how to exercise your rights.", sections: [
        { heading: "Who is responsible", body: `<p>${v("companyName")}, ${v("address")}, is the data controller. Contact: ${email}.</p>` },
        { heading: "What we collect, and why", body: "<ul><li><strong>Your account</strong>: email, names, password (stored encrypted by our provider) or Google sign-in, to give you access to your dashboard.</li><li><strong>Your invitation</strong>: names, dates, places, texts, photos and music you add, to publish the invitation.</li><li><strong>Your guests’ replies</strong>: name, email, attendance, who comes with them, and allergies or dietary needs they choose to share, so you can organise the day. Dietary information is only shown to the couple.</li><li><strong>Payment</strong>: handled by Stripe; we receive the payment confirmation, never your card number.</li><li><strong>Audience measurement</strong>: Google Analytics, only if you accept cookies.</li></ul>" },
        { heading: "Legal bases", body: "<p>Performance of the contract (account, invitation, replies, payment), your consent (analytics cookies, which you can withdraw at any time from the “Cookies” link in the footer), and our legitimate interest in securing the service.</p>" },
        { heading: "Who processes your data", body: list(PROCESSORS.en) + "<p>Some providers are located outside the European Union; transfers rely on the European Commission’s standard contractual clauses or the EU–US Data Privacy Framework.</p>" },
        { heading: "How long we keep it", body: "<p>Account and invitation data are kept while your account is active, then deleted on request or after a period of inactivity. Payment records are kept for the period required by accounting law. Analytics data is kept for 14 months.</p>" },
        { heading: "Your rights", body: `<p>You can access, correct, delete or export your data, object to its use or limit it, by writing to ${email}. You can also lodge a complaint with your data protection authority (in France, the CNIL: cnil.fr).</p>` },
        { heading: "Cookies", body: "<p>The site uses strictly necessary storage (sign-in session, your preferences) and, only with your consent, Google Analytics cookies. No advertising cookies. You can change your choice at any time from the “Cookies” link in the footer.</p>" },
      ] },
      fr: { title: "Politique de confidentialité", description: "Les données personnelles collectées par FOLDÈ, pourquoi, qui les traite et comment exercer vos droits.", sections: [
        { heading: "Responsable du traitement", body: `<p>${v("companyName")}, ${v("address")}, est responsable du traitement. Contact : ${email}.</p>` },
        { heading: "Ce que nous collectons, et pourquoi", body: "<ul><li><strong>Votre compte</strong> : e-mail, prénoms, mot de passe (conservé chiffré par notre prestataire) ou connexion Google, pour vous donner accès à votre tableau de bord.</li><li><strong>Votre faire-part</strong> : prénoms, dates, lieux, textes, photos et musiques que vous ajoutez, pour publier le faire-part.</li><li><strong>Les réponses de vos invités</strong> : nom, e-mail, présence, accompagnants, et allergies ou régimes qu’ils choisissent d’indiquer, pour organiser la journée. Ces informations alimentaires ne sont visibles que par le couple.</li><li><strong>Le paiement</strong> : géré par Stripe ; nous recevons la confirmation du paiement, jamais votre numéro de carte.</li><li><strong>La mesure d’audience</strong> : Google Analytics, uniquement si vous acceptez les cookies.</li></ul>" },
        { heading: "Bases légales", body: "<p>L’exécution du contrat (compte, faire-part, réponses, paiement), votre consentement (cookies de mesure d’audience, que vous pouvez retirer à tout moment via le lien « Cookies » en bas de page) et notre intérêt légitime à sécuriser le service.</p>" },
        { heading: "Qui traite vos données", body: list(PROCESSORS.fr) + "<p>Certains prestataires sont situés hors de l’Union européenne ; les transferts reposent sur les clauses contractuelles types de la Commission européenne ou sur le Data Privacy Framework UE–États-Unis.</p>" },
        { heading: "Durée de conservation", body: "<p>Les données du compte et du faire-part sont conservées tant que votre compte est actif, puis supprimées sur demande ou après une période d’inactivité. Les justificatifs de paiement sont conservés pendant la durée imposée par la loi comptable. Les données de mesure d’audience sont conservées 14 mois.</p>" },
        { heading: "Vos droits", body: `<p>Vous pouvez accéder à vos données, les rectifier, les supprimer, les récupérer, vous opposer à leur utilisation ou la limiter, en écrivant à ${email}. Vous pouvez aussi introduire une réclamation auprès de la CNIL (cnil.fr).</p>` },
        { heading: "Cookies", body: "<p>Le site utilise un stockage strictement nécessaire (session de connexion, vos préférences) et, uniquement avec votre accord, les cookies de Google Analytics. Aucun cookie publicitaire. Vous pouvez modifier votre choix à tout moment via le lien « Cookies » en bas de page.</p>" },
      ] },
      es: { title: "Política de privacidad", description: "Qué datos personales recoge FOLDÈ, para qué, quién los trata y cómo ejercer vuestros derechos.", sections: [
        { heading: "Responsable del tratamiento", body: `<p>${v("companyName")}, ${v("address")}, es el responsable del tratamiento. Contacto: ${email}.</p>` },
        { heading: "Qué recogemos y para qué", body: "<ul><li><strong>Vuestra cuenta</strong>: correo, nombres, contraseña (guardada cifrada por nuestro proveedor) o inicio de sesión con Google, para daros acceso a vuestro panel.</li><li><strong>Vuestra invitación</strong>: nombres, fechas, lugares, textos, fotos y música que añadís, para publicarla.</li><li><strong>Las respuestas de vuestros invitados</strong>: nombre, correo, asistencia, acompañantes y las alergias o dietas que decidan indicar, para organizar el día. Esa información solo la ve la pareja.</li><li><strong>El pago</strong>: lo gestiona Stripe; recibimos la confirmación del pago, nunca el número de tarjeta.</li><li><strong>La medición de audiencia</strong>: Google Analytics, solo si aceptáis las cookies.</li></ul>" },
        { heading: "Bases legales", body: "<p>La ejecución del contrato (cuenta, invitación, respuestas, pago), vuestro consentimiento (cookies de medición, que podéis retirar en cualquier momento desde el enlace «Cookies» del pie de página) y nuestro interés legítimo en proteger el servicio.</p>" },
        { heading: "Quién trata vuestros datos", body: list(PROCESSORS.es) + "<p>Algunos proveedores están fuera de la Unión Europea; las transferencias se basan en las cláusulas contractuales tipo de la Comisión Europea o en el Marco de Privacidad de Datos UE–EE. UU.</p>" },
        { heading: "Plazo de conservación", body: "<p>Los datos de la cuenta y de la invitación se conservan mientras la cuenta está activa y se eliminan a petición o tras un periodo de inactividad. Los justificantes de pago se conservan el tiempo que exige la ley contable. Los datos de medición se conservan 14 meses.</p>" },
        { heading: "Vuestros derechos", body: `<p>Podéis acceder a vuestros datos, rectificarlos, suprimirlos, llevároslos, oponeros a su uso o limitarlo escribiendo a ${email}. También podéis reclamar ante vuestra autoridad de protección de datos (en España, la AEPD: aepd.es).</p>` },
        { heading: "Cookies", body: "<p>El sitio usa almacenamiento estrictamente necesario (sesión, preferencias) y, solo con vuestro consentimiento, las cookies de Google Analytics. Ninguna cookie publicitaria. Podéis cambiar vuestra elección en cualquier momento desde el enlace «Cookies» del pie de página.</p>" },
      ] },
    },
    terms: {
      en: { title: "Terms & conditions of sale", description: "FOLDÈ plans, prices, delivery, withdrawal and refunds.", sections: [
        { heading: "Seller", body: `<p>${v("companyName")}, ${v("legalForm")}, SIRET ${v("siret")}, ${v("address")}. Contact: ${email}.</p>` },
        { heading: "Service", body: "<p>FOLDÈ provides digital wedding invitations: a web page shared by link, with the couple’s details, schedule, maps, photos and an RSVP form, managed from a private dashboard. Unlimited guests.</p>" },
        { heading: "Plans and prices", body: "<ul><li><strong>Standard</strong>: $29.90, one-time payment. You customise a design yourself and publish it from your dashboard.</li><li><strong>Expert</strong>: $149, one-time payment. Our studio creates the invitation from your questionnaire, delivered within 5 to 7 business days after receiving your details, with revisions included.</li></ul><p>Prices are in US dollars, all taxes included where applicable. Previewing a design is free and requires no payment.</p>" },
        { heading: "Payment", body: "<p>Payment is made online by card through Stripe, in a single instalment, when ordering.</p>" },
        { heading: "Delivery", body: "<p>Standard: access to the editor and publication are immediate after payment. Expert: delivery within the timeframe above; you are notified by email.</p>" },
        { heading: "Right of withdrawal", body: "<p>Consumers in the EU normally have 14 days to withdraw from a distance contract. For digital content supplied immediately, this right is lost once you have expressly agreed to immediate access and acknowledged that you waive it (French Consumer Code, article L221-28). For the Expert plan, you can withdraw within 14 days as long as the studio has not started the work at your request.</p>" },
        { heading: "Refunds", body: `<p>${refund("en")}</p>` },
        { heading: "Mediation and applicable law", body: `<p>In case of dispute, contact us first at ${email}. You can then refer the matter free of charge to the consumer mediator: ${v("mediator")}, or use the European online dispute resolution platform. These terms are governed by French law.</p>` },
      ] },
      fr: { title: "Conditions générales de vente", description: "Formules FOLDÈ, prix, livraison, rétractation et remboursement.", sections: [
        { heading: "Vendeur", body: `<p>${v("companyName")}, ${v("legalForm")}, SIRET ${v("siret")}, ${v("address")}. Contact : ${email}.</p>` },
        { heading: "Service", body: "<p>FOLDÈ fournit des faire-part de mariage numériques : une page web partagée par lien, avec les informations du couple, le programme, les plans d’accès, les photos et un formulaire de réponse, gérée depuis un tableau de bord privé. Nombre d’invités illimité.</p>" },
        { heading: "Formules et prix", body: "<ul><li><strong>Standard</strong> : 29,90 $, paiement unique. Vous personnalisez vous-même un design et le publiez depuis votre tableau de bord.</li><li><strong>Expert</strong> : 149 $, paiement unique. Notre atelier réalise le faire-part à partir de votre questionnaire, livré sous 5 à 7 jours ouvrés après réception de vos informations, révisions comprises.</li></ul><p>Les prix sont indiqués en dollars américains, toutes taxes comprises le cas échéant. L’aperçu d’un design est gratuit et sans paiement.</p>" },
        { heading: "Paiement", body: "<p>Le paiement s’effectue en ligne par carte via Stripe, en une seule fois, à la commande.</p>" },
        { heading: "Livraison", body: "<p>Standard : l’accès à l’éditeur et la publication sont immédiats après le paiement. Expert : livraison dans le délai indiqué ci-dessus ; vous êtes prévenu par e-mail.</p>" },
        { heading: "Droit de rétractation", body: "<p>Le consommateur dispose en principe de 14 jours pour se rétracter d’un contrat conclu à distance. Pour un contenu numérique fourni immédiatement, ce droit ne peut plus être exercé une fois que vous avez expressément accepté l’accès immédiat et reconnu y renoncer (article L221-28 du Code de la consommation). Pour la formule Expert, vous pouvez vous rétracter sous 14 jours tant que l’atelier n’a pas commencé le travail à votre demande.</p>" },
        { heading: "Remboursement", body: `<p>${refund("fr")}</p>` },
        { heading: "Médiation et droit applicable", body: `<p>En cas de litige, contactez-nous d’abord à ${email}. Vous pouvez ensuite saisir gratuitement le médiateur de la consommation : ${v("mediator")}, ou utiliser la plateforme européenne de règlement en ligne des litiges. Les présentes conditions sont soumises au droit français.</p>` },
      ] },
      es: { title: "Condiciones generales de venta", description: "Planes de FOLDÈ, precios, entrega, desistimiento y reembolsos.", sections: [
        { heading: "Vendedor", body: `<p>${v("companyName")}, ${v("legalForm")}, SIRET ${v("siret")}, ${v("address")}. Contacto: ${email}.</p>` },
        { heading: "Servicio", body: "<p>FOLDÈ ofrece invitaciones de boda digitales: una página web que se comparte con un enlace, con los datos de la pareja, el programa, los mapas, las fotos y un formulario de confirmación, gestionada desde un panel privado. Invitados ilimitados.</p>" },
        { heading: "Planes y precios", body: "<ul><li><strong>Estándar</strong>: 29,90 $, pago único. Personalizáis vosotros un diseño y lo publicáis desde vuestro panel.</li><li><strong>Expert</strong>: 149 $, pago único. Nuestro estudio crea la invitación a partir de vuestro cuestionario y la entrega en 5 a 7 días laborables tras recibir vuestros datos, con revisiones incluidas.</li></ul><p>Los precios se indican en dólares estadounidenses, impuestos incluidos cuando proceda. La vista previa de un diseño es gratuita y sin pago.</p>" },
        { heading: "Pago", body: "<p>El pago se realiza online con tarjeta a través de Stripe, en un único pago, al hacer el pedido.</p>" },
        { heading: "Entrega", body: "<p>Estándar: el acceso al editor y la publicación son inmediatos tras el pago. Expert: entrega en el plazo indicado; os avisamos por correo.</p>" },
        { heading: "Derecho de desistimiento", body: "<p>Los consumidores de la UE disponen en principio de 14 días para desistir de un contrato a distancia. En el caso de contenido digital suministrado de inmediato, este derecho se pierde una vez que habéis aceptado expresamente el acceso inmediato y reconocido que renunciáis a él. Para el plan Expert, podéis desistir en 14 días mientras el estudio no haya empezado el trabajo a petición vuestra.</p>" },
        { heading: "Reembolsos", body: `<p>${refund("es")}</p>` },
        { heading: "Mediación y ley aplicable", body: `<p>En caso de desacuerdo, escribidnos primero a ${email}. Después podéis acudir gratuitamente al mediador de consumo: ${v("mediator")}, o a la plataforma europea de resolución de litigios en línea. Estas condiciones se rigen por la ley francesa.</p>` },
      ] },
    },
  };
  return L[kind][locale] || L[kind].en;
}
