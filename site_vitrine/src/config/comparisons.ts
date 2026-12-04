import type { FaqItem } from './types';

/**
 * Pages « alternative à … ».
 * Règle qualité (21/10/2026) : uniquement des données réelles, sourcées et datées.
 * Prix concurrents relevés le 21/10/2026 sur leurs pages tarifaires officielles (liens dans `sources`).
 * Faits Webhooky : builder/src/Subscription/SubscriptionPlanCatalog.php, MonitoringRetentionService.php,
 * FormWebhookRetryService.php, IntegrationActionExecutor.php.
 * Aucune case vide, aucun « non communiqué » : une donnée introuvable = ligne supprimée.
 */
export interface SourceLink {
  label: string;
  url: string;
}

export interface Comparison {
  slug: string;
  competitor: string;
  competitorUrl: string;
  title: string;
  description: string;
  h1: string;
  competitorSummary: string;
  /** Unité de facturation du concurrent, expliquée. */
  billingUnit: string;
  rows: { label: string; competitor: string; webhooky: string }[];
  pricingRows: { plan: string; price: string; volume: string; notes: string }[];
  pricingNote: string;
  scenario: { intro: string; lines: { label: string; competitor: string; webhooky: string }[]; conclusion: string };
  competitorBetter: string[];
  webhookyBetter: string[];
  chooseCompetitor: string[];
  chooseWebhooky: string[];
  faq: FaqItem[];
  sources: SourceLink[];
}

export const COMPARISON_CHECKED_AT = { iso: '2026-10-21', label: '21 octobre 2026' };

/** Offres Webhooky (miroir de SubscriptionPlanCatalog.php). */
export const WEBHOOKY_PRICING_ROWS = [
  { plan: 'Free', price: '0 €', volume: '100 événements / mois, 1 webhook', notes: 'Sans carte bancaire. Au-delà du quota, les exécutions sont refusées (HTTP 402), rien n’est facturé.' },
  { plan: 'Starter', price: '9 € HT / mois', volume: '5 000 événements / mois', notes: 'Webhooks non plafonnés. Packs optionnels : +1 000 événements à 2 € HT, +5 000 à 8 € HT.' },
  { plan: 'Pro', price: '29 € HT / mois', volume: '50 000 événements / mois', notes: 'Packs optionnels : +10 000 événements à 5 € HT, +50 000 à 20 € HT.' },
];

export const WEBHOOKY_FACTS = {
  unit: 'Chez Webhooky, 1 événement = 1 action exécutée (un e-mail Mailjet, un message Slack, un appel HTTP…). La réception du webhook elle-même n’est pas comptée. Un formulaire qui déclenche 2 actions consomme 2 événements.',
  billing: 'Facturation mensuelle uniquement, en euros HT, sans engagement annuel.',
};

const sourcesWebhooky: SourceLink[] = [
  { label: 'Tarifs Webhooky (grille identique au code de l’application)', url: 'https://webhooky.fr/tarifs/' },
  { label: 'Fonctionnalités Webhooky', url: 'https://webhooky.fr/fonctionnalites/' },
];

const commonWebhookyChoose = [
  'Votre besoin principal est « un webhook arrive → e-mail, SMS, notification ou appel HTTP », avec une ou quelques actions par événement.',
  'Vous voulez payer en euros HT, au mois, sans engagement annuel ni conversion depuis le dollar.',
  'Vous gérez plusieurs sites ou clients et voulez séparer secrets et journaux par organisation.',
  'Vous voulez une interface et un support en français, et un forfait gratuit sans carte bancaire pour tester.',
];

