// Search landing pages that sit beside the purchase funnel and link into it.
// Every product claim was checked against the code on 2026-12-31 (RSVP fields,
// dashboard totals, share tab, prices from the terms of sale). Prices mirror
// PackagesPaywall.js: change both together.
import { blogPath, designPath, pagePath } from "@/lib/routes.mjs";

const a = (href, text) => `<a href="${href}">${text}</a>`;
const page = (locale, key, text) => a(pagePath(locale, key), text);
const post = (locale, slug, text) => a(blogPath(locale, slug), text);

export const TOPIC_KEYS = ["animated", "rsvp", "whatsapp", "cost"];
export const TOPIC_UPDATED = "2026-12-31";

// The opening each design really plays, with its still image (no text on it).
const OPENINGS = [
  { id: "rosas", name: "Rosas", poster: "bordeaux", en: "Ivory envelope, burgundy wax seal", fr: "Enveloppe ivoire, sceau de cire bordeaux", es: "Sobre marfil, sello de lacre burdeos" },
  { id: "atelierindigo", name: "Atelier Indigo", poster: "ivory", en: "Ivory envelope, ivory seal", fr: "Enveloppe ivoire, sceau ivoire", es: "Sobre marfil, sello marfil" },
  { id: "orange", name: "Orange", poster: "terracotta", en: "Ivory envelope, terracotta seal", fr: "Enveloppe ivoire, sceau terracotta", es: "Sobre marfil, sello terracota" },
  { id: "excellence", name: "Excellence", poster: "sage", en: "Sage green envelope, white seal", fr: "Enveloppe vert sauge, sceau blanc", es: "Sobre verde salvia, sello blanco" },
  { id: "champagne", name: "Luxe Gold", poster: "golden-palace", en: "Carved golden doors", fr: "Portes dorées sculptées", es: "Puertas doradas talladas" },
  { id: "royalbordeaux", name: "Crimson Royal", poster: "horizon-bordeaux", en: "Burgundy palace doors", fr: "Portes de palais bordeaux", es: "Puertas de palacio burdeos" },
  { id: "ivory", name: "Pearl", poster: "ivory-veil", en: "Ivory curtains with soft light", fr: "Rideaux ivoire et lumière douce", es: "Cortinas marfil con luz suave" },
  { id: "royalblue", name: "Sapphire", poster: "celestial-veil", en: "Pale blue drapes under roses", fr: "Voilages bleu pâle sous les roses", es: "Telas azul pálido bajo las rosas" },
];
export const openings = (locale) => OPENINGS.map((o) => ({ name: o.name, text: o[locale], href: designPath(locale, o.id), src: `/images/envelope-posters/clean/${o.poster}.webp` }));

const IMG = "/images/blog/folde-2026-11";
const SHOT = {
  main: `${IMG}/rosas-design-opening-mobile.webp`,
  animated: `${IMG}/digital-invitation-opening-screen-mobile.webp`,
  rsvp: `${IMG}/rsvp-form-rosas-design-mobile.webp`,
  whatsapp: `${IMG}/venue-and-directions-mobile.webp`,
  cost: `${IMG}/folde-creation-flow-names-mobile.webp`,
};
export const topicImage = (key) => SHOT[key] || SHOT.main;

export const topicUi = {
  en: { home: "Home", crumbs: "Breadcrumb", updated: "Updated December 31, 2026", primary: "Create your invitation", secondary: "Browse the designs", reassurance: "Free preview · One-time payment · Unlimited guests", short: "IN SHORT", faq: "Frequently asked questions", more: "Keep reading", finalTitle: "See it with your own names first", finalText: "Pick a design, type your names and watch the invitation take shape on a phone. The preview is free and needs no account.", tap: "Open this design" },
  fr: { home: "Accueil", crumbs: "Fil d’Ariane", updated: "Mis à jour le 31 décembre 2026", primary: "Créer mon faire-part", secondary: "Voir les modèles", reassurance: "Aperçu gratuit · Paiement unique · Invités illimités", short: "EN BREF", faq: "Questions fréquentes", more: "Pour aller plus loin", finalTitle: "Regardez d’abord avec vos prénoms", finalText: "Choisissez un modèle, tapez vos prénoms et voyez le faire-part prendre forme sur un téléphone. L’aperçu est gratuit et sans compte.", tap: "Ouvrir ce modèle" },
  es: { home: "Inicio", crumbs: "Migas de pan", updated: "Actualizado el 31 de diciembre de 2026", primary: "Crear nuestra invitación", secondary: "Ver las plantillas", reassurance: "Vista previa gratis · Pago único · Invitados ilimitados", short: "EN POCAS PALABRAS", faq: "Preguntas frecuentes", more: "Seguid leyendo", finalTitle: "Miradla primero con vuestros nombres", finalText: "Elegid una plantilla, escribid vuestros nombres y ved cómo queda la invitación en un móvil. La vista previa es gratis y sin registro.", tap: "Abrir esta plantilla" },
};

export const topicLabels = {
  landing: { en: "Digital wedding invitations", fr: "Faire-part de mariage numérique", es: "Invitaciones de boda digitales" },
  animated: { en: "Animated invitations", fr: "Faire-part animé", es: "Invitaciones animadas" },
  rsvp: { en: "Online wedding RSVP", fr: "RSVP de mariage en ligne", es: "Confirmación de asistencia online" },
  whatsapp: { en: "WhatsApp invitations", fr: "Faire-part par WhatsApp", es: "Invitaciones por WhatsApp" },
  cost: { en: "What an invitation costs", fr: "Prix d’un faire-part numérique", es: "Precio de una invitación digital" },
};