export const comparisons: Comparison[] = [
  {
    slug: 'alternative-zapier',
    competitor: 'Zapier',
    competitorUrl: 'https://zapier.com/pricing',
    title: 'Alternative à Zapier pour les webhooks : prix comparés (octobre 2026) | Webhooky',
    description:
      'Zapier vs Webhooky pour des webhooks de formulaires, e-mails et notifications : tarifs officiels relevés le 21/10/2026, coût calculé pour 1 000 formulaires par mois, forces et limites de chacun.',
    h1: 'Alternative à Zapier pour vos webhooks : comparatif chiffré',
    competitorSummary:
      'Zapier est une plateforme d’automatisation sans code qui annonce plus de 9 000 applications connectées. Un scénario (« Zap ») part d’un déclencheur et enchaîne des actions. Les webhooks (« Webhooks by Zapier ») ne sont disponibles qu’à partir de l’offre Professional : l’offre Free ne les inclut pas et se limite à des Zaps en deux étapes.',
    billingUnit:
      'Zapier facture à la « tâche » : chaque étape d’action réussie consomme au moins une tâche. Le déclencheur et les outils intégrés (Filter, Formatter, Paths…) ne sont pas comptés. Au-delà du quota, on peut activer la facturation à la tâche, à 2,5 fois le tarif de base en abonnement mensuel et 1,25 fois en annuel.',
    rows: [
      { label: 'Applications connectées', competitor: 'Plus de 9 000 (annoncé par Zapier)', webhooky: '14 connecteurs : Mailjet, Slack, Teams, Google Chat, Discord, Mattermost, Telegram, Pushover, Twilio, Vonage, MessageBird, SMSFactor, Pacflow, HTTP' },
      { label: 'Recevoir un webhook', competitor: 'À partir de l’offre Professional', webhooky: 'Dès l’offre Free (1 webhook)' },
      { label: 'Logique', competitor: 'Zaps multi-étapes, filtres, chemins conditionnels, Formatter, code JavaScript ou Python (offres payantes)', webhooky: 'Plusieurs actions par webhook, variables tirées du payload, modèles de message. Pas de conditions ni de branches.' },
      { label: 'Nouvelles tentatives en cas d’échec', competitor: 'Autoreplay, à partir de l’offre Professional', webhooky: 'Automatiques sur toutes les offres : jusqu’à 3 tentatives au total, espacées d’environ 5 puis 10 secondes' },
      { label: 'Utilisateurs', competitor: '1 sur Free et Professional, 25 sur Team', webhooky: 'Organisations et membres à partir de Starter' },
      { label: 'Conservation des journaux', competitor: 'Personnalisable uniquement sur Enterprise', webhooky: '30 jours (Free), 90 jours (Starter), 365 jours (Pro)' },
      { label: 'Essai', competitor: '14 jours de Professional, sans carte bancaire', webhooky: 'Offre Free permanente, sans carte bancaire' },
    ],
    pricingRows: [
      { plan: 'Free', price: '0 $', volume: '100 tâches / mois', notes: 'Zaps en 2 étapes, pas de webhooks.' },
      { plan: 'Professional', price: 'dès 19,99 $ / mois en annuel (29,99 $ en mensuel)', volume: '750 tâches / mois', notes: '2 000 tâches : 49 $ / mois en annuel, 73,50 $ en mensuel.' },
      { plan: 'Team', price: 'dès 69 $ / mois en annuel (103,50 $ en mensuel)', volume: '2 000 tâches / mois', notes: '25 utilisateurs, SSO SAML.' },
      { plan: 'Enterprise', price: 'Sur devis', volume: 'Quota annuel', notes: 'Rétention des données personnalisable.' },
    ],
    pricingNote: 'Prix Zapier relevés le 21/10/2026 sur zapier.com/pricing, en dollars américains. Zapier peut facturer en euros, au taux de change du jour du paiement.',
    scenario: {
      intro: 'Exemple : un formulaire de contact reçu 1 000 fois par mois, qui envoie un e-mail et poste un message Slack (2 actions par envoi).',
      lines: [
        { label: 'Consommation', competitor: '2 000 tâches (le déclencheur webhook n’est pas compté)', webhooky: '2 000 événements' },
        { label: 'Offre nécessaire', competitor: 'Professional, palier 2 000 tâches (le webhook exclut Free)', webhooky: 'Starter (5 000 événements inclus)' },
        { label: 'Prix mensuel', competitor: '49 $ en annuel, 73,50 $ en mensuel', webhooky: '9 € HT, sans engagement' },
      ],
      conclusion: 'Sur ce cas simple, Webhooky coûte environ 5 à 8 fois moins cher. L’écart disparaît dès qu’il faut relier des applications que Webhooky ne propose pas : dans ce cas, Zapier reste le bon outil.',
    },
    competitorBetter: [
      'Le catalogue : plus de 9 000 applications contre 14 connecteurs chez Webhooky.',
      'La logique : filtres, chemins conditionnels, transformations de données et étapes de code, que Webhooky ne propose pas.',
      'Les fonctions d’entreprise : SSO SAML, SCIM, journaux d’audit.',
    ],
    webhookyBetter: [
      'Le prix sur les cas « webhook vers e-mail ou notification » : 9 € HT pour 5 000 actions, contre 49 $ par mois (annuel) pour 2 000 tâches chez Zapier.',
      'Les webhooks dès l’offre gratuite, et des nouvelles tentatives automatiques sur toutes les offres.',
      'Des journaux conservés 90 jours sur Starter et 365 jours sur Pro.',
      'Une facturation en euros, mensuelle et sans engagement, une interface en français.',
    ],
    chooseCompetitor: [
      'Vous devez relier de nombreuses applications SaaS sans développeur.',
      'Vos scénarios comportent des conditions, des branches ou des transformations de données.',
    ],
    chooseWebhooky: commonWebhookyChoose,
    faq: [
      { id: 'cz-both', question: 'Puis-je utiliser Webhooky et Zapier ensemble ?', answer: 'Oui. L’action HTTP de Webhooky transmet l’événement en JSON à n’importe quelle URL HTTPS, y compris l’URL d’un déclencheur « Webhooks by Zapier » (qui demande une offre Zapier payante).' },
      { id: 'cz-migrate', question: 'Comment migrer un Zap de formulaire vers Webhooky ?', answer: 'Créez un webhook dans Webhooky, ajoutez les actions équivalentes (e-mail Mailjet, Slack…), testez en brouillon, puis remplacez dans votre formulaire l’URL Zapier par l’URL Webhooky.' },
      { id: 'cz-count', question: 'Une tâche Zapier vaut-elle un événement Webhooky ?', answer: 'Presque : les deux comptent les actions exécutées et pas le déclencheur. Chez Zapier, certaines actions (IA, code, appels MCP) consomment plusieurs tâches, alors que chez Webhooky chaque action compte pour un événement.' },
    ],
    sources: [
      { label: 'Zapier : tarifs et fonctionnalités par offre (consulté le 21/10/2026)', url: 'https://zapier.com/pricing' },
      { label: 'Zapier : barème de consommation des tâches (consulté le 21/10/2026)', url: 'https://zapier.com/pricing/rates' },
      ...sourcesWebhooky,
    ],
  },
  {
    slug: 'alternative-make',
    competitor: 'Make',
    competitorUrl: 'https://www.make.com/en/pricing',
    title: 'Alternative à Make (Integromat) pour les webhooks : prix comparés | Webhooky',
    description:
      'Make vs Webhooky pour des webhooks de formulaires, e-mails et notifications : tarifs officiels relevés le 21/10/2026, calcul des crédits pour 1 000 formulaires par mois, et quand Make reste le meilleur choix.',
    h1: 'Alternative à Make pour vos webhooks : comparatif chiffré',
    competitorSummary:
      'Make (anciennement Integromat) est une plateforme d’automatisation visuelle : on construit des « scénarios » en reliant des modules sur un canevas, avec routeurs, filtres, itérations et transformations de données. Make annonce plus de 3 500 applications. Un module webhook permet de déclencher un scénario par requête HTTP, y compris sur l’offre Free.',
    billingUnit:
      'Make facture au « crédit » : chaque module qui agit consomme en général 1 crédit, y compris la lecture des données reçues par un webhook. Les routeurs et les modules de gestion d’erreurs ne sont pas comptés. Quand les crédits sont épuisés, les scénarios s’arrêtent et les webhooks entrants sont mis en file d’attente (667 par tranche de 10 000 crédits, 10 000 au maximum). Les crédits non utilisés expirent à la fin de la période.',
    rows: [
      { label: 'Applications connectées', competitor: 'Plus de 3 500 (annoncé par Make)', webhooky: '14 connecteurs : Mailjet, Slack, Teams, Google Chat, Discord, Mattermost, Telegram, Pushover, Twilio, Vonage, MessageBird, SMSFactor, Pacflow, HTTP' },
      { label: 'Logique', competitor: 'Canevas visuel : routeurs, filtres, itérateurs, agrégateurs, transformations', webhooky: 'Plusieurs actions par webhook, variables tirées du payload, modèles de message. Pas de conditions ni de branches.' },
      { label: 'Recevoir un webhook', competitor: 'Dès l’offre Free', webhooky: 'Dès l’offre Free (1 webhook)' },
      { label: 'Quota épuisé', competitor: 'Scénarios arrêtés, webhooks mis en file d’attente jusqu’à la limite de la file', webhooky: 'Exécutions refusées (HTTP 402) jusqu’au renouvellement ou à l’achat d’un pack ; aucun dépassement facturé' },
      { label: 'Nouvelles tentatives en cas d’échec', competitor: 'Via les modules de gestion d’erreurs, à configurer dans le scénario', webhooky: 'Automatiques : jusqu’à 3 tentatives au total, espacées d’environ 5 puis 10 secondes' },
    ],
    pricingRows: [
      { plan: 'Free', price: '0 $', volume: '1 000 crédits / mois', notes: 'Intervalle minimal de 15 minutes entre deux exécutions planifiées.' },
      { plan: 'Core', price: '9 $ / mois en annuel', volume: 'à partir de 10 000 crédits / mois', notes: 'Scénarios actifs illimités, accès à l’API Make.' },
      { plan: 'Pro', price: '16 $ / mois en annuel', volume: 'à partir de 10 000 crédits / mois', notes: 'Exécution prioritaire, variables personnalisées.' },
      { plan: 'Teams', price: '29 $ / mois en annuel', volume: 'à partir de 10 000 crédits / mois', notes: 'Équipes et rôles.' },
    ],
    pricingNote: 'Prix Make relevés le 21/10/2026 sur make.com (page tarifs et page de comparaison officielle), en dollars américains, pour un paiement annuel. Make indique que le paiement mensuel est plus cher.',
    scenario: {
      intro: 'Exemple : un formulaire de contact reçu 1 000 fois par mois, qui envoie un e-mail et poste un message Slack (2 actions par envoi).',
      lines: [
        { label: 'Consommation', competitor: '3 000 crédits (1 pour le module webhook + 2 pour les actions, par envoi)', webhooky: '2 000 événements' },
        { label: 'Offre nécessaire', competitor: 'Core (l’offre Free plafonne à 1 000 crédits)', webhooky: 'Starter (5 000 événements inclus)' },
        { label: 'Prix mensuel', competitor: '9 $ en paiement annuel', webhooky: '9 € HT, paiement mensuel sans engagement' },
      ],
      conclusion: 'Soyons honnêtes : sur ce cas, Make Core coûte à peu près le même prix que Webhooky Starter, et offre beaucoup plus d’applications et de logique. Webhooky se distingue par sa simplicité (pas de scénario à dessiner), les nouvelles tentatives automatiques, la facturation mensuelle en euros et l’interface en français.',
    },
    competitorBetter: [
      'Le catalogue : plus de 3 500 applications contre 14 connecteurs chez Webhooky.',
      'La logique : routeurs, itérations, agrégations et transformations de données.',
      'Le prix d’entrée en paiement annuel : 9 $ par mois pour 10 000 crédits.',
    ],
    webhookyBetter: [
      'La simplicité : une URL de webhook et des actions, sans scénario à concevoir.',
      'Les nouvelles tentatives automatiques et des journaux conservés jusqu’à 365 jours (Pro), sans configuration.',
      'La facturation mensuelle en euros HT, sans engagement annuel, et l’interface en français.',
    ],
    chooseCompetitor: [
      'Vous construisez des scénarios avec boucles, agrégations et transformations.',
      'Vous avez besoin de modules pour de nombreuses applications métiers.',
    ],
    chooseWebhooky: commonWebhookyChoose,
    faq: [
      { id: 'cm-complex', question: 'Webhooky remplace-t-il tous les scénarios Make ?', answer: 'Non. Webhooky cible les automatisations déclenchées par webhook vers e-mail, SMS, messagerie ou HTTP. Pour des traitements de données complexes, Make reste plus adapté.' },
      { id: 'cm-both', question: 'Peut-on chaîner Webhooky et Make ?', answer: 'Oui, via l’action HTTP de Webhooky vers l’URL d’un module webhook Make.' },
      { id: 'cm-credits', question: 'Pourquoi Make compte-t-il plus de crédits que Webhooky ne compte d’événements ?', answer: 'Make compte aussi le module qui lit les données du webhook, alors que Webhooky ne compte que les actions exécutées. Pour 2 actions par envoi, cela fait 3 crédits Make contre 2 événements Webhooky.' },
    ],
    sources: [
      { label: 'Make : page tarifs et FAQ crédits (consultée le 21/10/2026)', url: 'https://www.make.com/en/pricing' },
      { label: 'Make : comparaison officielle Make vs Zapier, prix par offre (consultée le 21/10/2026)', url: 'https://www.make.com/en/compare/make-vs-zapier' },
      ...sourcesWebhooky,
    ],
  },
  {
    slug: 'alternative-n8n',
    competitor: 'n8n',
    competitorUrl: 'https://n8n.io/pricing/',
    title: 'Alternative à n8n pour les webhooks, sans serveur : prix comparés | Webhooky',
    description:
      'n8n vs Webhooky pour des webhooks de formulaires, e-mails et notifications : tarifs officiels relevés le 21/10/2026, coût calculé, auto-hébergement, et les cas où n8n revient moins cher.',
    h1: 'Alternative à n8n pour vos webhooks : comparatif chiffré',
    competitorSummary:
      'n8n est un outil d’automatisation de workflows disponible en version cloud (hébergée par n8n, en Allemagne) ou auto-hébergée. La Community Edition est gratuite et open source sur GitHub. L’éditeur de nœuds permet d’exécuter du code JavaScript ou Python, et un nœud Webhook déclenche un workflow par requête HTTP.',
    billingUnit:
      'n8n facture à l’« exécution » : un passage complet d’un workflow compte pour une exécution, quel que soit le nombre d’étapes. En cloud, une fois la limite mensuelle atteinte, les nouvelles exécutions échouent immédiatement, sans file d’attente, jusqu’au début du mois suivant.',
    rows: [
      { label: 'Hébergement', competitor: 'Cloud n8n (Francfort) ou auto-hébergement', webhooky: 'Service hébergé en France (o2switch), rien à installer. Pas d’auto-hébergement.' },
      { label: 'Maintenance en auto-hébergement', competitor: 'À votre charge : serveur, mises à jour, sauvegardes, sécurité', webhooky: 'Assurée par Webhooky' },
      { label: 'Flexibilité', competitor: 'Très élevée : nœuds, code JavaScript ou Python, agents IA', webhooky: 'Plusieurs actions par webhook, variables, modèles de message, action HTTP vers toute API' },
      { label: 'Nouvelles tentatives en cas d’échec', competitor: 'Incluses sur toutes les offres cloud', webhooky: 'Automatiques : jusqu’à 3 tentatives au total, espacées d’environ 5 puis 10 secondes' },
      { label: 'Conservation des journaux', competitor: '7 jours (Starter), 30 jours (Pro), illimitée (Enterprise)', webhooky: '30 jours (Free), 90 jours (Starter), 365 jours (Pro)' },
      { label: 'Utilisateurs', competitor: 'Illimités sur toutes les offres', webhooky: 'Organisations et membres à partir de Starter' },
      { label: 'Support', competitor: 'Forum sur Starter et Pro, e-mail et SLA sur Enterprise', webhooky: 'Support en français par e-mail' },
    ],
    pricingRows: [
      { plan: 'Community Edition', price: '0 €', volume: 'Illimité', notes: 'Auto-hébergée : le serveur et la maintenance sont à votre charge.' },
      { plan: 'Starter (cloud)', price: '20 € / mois en annuel', volume: '2 500 exécutions / mois', notes: '5 exécutions simultanées, journaux 7 jours.' },
      { plan: 'Pro (cloud)', price: '50 € / mois en annuel', volume: 'à partir de 10 000 exécutions / mois', notes: 'Journaux 30 jours, rôles administrateur.' },
      { plan: 'Business', price: '667 € / mois en annuel', volume: 'Selon licence', notes: 'Auto-hébergé uniquement, SSO, Git.' },
      { plan: 'Enterprise', price: 'Sur devis', volume: 'Sur devis', notes: 'SLA, rétention illimitée.' },
    ],
    pricingNote: 'Prix n8n relevés le 21/10/2026 sur n8n.io/pricing, en euros, pour un paiement annuel. Volumes d’exécutions confirmés par le centre d’aide n8n.',
    scenario: {
      intro: 'Exemple : un formulaire de contact reçu 1 000 fois par mois, qui envoie un e-mail et poste un message Slack (2 actions par envoi).',
      lines: [
        { label: 'Consommation', competitor: '1 000 exécutions (un workflow par envoi)', webhooky: '2 000 événements' },
        { label: 'Offre nécessaire', competitor: 'Starter cloud, ou Community Edition auto-hébergée', webhooky: 'Starter (5 000 événements inclus)' },
        { label: 'Prix mensuel', competitor: '20 € en annuel (cloud), ou 0 € de licence plus le coût de votre serveur', webhooky: '9 € HT, paiement mensuel sans engagement' },
      ],
      conclusion: 'Avec beaucoup d’actions par événement, le calcul s’inverse : 1 000 envois à 10 actions font 10 000 événements Webhooky (offre Pro, 29 € HT), mais toujours 1 000 exécutions n8n (Starter, 20 € en annuel). Et si vous savez maintenir un serveur, la Community Edition ne coûte que l’hébergement.',
    },
    competitorBetter: [
      'La flexibilité : code, agents IA et centaines d’intégrations.',
      'L’auto-hébergement gratuit (Community Edition) pour qui sait maintenir un serveur.',
      'Le coût par événement quand un workflow enchaîne beaucoup d’étapes, puisqu’une exécution compte une fois.',
    ],
    webhookyBetter: [
      'Aucun serveur à maintenir, et une offre gratuite permanente sans carte bancaire.',
      'Le prix d’entrée : 9 € HT par mois sans engagement, contre 20 € par mois en annuel pour n8n Starter.',
      'Des journaux conservés 90 jours sur Starter, contre 7 jours sur n8n Starter.',
    ],
    chooseCompetitor: [
      'Vous voulez auto-héberger vos automatisations et avez les compétences pour maintenir le serveur.',
      'Vos workflows comportent beaucoup d’étapes, du code ou de l’IA.',
    ],
    chooseWebhooky: [
      'Vous ne voulez maintenir ni serveur, ni base de données, ni mises à jour.',
      ...commonWebhookyChoose,
    ],
    faq: [
      { id: 'cn-self', question: 'Webhooky est-il auto-hébergeable ?', answer: 'Non, Webhooky est un service hébergé. Si l’auto-hébergement est une exigence, la Community Edition de n8n est une option pertinente.' },
      { id: 'cn-both', question: 'Peut-on utiliser n8n et Webhooky ensemble ?', answer: 'Oui, via l’action HTTP de Webhooky vers un nœud Webhook n8n.' },
      { id: 'cn-limit', question: 'Que se passe-t-il quand le quota est atteint ?', answer: 'Chez n8n cloud, les nouvelles exécutions échouent jusqu’au mois suivant. Chez Webhooky, elles sont refusées avec un code HTTP 402 jusqu’au renouvellement ou à l’achat d’un pack. Dans les deux cas, rien n’est facturé automatiquement.' },
    ],
    sources: [
      { label: 'n8n : tarifs et fonctionnalités par offre (consulté le 21/10/2026)', url: 'https://n8n.io/pricing/' },
      { label: 'n8n : volumes d’exécutions par offre et comportement à la limite (centre d’aide, consulté le 21/10/2026)', url: 'https://support.n8n.io/article/can-you-reset-my-executions' },
      ...sourcesWebhooky,
    ],
  },
];

/** Réponse directe affichée en tête de chaque comparatif. Chiffres sourcés dans la section « Méthode et sources ». */
export const comparisonDirectAnswers: Record<string, string> = {
  'alternative-zapier': 'Pour un formulaire reçu 1 000 fois par mois qui déclenche 2 actions, Zapier demande l’offre Professional à 49 $ par mois en annuel (73,50 $ en mensuel), car les webhooks ne sont pas inclus dans l’offre Free. Webhooky fait la même chose avec Starter à 9 € HT par mois. Zapier reste plus adapté si vous devez relier beaucoup d’applications ou ajouter des conditions (tarifs relevés le 21/10/2026).',
  'alternative-make': 'Pour un formulaire reçu 1 000 fois par mois qui déclenche 2 actions, Make consomme 3 000 crédits, donc l’offre Core à 9 $ par mois en annuel. Webhooky Starter coûte 9 € HT par mois, sans engagement. Le prix est proche : choisissez Make pour la logique avancée et le catalogue, Webhooky pour la simplicité et les nouvelles tentatives automatiques (tarifs relevés le 21/10/2026).',
  'alternative-n8n': 'Pour un formulaire reçu 1 000 fois par mois, n8n cloud demande l’offre Starter à 20 € par mois en annuel, et Webhooky l’offre Starter à 9 € HT par mois, sans serveur à maintenir. n8n devient moins cher si chaque événement déclenche beaucoup d’étapes, ou si vous auto-hébergez la Community Edition gratuite (tarifs relevés le 21/10/2026).',
};