export const topicContent = {
  en: {
    landing: {
      metaTitle: "Digital Wedding Invitations, One-Time $29.90 | FOLDÈ",
      description: "Digital wedding invitations guests open like a real envelope: schedule, map, photos and RSVP on one link. Free preview, one-time payment, unlimited guests.",
      eyebrow: "DIGITAL WEDDING INVITATIONS",
      h1: "Digital wedding invitations that open like a sealed envelope",
      lede: "Your guests get one link. They open the invitation, see your names, then find the schedule, the map and the RSVP form in the same place. You follow the replies from a private dashboard.",
      imageAlt: "Opening screen of a FOLDÈ digital wedding invitation on a phone",
      short: "A FOLDÈ digital wedding invitation is a private web page made for phones. It opens with an animation, holds every detail of the day and collects RSVPs. It costs $29.90 once, for any number of guests, and nobody has to install an app.",
      sections: [
        { h: "What is on the page", body: `<ul><li><strong>An opening:</strong> a wax-sealed envelope, carved doors or curtains, depending on the design. See the ${page("en", "animated", "animated wedding invitations")}.</li><li><strong>The practical part:</strong> date, countdown, timeline, venue with a map and directions, dress code, hotels and menu.</li><li><strong>The reply:</strong> an ${page("en", "rsvp", "online RSVP form")} that asks who is coming and about allergies.</li><li><strong>The photos:</strong> a private gallery that guests fill from their phones through a link or a QR code.</li></ul>` },
        { h: "How you make one", ordered: true, list: ["Pick a design and type your names. The preview is free and needs no account.", "Pay once, then add your text, photos, venues, music and schedule from the dashboard.", "Publish and share the link by text, email or WhatsApp, or print the QR code on a paper card."] },
        { h: "Do it yourself, or hand it over", body: `<p>With <strong>Standard ($29.90)</strong> you customise the design and publish it whenever you are ready. With <strong>Expert ($149)</strong> our studio builds it from your questionnaire within 5 to 7 business days, revisions included. Both cover unlimited guests. The full comparison is in ${page("en", "cost", "what a digital wedding invitation costs")}.</p>` },
        { h: "When paper is still the better choice", body: `<p>If most of your guests do not use a smartphone, or a printed keepsake matters more to you than collecting replies, print your invitations. Many couples do both: a few cards for grandparents, with the QR code on the back, and the link for everyone else. Our guide compares ${post("en", "digital-wedding-invitations", "digital and paper invitations")} in detail.</p>` },
        { h: "Invitations in more than one language", body: "<p>The invitation interface can be set to English, French, Spanish, Italian, German, Portuguese, Arabic or Russian. That includes the RSVP form and the line written on the envelope. Your own text stays exactly as you typed it.</p>" },
      ],
      faqs: [
        ["Do guests need an app or an account?", "No. The invitation opens in the browser of any phone or computer, and guests can reply without signing up."],
        ["Can we change something after sending it?", "Yes. You edit the invitation from your dashboard and the link stays the same, so guests always see the latest version."],
        ["Is there a limit on guests?", "No. Both plans include unlimited guests for the same one-time price."],
        ["Can we try it before paying?", "Yes. You can preview a design with your names for free, without an account. Payment unlocks full editing and publishing."],
      ],
    },
    animated: {
      metaTitle: "Animated Wedding Invitations With Envelope Opening | FOLDÈ",
      description: "Animated wedding invitations that open on a wax seal, palace doors or curtains, with your initials and your guests’ language. Compare 8 openings and try one free.",
      eyebrow: "ANIMATED WEDDING INVITATIONS",
      h1: "Animated wedding invitations: choose how yours opens",
      lede: "A guest taps the seal and the envelope opens on your names. Here are eight openings from our collection, what happens after the tap, and how to pick one that suits your day.",
      imageAlt: "Names of the couple revealed after an animated wedding invitation opens",
      short: "An animated wedding invitation starts with a short scene the guest triggers by tapping: an envelope, doors or curtains. It then becomes a normal page with your details and RSVP. It is a link, not a video file, so guests can scroll back to the address at any time.",
      sections: [
        { h: "Eight openings, eight moods", body: "<p>Each picture shows the first thing guests see. Tap one to play it full screen.</p>", gallery: true },
        { h: "Envelope, doors or curtains?", body: "<ul><li><strong>A sealed envelope</strong> keeps the ritual of paper. It suits a classic or intimate wedding, and works with any color palette.</li><li><strong>Doors</strong> announce a place. They make sense for a château, a palace or a grand hall.</li><li><strong>Curtains</strong> are softer and brighter. They go well with a garden, a beach or a pale color scheme.</li></ul><p>You are not tied to the opening shown with a design: you can pick another one from your dashboard.</p>" },
        { h: "The details that make it yours", body: "<p>On designs with a monogram, the initials on the envelope are taken from the names you enter. The line that invites guests to tap follows the language of the invitation. You can also add music, a countdown or a scratch card that hides the date.</p>" },
        { h: "Animated invitation or video invitation?", table: { head: ["", "Animated page", "Video file"], rows: [["How it is sent", "A link", "A file to download"], ["Finding the address again", "Scroll to the map", "Replay the video"], ["RSVP", "Built in", "By message or on another page"], ["Fixing a mistake", "Edit it, same link", "Export and send again"]] } },
        { h: "Tips before you choose", body: `<p>Test the opening on your own phone, then on the phone of the least patient person you know. If they reach the date without asking for help, you have the right one. Keep the text on the first screen short: names and date are enough. For wording, borrow from these ${post("en", "wedding-invitation-wording-examples", "wedding invitation examples")}.</p>` },
      ],
      faqs: [
        ["Do guests have to tap to open the invitation?", "Yes, on designs that start with an envelope, doors or curtains. A short line on the screen tells them what to do."],
        ["Does the animation work on iPhone and Android?", "Yes. It plays in the phone’s browser, with nothing to install. It opens on a computer as well."],
        ["Can we change the opening later?", "Yes. You can choose another opening from your dashboard, and the link you shared stays the same."],
        ["How much does an animated wedding invitation cost?", "At FOLDÈ the opening is included in both plans: Standard at $29.90 and Expert at $149, each paid once."],
      ],
    },
    rsvp: {
      metaTitle: "Online Wedding RSVP: Form, Questions and Tracking | FOLDÈ",
      description: "An online wedding RSVP inside your invitation: guests reply in one form, you see who is coming, plus-ones and allergies in one dashboard. Unlimited guests.",
      eyebrow: "ONLINE WEDDING RSVP",
      h1: "An online wedding RSVP your guests will actually fill in",
      lede: "The form sits inside the invitation, a scroll below the address and the schedule. Guests answer on their phone and the reply appears in your dashboard.",
      imageAlt: "RSVP form of a FOLDÈ wedding invitation with attendance, guests and allergies",
      short: "An online wedding RSVP replaces the reply card with a short form. FOLDÈ asks for the guest’s name, email, attendance, who comes with them and any allergies. Replies are totaled in your dashboard, for unlimited guests.",
      sections: [
        { h: "What the form asks", body: "<ul><li><strong>First and last name</strong>, so you can match the reply to your list.</li><li><strong>Email address</strong>, in case you need to write back.</li><li><strong>Attendance:</strong> yes, or regretfully no.</li><li><strong>Who is with them:</strong> alone, with a guest, or with family, with their names.</li><li><strong>Allergies and dietary needs</strong>, in their own words.</li></ul><p>That is deliberately short. Every extra question is one more reason to put the phone down and reply later.</p>" },
        { h: "What you see on your side", body: "<p>The dashboard shows three totals: guests attending, guests who declined and replies received. Below, a list you can search and filter gives each person’s answer, companions and dietary notes. You then place confirmed guests at tables in the seating planner, which counts the people they bring.</p>" },
        { h: "Paper card, text message or online form", table: { head: ["", "Reply card", "Text messages", "Online form"], rows: [["Effort for the guest", "Fill in, stamp, mail", "Write a message", "Fill in one form"], ["Allergies and plus-ones", "Only if printed on the card", "Often forgotten", "Asked every time"], ["Your work", "Copy each card by hand", "Search through chats", "Replies are already listed"], ["Lost replies", "Possible", "Buried in a thread", "Kept in one place"]] } },
        { h: "How to get replies on time", ordered: true, list: ["Ask your caterer when they need the final count, and set your reply date a week earlier.", "Write that date in the invitation itself, near the form.", "Send the link again to late guests one week before the date. They land on the same page.", "Call the last few. A two-minute call beats a third message."] },
        { h: "Guests who do not like forms", body: `<p>There will be a few. A relative can fill in the form for them, or you can add the guest yourself in your dashboard. If you also print cards, put the QR code next to the reply date. Our article on ${post("en", "wedding-rsvp-cards", "wedding RSVP cards")} has wording for both versions.</p>` },
      ],
      faqs: [
        ["Do guests need an account to RSVP?", "No. They open the invitation link, fill in the form and send it."],
        ["Can one person reply for a family?", "Yes. The form has a “with family” option and a field for the names of the people coming."],
        ["When should the RSVP deadline be?", "Usually two to four weeks before the wedding. Start from the date your caterer needs the final number."],
        ["Does the RSVP cost extra?", "No. It is included in both FOLDÈ plans, with unlimited guests and no subscription."],
      ],
    },
    whatsapp: {
      metaTitle: "WhatsApp Wedding Invitations: How to Send Yours | FOLDÈ",
      description: "How to send a wedding invitation on WhatsApp: one link with map and RSVP, messages to copy, group or individual chats, and the mistakes to avoid.",
      eyebrow: "WHATSAPP WEDDING INVITATIONS",
      h1: "Send your wedding invitation on WhatsApp, without it getting lost",
      lede: "A picture in a chat disappears under the next fifty messages. A link takes guests back to the address, the schedule and the RSVP whenever they need them.",
      imageAlt: "Venue and directions section of a wedding invitation opened from a chat",
      short: "To send a wedding invitation on WhatsApp, share a link rather than an image. Write to each guest or household, put your names and the reply date in the message, then paste the link. Guests open it without an app or an account.",
      sections: [
        { h: "Four steps from your dashboard", ordered: true, list: ["Publish your invitation. You get a private link.", "Open the sharing tab and tap WhatsApp, or copy the link.", "The suggested message follows the language of your invitation. Add your names to it.", "Send it to yourself first, open it on your phone, then start with your families."] },
        { h: "Messages you can copy", body: "<p><strong>Warm</strong></p><blockquote>We’re getting married! Everything is in here, including a map and the schedule. Please tell us if you can make it by [date]: [link]\nEmma and Lucas</blockquote><p><strong>Formal</strong></p><blockquote>Dear Mr. and Mrs. Martin, we would be honored to have you at our wedding on [date]. You will find the invitation and the reply form here: [link]</blockquote><p><strong>Reminder</strong></p><blockquote>Hi Paul! We’re giving our final numbers to the caterer on Friday. Could you reply here when you have a minute? [link]</blockquote><p>The preview card WhatsApp shows under a link is a general one, so put your names in the message itself.</p>" },
        { h: "Group chat or one by one?", table: { head: ["", "One by one", "Group chat"], rows: [["Feels like", "A personal invitation", "An announcement"], ["Who sees the replies", "Only you", "The whole group"], ["Best for", "The first message", "Practical updates later on"], ["Main risk", "It takes an evening", "Guests answer in the chat, not in the form"]] } },
        { h: "Image, PDF or link", body: `<p>An image is pretty and quick, but nobody can tap the address on it. A PDF is readable, but has to be sent again when the ceremony moves by an hour. A link stays current: you change the time in your dashboard and everyone sees it. It also collects the ${page("en", "rsvp", "RSVPs")} for you.</p>` },
        { h: "Is it polite?", body: `<p>For most families, yes, provided the message is personal. What reads as careless is a link dropped into a large group with no words around it. Call the older relatives first, then send the link so they have the details. For a printed version, put the QR code on a small card.</p>` },
      ],
      faqs: [
        ["Do guests need WhatsApp to open the invitation?", "No. It is a web link. You can send the same one by text message or email."],
        ["Can guests RSVP from WhatsApp?", "They tap the link, the invitation opens in their browser, and the form is on the page. Replies go to your dashboard, not to the chat."],
        ["Can we send it to an unlimited number of people?", "The invitation has no guest limit. WhatsApp has its own rules for groups and bulk messages, so spread your messages out."],
        ["What if we make a mistake after sending?", "Correct it from your dashboard. The link already in the chats shows the new version."],
      ],
    },
    cost: {
      metaTitle: "How Much Does a Digital Wedding Invitation Cost? | FOLDÈ",
      description: "What a digital wedding invitation costs: free tools, pay-per-guest platforms, one-time plans and custom work, with the price per guest for 50, 100 and 150 guests.",
      eyebrow: "DIGITAL INVITATION PRICES",
      h1: "How much does a digital wedding invitation cost?",
      lede: "From nothing to several hundred dollars. The difference is rarely the look. It is what you have to do yourself, and whether the price grows with your guest list.",
      imageAlt: "First step of the FOLDÈ invitation preview, before any payment",
      short: "A FOLDÈ digital wedding invitation costs $29.90 once if you customise it yourself, or $149 if our studio makes it. Both include unlimited guests and online RSVP. For 100 guests, that is about $0.30 or $1.49 per guest.",
      sections: [
        { h: "The four ways to pay", body: "<ul><li><strong>Free design tools.</strong> You get an image or a PDF. Replies, updates and the map are up to you.</li><li><strong>Per guest or per send.</strong> Cheap for a small dinner, less so for a big list. Check what a reminder or a resend costs.</li><li><strong>One-time plan.</strong> The same price for 30 or 300 guests. This is how FOLDÈ works.</li><li><strong>Custom work.</strong> A designer builds it for you. Ask how many revisions are included.</li></ul>" },
        { h: "What FOLDÈ costs", table: { head: ["", "Standard", "Expert"], rows: [["Price, paid once", "$29.90", "$149"], ["Who builds it", "You, in the dashboard", "Our studio, from your questionnaire"], ["Ready", "When you publish", "5 to 7 business days, revisions included"], ["Guests", "Unlimited", "Unlimited"], ["Online RSVP and dashboard", "Included", "Included"], ["All designs", "Included", "Included"]] } },
        { h: "The price per guest", body: "<p>A flat price gets lighter as the list grows. Here is the arithmetic, without rounding tricks.</p>", table: { head: ["Guests", "Standard", "Expert"], rows: [["50", "$0.60 each", "$2.98 each"], ["100", "$0.30 each", "$1.49 each"], ["150", "$0.20 each", "$0.99 each"]] } },
        { h: "Questions to ask before you pay anyone", list: ["Does the price change with the number of guests?", "Is it one payment or a subscription?", "Are RSVPs included, or sold as an extra?", "Can I edit the invitation after I have sent it?", "Can I see it with my own names before paying?"] },
        { h: "Compared with paper", body: `<p>Paper is priced per household: printing, envelopes, a stamp to send it and often another for the reply. We worked through real figures in ${post("en", "digital-wedding-invitations", "digital wedding invitations: cost vs paper")}. If you love paper, print a small run for close family and send the link to everyone else.</p>` },
      ],
      faqs: [
        ["Can I get a digital wedding invitation for free?", "Yes, with a free design tool, as an image or PDF. At FOLDÈ the preview with your names is free; publishing the invitation with RSVP is paid once."],
        ["Is there a subscription?", "No. Standard and Expert are single payments, made by card."],
        ["Are the prices in US dollars?", "Yes. If your card is in another currency, your bank converts the amount."],
        ["Do we pay more for a large wedding?", "No. The number of guests does not change the price."],
      ],
    },
  },
  fr: {
    animated: {
      metaTitle: "Faire-part de mariage animé : enveloppe et ouverture | FOLDÈ",
      description: "Un faire-part de mariage animé qui s’ouvre sur un sceau de cire, des portes ou des rideaux, avec vos initiales. Comparez 8 ouvertures et essayez gratuitement.",
      eyebrow: "FAIRE-PART DE MARIAGE ANIMÉ",
      h1: "Faire-part de mariage animé : choisissez son ouverture",
      lede: "Votre invité touche le sceau, l’enveloppe s’ouvre sur vos prénoms. Voici huit ouvertures de notre collection, ce qui se passe ensuite, et comment trouver celle qui vous va.",
      imageAlt: "Prénoms des mariés révélés après l’ouverture d’un faire-part animé",
      short: "Un faire-part de mariage animé commence par une petite scène que l’invité déclenche du doigt : une enveloppe, des portes ou des rideaux. Il devient ensuite une page avec vos informations et le RSVP. C’est un lien, pas une vidéo à télécharger.",
      sections: [
        { h: "Huit ouvertures, huit ambiances", body: "<p>Chaque image montre la première chose que voient vos invités. Touchez-en une pour la découvrir en plein écran.</p>", gallery: true },
        { h: "Enveloppe, portes ou rideaux ?", body: "<ul><li><strong>L’enveloppe scellée</strong> garde le rituel du papier. Elle convient à un mariage classique ou intime, quelle que soit votre palette.</li><li><strong>Les portes</strong> annoncent un lieu. Elles ont du sens pour un château, un palais ou une grande salle.</li><li><strong>Les rideaux</strong> sont plus doux et lumineux. Ils vont bien avec un jardin, une plage ou des tons clairs.</li></ul><p>L’ouverture présentée avec un modèle n’est pas imposée : vous pouvez en choisir une autre depuis votre tableau de bord.</p>" },
        { h: "Les détails qui le rendent vôtre", body: "<p>Sur les modèles à monogramme, les initiales de l’enveloppe viennent des prénoms que vous saisissez. La phrase qui invite à toucher l’écran suit la langue du faire-part. Vous pouvez aussi ajouter une musique, un compte à rebours ou une carte à gratter qui cache la date.</p>" },
        { h: "Faire-part animé ou faire-part vidéo ?", table: { head: ["", "Page animée", "Fichier vidéo"], rows: [["Envoi", "Un lien", "Un fichier à télécharger"], ["Retrouver l’adresse", "On descend jusqu’au plan", "On relance la vidéo"], ["RSVP", "Intégré", "Par message ou sur une autre page"], ["Corriger une erreur", "On modifie, le lien reste le même", "On exporte et on renvoie"]] } },
        { h: "Avant de choisir", body: `<p>Testez l’ouverture sur votre téléphone, puis sur celui de la personne la moins patiente de votre entourage. Si elle arrive à la date sans demander d’aide, c’est la bonne. Gardez peu de texte sur le premier écran : les prénoms et la date suffisent. Pour la suite, piochez dans nos ${post("fr", "textes-faire-part-mariage", "textes de faire-part de mariage")}.</p>` },
      ],
      faqs: [
        ["Faut-il toucher l’écran pour ouvrir le faire-part ?", "Oui, sur les modèles qui commencent par une enveloppe, des portes ou des rideaux. Une courte phrase l’indique à vos invités."],
        ["L’animation fonctionne-t-elle sur iPhone et Android ?", "Oui. Elle se lance dans le navigateur du téléphone, sans rien installer. Le faire-part s’ouvre aussi sur ordinateur."],
        ["Peut-on changer d’ouverture plus tard ?", "Oui. Vous en choisissez une autre dans votre tableau de bord, et le lien déjà partagé reste le même."],
        ["Combien coûte un faire-part de mariage animé ?", "Chez FOLDÈ, l’ouverture animée est comprise dans les deux formules : Standard à 29,90 $ et Expert à 149 $, en paiement unique."],
      ],
    },
    rsvp: {
      metaTitle: "RSVP mariage en ligne : formulaire et suivi | FOLDÈ",
      description: "Un RSVP de mariage en ligne intégré au faire-part : vos invités répondent en un formulaire, vous suivez présences, accompagnants et allergies au même endroit.",
      eyebrow: "RSVP DE MARIAGE EN LIGNE",
      h1: "Un RSVP de mariage en ligne auquel vos invités répondent vraiment",
      lede: "Le formulaire se trouve dans le faire-part, juste après l’adresse et le programme. Vos invités répondent sur leur téléphone et la réponse arrive dans votre tableau de bord.",
      imageAlt: "Formulaire RSVP d’un faire-part FOLDÈ : présence, accompagnants et allergies",
      short: "Un RSVP de mariage en ligne remplace le carton-réponse par un court formulaire. Celui de FOLDÈ demande le nom, l’e-mail, la présence, les accompagnants et les allergies. Les réponses sont comptées dans votre tableau de bord, sans limite d’invités.",
      sections: [
        { h: "Ce que demande le formulaire", body: "<ul><li><strong>Prénom et nom</strong>, pour retrouver l’invité sur votre liste.</li><li><strong>Adresse e-mail</strong>, si vous devez lui réécrire.</li><li><strong>Présence :</strong> oui, ou non avec regret.</li><li><strong>Accompagnants :</strong> seul, avec une personne ou en famille, avec leurs noms.</li><li><strong>Allergies et régimes</strong>, avec ses propres mots.</li></ul><p>C’est court, et c’est voulu. Chaque question en plus donne une raison de reposer le téléphone et de répondre plus tard.</p>" },
        { h: "Ce que vous voyez de votre côté", body: "<p>Le tableau de bord affiche trois totaux : invités présents, invités absents et réponses reçues. En dessous, une liste avec recherche et filtre donne la réponse de chacun, ses accompagnants et ses allergies. Vous placez ensuite les présents dans le plan de table, qui compte aussi les personnes qu’ils amènent.</p>" },
        { h: "Carton-réponse, messages ou formulaire", table: { head: ["", "Carton-réponse", "SMS et messages", "Formulaire en ligne"], rows: [["Effort pour l’invité", "Remplir, timbrer, poster", "Écrire un message", "Remplir un formulaire"], ["Allergies et accompagnants", "Si c’est prévu sur le carton", "Souvent oubliés", "Demandés à chaque fois"], ["Votre travail", "Recopier chaque carton", "Fouiller les conversations", "La liste est déjà faite"], ["Réponses perdues", "Possible", "Noyées dans un fil", "Tout est au même endroit"]] } },
        { h: "Obtenir les réponses à temps", ordered: true, list: ["Demandez au traiteur quand il lui faut le nombre définitif, et fixez votre date limite une semaine avant.", "Écrivez cette date dans le faire-part, près du formulaire.", "Une semaine avant, renvoyez le lien aux retardataires. Ils retombent sur la même page.", "Appelez les derniers. Deux minutes au téléphone valent mieux qu’un troisième message."] },
        { h: "Et les invités qui n’aiment pas les formulaires ?", body: `<p>Il y en aura. Un proche peut répondre pour eux, ou vous les ajoutez vous-même dans le tableau de bord. Si vous imprimez aussi des cartons, placez le QR code à côté de la date limite. Notre article sur le ${post("fr", "carton-reponse-mariage", "carton-réponse de mariage")} propose des formulations.</p>` },
      ],
      faqs: [
        ["Les invités doivent-ils créer un compte pour répondre ?", "Non. Ils ouvrent le lien du faire-part, remplissent le formulaire et l’envoient."],
        ["Une personne peut-elle répondre pour toute la famille ?", "Oui. Le formulaire propose l’option « en famille » et un champ pour les noms des personnes présentes."],
        ["Quelle date limite choisir pour le RSVP ?", "Le plus souvent, trois à quatre semaines avant le mariage. Partez de la date à laquelle votre traiteur veut le nombre définitif."],
        ["Le RSVP est-il en supplément ?", "Non. Il est compris dans les deux formules FOLDÈ, avec des invités illimités et sans abonnement."],
      ],
    },
    whatsapp: {
      metaTitle: "Faire-part de mariage WhatsApp : comment l’envoyer | FOLDÈ",
      description: "Envoyer un faire-part de mariage par WhatsApp : un lien avec plan et RSVP, des messages à copier, groupe ou envoi individuel, et les erreurs à éviter.",
      eyebrow: "FAIRE-PART PAR WHATSAPP",
      h1: "Envoyer son faire-part de mariage par WhatsApp, sans qu’il se perde",
      lede: "Une image disparaît sous les cinquante messages suivants. Avec un lien, vos invités retrouvent l’adresse, le programme et le RSVP au moment où ils en ont besoin.",
      imageAlt: "Lieu et itinéraire dans un faire-part ouvert depuis une conversation",
      short: "Pour envoyer un faire-part de mariage par WhatsApp, partagez un lien plutôt qu’une image. Écrivez à chaque invité ou foyer, indiquez vos prénoms et la date limite de réponse, puis collez le lien. Il s’ouvre sans application ni compte.",
      sections: [
        { h: "Quatre étapes depuis votre tableau de bord", ordered: true, list: ["Publiez votre faire-part. Vous obtenez un lien privé.", "Ouvrez l’onglet de partage et touchez WhatsApp, ou copiez le lien.", "Un message est proposé dans la langue du faire-part : ajoutez-y vos prénoms.", "Envoyez-le-vous d’abord, ouvrez-le sur votre téléphone, puis commencez par vos familles."] },
        { h: "Des messages à copier", body: "<p><strong>Chaleureux</strong></p><blockquote>On se marie ! Tout est ici, avec le plan et le programme. Dites-nous si vous serez là avant le [date] : [lien]\nEmma et Lucas</blockquote><p><strong>Plus formel</strong></p><blockquote>Chère Madame, cher Monsieur, nous serions très heureux de vous compter parmi nous le [date]. Vous trouverez le faire-part et le formulaire de réponse ici : [lien]</blockquote><p><strong>Relance</strong></p><blockquote>Coucou Paul ! On donne le nombre définitif au traiteur vendredi. Tu peux nous répondre ici quand tu as une minute ? [lien]</blockquote><p>L’aperçu que WhatsApp affiche sous le lien suit la langue du faire-part, mais reste général : mettez bien vos prénoms dans le message.</p>" },
        { h: "Dans un groupe ou un par un ?", table: { head: ["", "Un par un", "Dans un groupe"], rows: [["L’effet produit", "Une invitation personnelle", "Une annonce"], ["Qui voit les réponses", "Vous seuls", "Tout le groupe"], ["Idéal pour", "Le premier message", "Les infos pratiques ensuite"], ["Le risque", "Il faut y passer une soirée", "On répond dans le groupe, pas dans le formulaire"]] } },
        { h: "Image, PDF ou lien", body: `<p>Une image est jolie et rapide, mais on ne peut pas toucher l’adresse. Un PDF se lit bien, mais il faut le renvoyer si la cérémonie est décalée d’une heure. Un lien reste à jour : vous changez l’heure dans le tableau de bord et tout le monde la voit. Il recueille aussi les ${page("fr", "rsvp", "réponses de vos invités")}.</p>` },
        { h: "Est-ce poli ?", body: "<p>Dans la plupart des familles, oui, si le message est personnel. Ce qui paraît négligé, c’est un lien posé sans un mot dans un grand groupe. Appelez d’abord les grands-parents, puis envoyez le lien pour les détails. Si vous voulez aussi un support papier, imprimez le QR code sur une petite carte.</p>" },
      ],
      faqs: [
        ["Faut-il WhatsApp pour ouvrir le faire-part ?", "Non. C’est un lien web : vous pouvez envoyer le même par SMS ou par e-mail."],
        ["Les invités peuvent-ils répondre depuis WhatsApp ?", "Ils touchent le lien, le faire-part s’ouvre dans leur navigateur et le formulaire est sur la page. La réponse arrive dans votre tableau de bord, pas dans la conversation."],
        ["Peut-on l’envoyer à un nombre illimité de personnes ?", "Le faire-part n’a pas de limite d’invités. WhatsApp a ses propres règles pour les groupes et les envois en masse : espacez vos messages."],
        ["Et si on repère une erreur après l’envoi ?", "Corrigez-la dans le tableau de bord. Le lien déjà envoyé affiche la nouvelle version."],
      ],
    },
    cost: {
      metaTitle: "Prix d’un faire-part de mariage numérique : le vrai calcul | FOLDÈ",
      description: "Combien coûte un faire-part de mariage numérique : outils gratuits, prix par invité, paiement unique ou sur mesure, avec le calcul pour 50, 100 et 150 invités.",
      eyebrow: "PRIX DU FAIRE-PART NUMÉRIQUE",
      h1: "Quel est le prix d’un faire-part de mariage numérique ?",
      lede: "De zéro à plusieurs centaines d’euros. L’écart vient rarement de l’apparence. Il vient de ce que vous devez faire vous-mêmes, et du prix qui grimpe ou non avec la liste d’invités.",
      imageAlt: "Première étape de l’aperçu d’un faire-part FOLDÈ, avant tout paiement",
      short: "Un faire-part de mariage numérique FOLDÈ coûte 29,90 $ une seule fois si vous le personnalisez, ou 149 $ si notre studio le réalise. Les deux formules comprennent le RSVP et des invités illimités. Pour 100 invités, cela fait environ 0,30 $ ou 1,49 $ par personne.",
      sections: [
        { h: "Les quatre façons de payer", body: "<ul><li><strong>Outil de création gratuit.</strong> Vous obtenez une image ou un PDF. Les réponses, le plan et les corrections restent à votre charge.</li><li><strong>Prix par invité ou par envoi.</strong> Intéressant pour un petit dîner, moins pour une longue liste. Vérifiez le prix d’une relance.</li><li><strong>Paiement unique.</strong> Le même prix pour 30 ou 300 invités. C’est le choix de FOLDÈ.</li><li><strong>Sur mesure.</strong> Un studio s’occupe de tout. Demandez combien de révisions sont comprises.</li></ul>" },
        { h: "Ce que coûte FOLDÈ", table: { head: ["", "Standard", "Expert"], rows: [["Prix, payé une fois", "29,90 $", "149 $"], ["Qui le réalise", "Vous, dans le tableau de bord", "Notre studio, avec votre questionnaire"], ["Délai", "Dès que vous publiez", "5 à 7 jours ouvrés, révisions comprises"], ["Invités", "Illimités", "Illimités"], ["RSVP et tableau de bord", "Compris", "Compris"], ["Tous les modèles", "Compris", "Compris"]] } },
        { h: "Le prix par invité", body: "<p>Plus la liste est longue, plus un prix fixe devient léger. Voici le calcul.</p>", table: { head: ["Invités", "Standard", "Expert"], rows: [["50", "0,60 $ chacun", "2,98 $ chacun"], ["100", "0,30 $ chacun", "1,49 $ chacun"], ["150", "0,20 $ chacun", "0,99 $ chacun"]] } },
        { h: "Cinq questions à poser avant de payer", list: ["Le prix change-t-il avec le nombre d’invités ?", "Est-ce un paiement unique ou un abonnement ?", "Le RSVP est-il compris ou en option ?", "Puis-je modifier le faire-part après l’envoi ?", "Puis-je le voir avec nos prénoms avant de payer ?"] },
        { h: "Et par rapport au papier ?", body: `<p>Le papier se paie par foyer : impression, enveloppes, timbre à l’aller et souvent au retour. Nous faisons le détail dans notre article sur le ${post("fr", "faire-part-mariage-pas-cher", "faire-part de mariage pas cher")}. Si vous tenez au papier, imprimez une petite série pour la famille proche et envoyez le lien aux autres.</p>` },
      ],
      faqs: [
        ["Peut-on faire un faire-part de mariage numérique gratuit ?", "Oui, avec un outil de création gratuit, sous forme d’image ou de PDF. Chez FOLDÈ, l’aperçu avec vos prénoms est gratuit ; publier le faire-part avec le RSVP demande un paiement unique."],
        ["Y a-t-il un abonnement ?", "Non. Standard et Expert se paient une seule fois, par carte."],
        ["Pourquoi les prix sont-ils en dollars ?", "Nos tarifs sont fixés en dollars américains. Si votre carte est en euros, votre banque convertit le montant au moment du paiement."],
        ["Paie-t-on plus cher pour un grand mariage ?", "Non. Le nombre d’invités ne change pas le prix."],
      ],
    },
  },
  es: {
    animated: {
      metaTitle: "Invitaciones de boda animadas con sobre que se abre | FOLDÈ",
      description: "Invitaciones de boda animadas que se abren con un sello de lacre, puertas o cortinas y llevan vuestras iniciales. Comparad 8 aperturas y probad gratis.",
      eyebrow: "INVITACIONES DE BODA ANIMADAS",
      h1: "Invitaciones de boda animadas: elegid cómo se abre la vuestra",
      lede: "El invitado toca el sello y el sobre se abre con vuestros nombres. Aquí tenéis ocho aperturas de nuestra colección, qué pasa después y cómo elegir la que va con vosotros.",
      imageAlt: "Nombres de los novios tras abrirse una invitación de boda animada",
      short: "Una invitación de boda animada empieza con una pequeña escena que el invitado activa con el dedo: un sobre, unas puertas o unas cortinas. Después es una página con vuestros datos y la confirmación. Es un enlace, no un vídeo que haya que descargar.",
      sections: [
        { h: "Ocho aperturas, ocho ambientes", body: "<p>Cada imagen muestra lo primero que ven los invitados. Tocad una para verla a pantalla completa.</p>", gallery: true },
        { h: "¿Sobre, puertas o cortinas?", body: "<ul><li><strong>El sobre lacrado</strong> conserva el ritual del papel. Va bien con una boda clásica o íntima y con cualquier paleta de colores.</li><li><strong>Las puertas</strong> anuncian un lugar. Tienen sentido para un castillo, un palacio o un gran salón.</li><li><strong>Las cortinas</strong> son más suaves y luminosas. Encajan con un jardín, una playa o tonos claros.</li></ul><p>La apertura que acompaña a una plantilla no es obligatoria: podéis elegir otra desde vuestro panel.</p>" },
        { h: "Los detalles que la hacen vuestra", body: "<p>En los diseños con monograma, las iniciales del sobre salen de los nombres que escribís. La frase que invita a tocar la pantalla sigue el idioma de la invitación. También podéis añadir música, una cuenta atrás o una tarjeta para rascar que esconde la fecha.</p>" },
        { h: "¿Invitación animada o vídeo?", table: { head: ["", "Página animada", "Archivo de vídeo"], rows: [["Cómo se envía", "Un enlace", "Un archivo para descargar"], ["Volver a ver la dirección", "Se baja hasta el mapa", "Hay que repetir el vídeo"], ["Confirmación", "Integrada", "Por mensaje o en otra página"], ["Corregir un error", "Se edita, mismo enlace", "Se exporta y se reenvía"]] } },
        { h: "Antes de elegir", body: `<p>Probad la apertura en vuestro móvil y luego en el de la persona menos paciente que conozcáis. Si llega a la fecha sin pedir ayuda, es la buena. Poned poco texto en la primera pantalla: los nombres y la fecha bastan. Para el resto, tenéis nuestros ${post("es", "textos-invitaciones-de-boda", "textos para invitaciones de boda")}.</p>` },
      ],
      faqs: [
        ["¿Hay que tocar la pantalla para abrir la invitación?", "Sí, en los diseños que empiezan con un sobre, puertas o cortinas. Una frase corta se lo indica a los invitados."],
        ["¿La animación funciona en iPhone y Android?", "Sí. Se ve en el navegador del móvil, sin instalar nada. También se abre en el ordenador."],
        ["¿Podemos cambiar la apertura más adelante?", "Sí. Elegís otra en vuestro panel y el enlace que ya habéis compartido sigue siendo el mismo."],
        ["¿Cuánto cuesta una invitación de boda animada?", "En FOLDÈ la apertura animada está incluida en los dos planes: Estándar por 29,90 $ y Expert por 149 $, con pago único."],
      ],
    },
    rsvp: {
      metaTitle: "Confirmación de asistencia a boda online | FOLDÈ",
      description: "Confirmación de asistencia a boda online dentro de la invitación: un formulario corto y un panel con asistentes, acompañantes y alergias. Invitados ilimitados.",
      eyebrow: "CONFIRMACIÓN DE ASISTENCIA ONLINE",
      h1: "Una confirmación de asistencia online que los invitados sí rellenan",
      lede: "El formulario está dentro de la invitación, justo después de la dirección y los horarios. Los invitados responden con el móvil y la respuesta llega a vuestro panel.",
      imageAlt: "Formulario de confirmación de una invitación FOLDÈ: asistencia, acompañantes y alergias",
      short: "La confirmación de asistencia online sustituye la tarjeta de respuesta por un formulario corto. El de FOLDÈ pide nombre, email, asistencia, acompañantes y alergias. Las respuestas se cuentan en vuestro panel, sin límite de invitados.",
      sections: [
        { h: "Qué pregunta el formulario", body: "<ul><li><strong>Nombre y apellidos</strong>, para encontrar al invitado en vuestra lista.</li><li><strong>Email</strong>, por si tenéis que escribirle.</li><li><strong>Asistencia:</strong> sí, o no, con pena.</li><li><strong>Acompañantes:</strong> solo, con una persona o en familia, con sus nombres.</li><li><strong>Alergias y dietas</strong>, con sus propias palabras.</li></ul><p>Es corto a propósito. Cada pregunta de más es un motivo para dejar el móvil y responder otro día.</p>" },
        { h: "Qué veis vosotros", body: "<p>El panel muestra tres totales: invitados que vienen, invitados que no pueden y respuestas recibidas. Debajo, una lista con buscador y filtro indica la respuesta de cada persona, sus acompañantes y sus alergias. Después colocáis a los confirmados en el plano de mesas, que también cuenta a quienes traen.</p>" },
        { h: "Tarjeta, mensajes o formulario", table: { head: ["", "Tarjeta de respuesta", "Mensajes", "Formulario online"], rows: [["Esfuerzo del invitado", "Rellenar, sellar, enviar", "Escribir un mensaje", "Rellenar un formulario"], ["Alergias y acompañantes", "Si la tarjeta lo pregunta", "Se olvidan a menudo", "Se preguntan siempre"], ["Vuestro trabajo", "Copiar cada tarjeta", "Buscar entre los chats", "La lista ya está hecha"], ["Respuestas perdidas", "Es posible", "Enterradas en un chat", "Todo en un mismo sitio"]] } },
        { h: "Cómo recibir las respuestas a tiempo", ordered: true, list: ["Preguntad al catering cuándo necesita el número final y poned vuestra fecha límite una semana antes.", "Escribid esa fecha en la invitación, cerca del formulario.", "Una semana antes, reenviad el enlace a quienes faltan. Llegan a la misma página.", "Llamad a los últimos. Dos minutos de teléfono valen más que un tercer mensaje."] },
        { h: "¿Y quien no se lleva bien con los formularios?", body: `<p>Siempre hay alguien. Un familiar puede responder por esa persona, o la añadís vosotros en el panel. Si también imprimís tarjetas, poned el código QR junto a la fecha límite. En nuestro artículo sobre la ${post("es", "confirmacion-asistencia-boda", "confirmación de asistencia a una boda")} hay textos para copiar.</p>` },
      ],
      faqs: [
        ["¿Los invitados tienen que registrarse para confirmar?", "No. Abren el enlace de la invitación, rellenan el formulario y lo envían."],
        ["¿Una persona puede confirmar por toda la familia?", "Sí. El formulario tiene la opción de venir en familia y un campo para los nombres de quienes asisten."],
        ["¿Qué fecha límite ponemos?", "Lo habitual es entre dos y cuatro semanas antes de la boda. Partid del día en que el catering necesita el número final."],
        ["¿La confirmación online se paga aparte?", "No. Está incluida en los dos planes de FOLDÈ, con invitados ilimitados y sin suscripción."],
      ],
    },
    whatsapp: {
      metaTitle: "Invitaciones de boda por WhatsApp: cómo enviarlas | FOLDÈ",
      description: "Cómo enviar invitaciones de boda por WhatsApp: un enlace con mapa y confirmación, mensajes para copiar, grupo o chat individual y errores que evitar.",
      eyebrow: "INVITACIONES DE BODA POR WHATSAPP",
      h1: "Invitaciones de boda por WhatsApp que no se pierden en el chat",
      lede: "Una imagen desaparece bajo los cincuenta mensajes siguientes. Con un enlace, los invitados vuelven a la dirección, los horarios y la confirmación cuando los necesitan.",
      imageAlt: "Lugar e indicaciones en una invitación de boda abierta desde un chat",
      short: "Para enviar una invitación de boda por WhatsApp, compartid un enlace en lugar de una imagen. Escribid a cada invitado o familia, poned vuestros nombres y la fecha límite para confirmar, y pegad el enlace. Se abre sin aplicación ni registro.",
      sections: [
        { h: "Cuatro pasos desde vuestro panel", ordered: true, list: ["Publicad la invitación. Recibís un enlace privado.", "Abrid la pestaña de compartir y tocad WhatsApp, o copiad el enlace.", "El mensaje propuesto sale en el idioma de la invitación: añadid vuestros nombres.", "Enviáosla primero a vosotros, abridla en el móvil y empezad por la familia."] },
        { h: "Mensajes para copiar", body: "<p><strong>Cercano</strong></p><blockquote>¡Nos casamos! Aquí está todo, con el mapa y los horarios. Decidnos si podéis venir antes del [fecha]: [enlace]\nEmma y Lucas</blockquote><p><strong>Formal</strong></p><blockquote>Estimados señores Martín: nos haría mucha ilusión contar con ustedes en nuestra boda el [fecha]. Aquí encontrarán la invitación y el formulario de confirmación: [enlace]</blockquote><p><strong>Recordatorio</strong></p><blockquote>¡Hola, Pablo! El viernes damos el número final al catering. ¿Nos confirmas aquí cuando tengas un minuto? [enlace]</blockquote><p>La vista previa que WhatsApp muestra bajo el enlace sale en el idioma de la invitación, pero es general: poned vuestros nombres en el mensaje.</p>" },
        { h: "¿En un grupo o uno por uno?", table: { head: ["", "Uno por uno", "En un grupo"], rows: [["Qué transmite", "Una invitación personal", "Un anuncio"], ["Quién ve las respuestas", "Solo vosotros", "Todo el grupo"], ["Ideal para", "El primer mensaje", "Avisos prácticos después"], ["El riesgo", "Os lleva una tarde", "Contestan en el chat y no en el formulario"]] } },
        { h: "Imagen, PDF o enlace", body: `<p>Una imagen es bonita y rápida, pero nadie puede tocar la dirección. Un PDF se lee bien, pero hay que reenviarlo si la ceremonia se mueve una hora. Un enlace está siempre al día: cambiáis la hora en el panel y todos la ven. Además, recoge las ${page("es", "rsvp", "confirmaciones de asistencia")}.</p>` },
        { h: "¿Queda bien invitar por WhatsApp?", body: "<p>En la mayoría de las familias, sí, si el mensaje es personal. Lo que queda descuidado es un enlace sin una palabra en un grupo enorme. Llamad primero a los abuelos y enviad después el enlace con los detalles. Si queréis algo en papel, imprimid el código QR en una tarjeta pequeña.</p>" },
      ],
      faqs: [
        ["¿Hace falta WhatsApp para abrir la invitación?", "No. Es un enlace web: podéis enviar el mismo por SMS o por email."],
        ["¿Los invitados pueden confirmar desde WhatsApp?", "Tocan el enlace, la invitación se abre en el navegador y el formulario está en la página. La respuesta llega a vuestro panel, no al chat."],
        ["¿Se puede enviar a un número ilimitado de personas?", "La invitación no tiene límite de invitados. WhatsApp tiene sus propias normas para grupos y envíos masivos, así que repartid los mensajes."],
        ["¿Y si vemos un error después de enviarla?", "Corregidlo en el panel. El enlace que ya está en los chats muestra la versión nueva."],
      ],
    },
    cost: {
      metaTitle: "¿Cuánto cuesta una invitación de boda digital? | FOLDÈ",
      description: "Precio de una invitación de boda digital: opciones gratis, pago por invitado, pago único o a medida, con el cálculo para 50, 100 y 150 invitados.",
      eyebrow: "PRECIO DE LA INVITACIÓN DIGITAL",
      h1: "¿Cuánto cuesta una invitación de boda digital?",
      lede: "Desde nada hasta varios cientos de euros. La diferencia rara vez está en el aspecto. Está en lo que tenéis que hacer vosotros y en si el precio sube con la lista de invitados.",
      imageAlt: "Primer paso de la vista previa de una invitación FOLDÈ, antes de pagar",
      short: "Una invitación de boda digital de FOLDÈ cuesta 29,90 $ una sola vez si la personalizáis vosotros, o 149 $ si la hace nuestro estudio. Las dos incluyen confirmación online e invitados ilimitados. Para 100 invitados son unos 0,30 $ o 1,49 $ por persona.",
      sections: [
        { h: "Las cuatro formas de pagar", body: "<ul><li><strong>Herramienta de diseño gratis.</strong> Obtenéis una imagen o un PDF. Las respuestas, el mapa y los cambios corren de vuestra cuenta.</li><li><strong>Por invitado o por envío.</strong> Sale bien para una cena pequeña, no tanto para una lista larga. Mirad cuánto cuesta un recordatorio.</li><li><strong>Pago único.</strong> El mismo precio para 30 o 300 invitados. Así funciona FOLDÈ.</li><li><strong>A medida.</strong> Un estudio lo hace todo. Preguntad cuántas revisiones entran.</li></ul>" },
        { h: "Lo que cuesta FOLDÈ", table: { head: ["", "Estándar", "Expert"], rows: [["Precio, un solo pago", "29,90 $", "149 $"], ["Quién la hace", "Vosotros, en el panel", "Nuestro estudio, con vuestro cuestionario"], ["Plazo", "En cuanto la publicáis", "De 5 a 7 días laborables, con revisiones"], ["Invitados", "Ilimitados", "Ilimitados"], ["Confirmación y panel", "Incluidos", "Incluidos"], ["Todas las plantillas", "Incluidas", "Incluidas"]] } },
        { h: "El precio por invitado", body: "<p>Cuanto más larga es la lista, menos pesa un precio fijo. Este es el cálculo.</p>", table: { head: ["Invitados", "Estándar", "Expert"], rows: [["50", "0,60 $ cada uno", "2,98 $ cada uno"], ["100", "0,30 $ cada uno", "1,49 $ cada uno"], ["150", "0,20 $ cada uno", "0,99 $ cada uno"]] } },
        { h: "Cinco preguntas antes de pagar", list: ["¿El precio cambia con el número de invitados?", "¿Es un pago único o una suscripción?", "¿La confirmación está incluida o es un extra?", "¿Podemos editar la invitación después de enviarla?", "¿Podemos verla con nuestros nombres antes de pagar?"] },
        { h: "¿Y comparada con el papel?", body: `<p>El papel se paga por familia: impresión, sobres y sello, y a veces otro para la respuesta. Con un enlace, el gasto es el mismo invitéis a quien invitéis. Si os gusta el papel, imprimid unas pocas para la familia cercana y enviad el enlace al resto. En estas ${post("es", "invitaciones-de-boda-originales", "ideas de invitaciones originales")} hay formas de combinar los dos.</p>` },
      ],
      faqs: [
        ["¿Se puede hacer una invitación de boda digital gratis?", "Sí, con una herramienta de diseño gratuita, como imagen o PDF. En FOLDÈ la vista previa con vuestros nombres es gratis; publicar la invitación con confirmación se paga una sola vez."],
        ["¿Hay suscripción?", "No. Estándar y Expert se pagan una sola vez, con tarjeta."],
        ["¿Por qué los precios están en dólares?", "Nuestras tarifas están en dólares estadounidenses. Si vuestra tarjeta es de otra moneda, el banco convierte el importe al pagar."],
        ["¿Una boda grande cuesta más?", "No. El número de invitados no cambia el precio."],
      ],
    },
  },
};
