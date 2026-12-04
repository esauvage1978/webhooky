import type { FaqItem } from './types';

/**
 * Pages détaillées par intégration (/integrations/<slug>/).
 * Contenu basé sur builder/src/ServiceIntegration/ServiceConnectionConfigValidator.php :
 * ne décrire que les champs réellement demandés par l’application.
 */
export interface IntegrationGuide {
  slug: string;
  /** id du connecteur dans integrations.ts (absent pour les sources : WordPress, Symfony). */
  integrationId?: string;
  kind: 'destination' | 'source';
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  steps: { title: string; body: string[] }[];
  fields?: { name: string; help: string }[];
  example?: { label: string; language: string; code: string };
  useCases: string[];
  faq: FaqItem[];
  related: { href: string; label: string }[];
}

const SAMPLE_PAYLOAD = `{
  "name": "Jean Dupont",
  "email": "jean.dupont@example.com",
  "message": "Bonjour, je souhaite un devis."
}`;

const baseGuides: IntegrationGuide[] = [
  {
    slug: 'slack',
    integrationId: 'slack',
    kind: 'destination',
    name: 'Slack',
    title: 'Webhook Slack : notifier un canal à chaque formulaire ou événement | Webhooky',
    description:
      'Envoyez automatiquement une notification Slack à chaque soumission de formulaire ou événement applicatif, via un webhook entrant Slack. Configuration en 5 minutes, sans code.',
    h1: 'Intégration Slack : notifiez un canal à chaque webhook reçu',
    intro: [
      'Recevez dans un canal Slack une alerte dès qu’un formulaire est envoyé, qu’une commande arrive ou qu’une application déclenche un événement. Webhooky reçoit le webhook, met en forme le message et le publie via un webhook entrant Slack.',
      'Vous n’avez rien à coder côté site : l’URL Slack reste stockée dans votre organisation Webhooky, jamais dans votre front.',
    ],
    steps: [
      {
        title: 'Créer un webhook entrant dans Slack',
        body: [
          'Dans Slack, créez (ou ouvrez) une application, activez « Incoming Webhooks » puis ajoutez un webhook au canal voulu. Slack fournit une URL HTTPS du type hooks.slack.com/services/…',
        ],
      },
      {
        title: 'Ajouter la connexion Slack dans Webhooky',
        body: ['Dans votre organisation, ajoutez une connexion de type Slack et collez l’URL du webhook entrant (champ webhookUrl). Elle doit commencer par https://.'],
      },
      {
        title: 'Ajouter l’action sur votre webhook',
        body: ['Sur le webhook qui reçoit vos données, ajoutez une action Slack et composez le message avec les variables du payload (nom, e-mail, message…). Sans modèle, Webhooky envoie un résumé des champs reçus.'],
      },
      {
        title: 'Tester et superviser',
        body: ['Envoyez un test depuis l’interface (ou en mode brouillon), vérifiez le message dans Slack puis consultez le journal d’exécution en cas d’erreur.'],
      },
    ],
    fields: [{ name: 'webhookUrl', help: 'URL HTTPS du webhook entrant Slack.' }],
    useCases: [
      'Alerte commerciale à chaque demande de devis',
      'Notification d’équipe support pour un nouveau ticket',
      'Suivi d’événements applicatifs (inscription, paiement, erreur)',
      'Combiner Slack + e-mail Mailjet sur le même webhook',
    ],
    faq: [
      {
        id: 'slack-free',
        question: 'Faut-il un plan Slack payant ?',
        answer:
          'Les webhooks entrants sont une fonctionnalité standard des applications Slack. Vérifiez les règles de votre espace de travail : un administrateur peut devoir autoriser l’installation de l’application.',
      },
      {
        id: 'slack-multiple',
        question: 'Puis-je notifier plusieurs canaux ?',
        answer:
          'Oui : chaque webhook entrant Slack est lié à un canal. Créez une connexion par canal et ajoutez plusieurs actions sur le même webhook Webhooky. Chaque action compte comme un événement.',
      },
      {
        id: 'slack-security',
        question: 'Mon URL Slack est-elle exposée ?',
        answer:
          'Non. L’URL est stockée côté serveur dans votre organisation Webhooky. Votre site n’appelle que l’URL Webhooky.',
      },
    ],
    related: [
      { href: '/integrations/microsoft-teams/', label: 'Intégration Microsoft Teams' },
      { href: '/integrations/discord/', label: 'Intégration Discord' },
      { href: '/blog/webhook-formulaire-html/', label: 'Brancher un formulaire HTML sur un webhook' },
    ],
  },
  {
    slug: 'discord',
    integrationId: 'discord',
    kind: 'destination',
    name: 'Discord',
    title: 'Webhook Discord : envoyer un message automatique sur un serveur | Webhooky',
    description:
      'Publiez automatiquement un message sur un salon Discord à chaque formulaire, commande ou événement d’application grâce aux webhooks Discord et à Webhooky.',
    h1: 'Intégration Discord : publiez vos événements dans un salon',
    intro: [
      'Discord permet de poster dans un salon via une URL de webhook. Webhooky s’en sert pour relayer vos événements (formulaires, inscriptions, alertes) sans que votre application ait à connaître cette URL.',
    ],
    steps: [
      { title: 'Créer le webhook Discord', body: ['Paramètres du salon → Intégrations → Webhooks → Nouveau webhook, puis copiez l’URL (discord.com/api/webhooks/…).'] },
      { title: 'Ajouter la connexion', body: ['Dans Webhooky, ajoutez une connexion Discord avec cette URL HTTPS (champ webhookUrl).'] },
      { title: 'Composer le message', body: ['Ajoutez une action Discord sur votre webhook et insérez les variables du payload reçu (message limité à environ 1 900 caractères, limite Discord oblige).'] },
      { title: 'Tester', body: ['Envoyez un test et vérifiez le salon. Les échecs (URL révoquée, salon supprimé…) apparaissent dans le journal d’exécution.'] },
    ],
    fields: [{ name: 'webhookUrl', help: 'URL HTTPS du webhook Discord du salon.' }],
    useCases: ['Communauté : annoncer une nouvelle inscription', 'Équipe produit : alertes applicatives', 'Jeu / serveur : notifications d’événements externes'],
    faq: [
      { id: 'discord-bot', question: 'Faut-il créer un bot Discord ?', answer: 'Non. Un simple webhook de salon suffit ; aucun bot ni jeton de bot n’est nécessaire.' },
      { id: 'discord-revoke', question: 'Que se passe-t-il si je supprime le webhook Discord ?', answer: 'Les envois échouent et sont visibles dans le journal d’exécution. Créez un nouveau webhook et mettez à jour la connexion : l’URL Webhooky de votre site ne change pas.' },
    ],
    related: [
      { href: '/integrations/slack/', label: 'Intégration Slack' },
      { href: '/integrations/telegram/', label: 'Intégration Telegram' },
      { href: '/blog/qu-est-ce-qu-un-webhook/', label: 'Qu’est-ce qu’un webhook ?' },
    ],
  },
  {
    slug: 'microsoft-teams',
    integrationId: 'teams',
    kind: 'destination',
    name: 'Microsoft Teams',
    title: 'Webhook Microsoft Teams : alertes automatiques dans un canal | Webhooky',
    description:
      'Envoyez une alerte dans un canal Microsoft Teams à chaque formulaire ou événement applicatif grâce à une URL de webhook entrant et à Webhooky.',
    h1: 'Intégration Microsoft Teams : vos événements dans un canal Teams',
    intro: [
      'Teams peut recevoir des messages via une URL de webhook entrant associée à un canal. Webhooky reçoit vos événements et poste un message dans ce canal, sans exposer l’URL Teams dans vos sites.',
      'Webhooky envoie un message JSON simple (champ text). Microsoft fait évoluer ses webhooks entrants (connecteurs Office 365, Workflows) : vérifiez que l’URL utilisée accepte ce format dans votre locataire.',
    ],
    steps: [
      { title: 'Obtenir l’URL de webhook entrant', body: ['Dans le canal Teams, configurez un webhook entrant (connecteur ou workflow selon votre locataire) et copiez l’URL HTTPS générée.'] },
      { title: 'Ajouter la connexion Teams', body: ['Dans Webhooky, ajoutez une connexion Microsoft Teams avec cette URL (champ webhookUrl).'] },
      { title: 'Ajouter l’action', body: ['Ajoutez une action Teams sur votre webhook et rédigez le message avec les variables du payload.'] },
      { title: 'Tester', body: ['Envoyez un test et consultez le journal d’exécution pour vérifier la réponse de Teams.'] },
    ],
    fields: [{ name: 'webhookUrl', help: 'URL HTTPS du webhook entrant Teams.' }],
    useCases: ['Alerte commerciale pour les équipes Microsoft 365', 'Suivi d’incidents ou de paiements', 'Notification RH ou interne à partir d’un formulaire'],
    faq: [
      { id: 'teams-admin', question: 'Faut-il des droits administrateur ?', answer: 'Selon la politique de votre locataire Microsoft 365, la création de webhooks entrants peut être réservée aux administrateurs ou propriétaires d’équipe.' },
      { id: 'teams-both', question: 'Puis-je envoyer aussi un e-mail ?', answer: 'Oui. Ajoutez une action Mailjet sur le même webhook : chaque action est exécutée et journalisée séparément.' },
    ],
    related: [
      { href: '/integrations/slack/', label: 'Intégration Slack' },
      { href: '/integrations/mailjet/', label: 'Intégration Mailjet' },
      { href: '/cas-usage/', label: 'Cas d’usage : agences et multi-sites' },
    ],
  },
  {
    slug: 'twilio-sms',
    integrationId: 'twilio_sms',
    kind: 'destination',
    name: 'Twilio SMS',
    title: 'Webhook vers SMS Twilio : envoyer un SMS automatique | Webhooky',
    description:
      'Déclenchez l’envoi d’un SMS Twilio à partir d’un formulaire ou d’un événement webhook : Account SID, Auth Token et numéro expéditeur, sans code serveur.',
    h1: 'Intégration Twilio : envoyez un SMS à chaque webhook',
    intro: [
      'Envoyez un SMS de confirmation, de rappel ou d’alerte dès qu’un événement arrive sur votre webhook Webhooky. Les identifiants Twilio restent côté serveur, dans votre organisation.',
      'Webhooky propose aussi Vonage, MessageBird et SMSFactor : vous pouvez changer de fournisseur SMS sans modifier vos formulaires.',
    ],
    steps: [
      { title: 'Récupérer vos identifiants Twilio', body: ['Dans la console Twilio : Account SID, Auth Token et un numéro (ou expéditeur) autorisé à envoyer des SMS.'] },
      { title: 'Ajouter la connexion', body: ['Dans Webhooky, ajoutez une connexion Twilio SMS avec accountSid, authToken et fromNumber.'] },
      { title: 'Configurer l’action', body: ['Ajoutez une action SMS : le destinataire provient d’un champ du formulaire ou d’un numéro par défaut, et le texte utilise les variables du payload.'] },
      { title: 'Tester', body: ['Envoyez un test vers votre propre numéro et consultez le journal d’exécution.'] },
    ],
    fields: [
      { name: 'accountSid', help: 'Identifiant du compte Twilio (commence par AC…).' },
      { name: 'authToken', help: 'Jeton d’authentification Twilio.' },
      { name: 'fromNumber', help: 'Numéro expéditeur au format international (+33…).' },
    ],
    useCases: ['SMS de confirmation de rendez-vous', 'Alerte SMS à l’équipe pour un lead urgent', 'Notification d’astreinte depuis une application'],
    faq: [
      { id: 'twilio-cost', question: 'Les SMS sont-ils inclus dans Webhooky ?', answer: 'Non. Les SMS sont facturés par Twilio sur votre propre compte. Webhooky compte une action SMS comme un événement de votre forfait.' },
      { id: 'twilio-consent', question: 'Quelles obligations pour les SMS ?', answer: 'Vous êtes responsable du consentement des destinataires et du respect de la réglementation (RGPD, règles de prospection). Réservez l’envoi aux messages attendus par la personne.' },
      { id: 'twilio-other', question: 'Puis-je utiliser un fournisseur SMS français ?', answer: 'Oui : SMSFactor est disponible, ainsi que Vonage et MessageBird.' },
    ],
    related: [
      { href: '/integrations/', label: 'Autres fournisseurs SMS (Vonage, MessageBird, SMSFactor)' },
      { href: '/integrations/mailjet/', label: 'Intégration Mailjet' },
      { href: '/cas-usage/', label: 'Cas d’usage' },
    ],
  },
  {
    slug: 'telegram',
    integrationId: 'telegram',
    kind: 'destination',
    name: 'Telegram',
    title: 'Webhook Telegram : recevoir une notification via un bot | Webhooky',
    description:
      'Recevez vos formulaires et alertes sur Telegram : créez un bot, renseignez le jeton et le chat ID dans Webhooky, et chaque webhook envoie un message.',
    h1: 'Intégration Telegram : notifications instantanées via un bot',
    intro: [
      'Telegram est un moyen simple de recevoir des alertes sur mobile. Webhooky envoie un message via votre bot Telegram à chaque événement reçu.',
    ],
    steps: [
      { title: 'Créer un bot', body: ['Dans Telegram, discutez avec @BotFather, créez un bot et copiez le jeton (botToken).'] },
      { title: 'Trouver le chat ID', body: ['Ajoutez le bot à la conversation ou au groupe cible, envoyez-lui un message puis récupérez l’identifiant de la conversation (chatId), par exemple via l’API getUpdates de Telegram.'] },
      { title: 'Ajouter la connexion', body: ['Dans Webhooky, ajoutez une connexion Telegram avec botToken et chatId.'] },
      { title: 'Ajouter l’action et tester', body: ['Ajoutez l’action Telegram sur votre webhook, rédigez le message avec les variables, puis envoyez un test.'] },
    ],
    fields: [
      { name: 'botToken', help: 'Jeton fourni par @BotFather.' },
      { name: 'chatId', help: 'Identifiant de la conversation ou du groupe (les groupes commencent souvent par -100…).' },
    ],
    useCases: ['Alerte mobile pour un freelance à chaque demande de contact', 'Groupe d’équipe pour les commandes', 'Surveillance d’un service'],
    faq: [
      { id: 'tg-group', question: 'Le bot peut-il écrire dans un groupe ?', answer: 'Oui, s’il a été ajouté au groupe et que le chatId correspond à ce groupe.' },
      { id: 'tg-secret', question: 'Le jeton du bot est-il protégé ?', answer: 'Il est stocké côté serveur dans votre organisation Webhooky et masqué dans l’interface. Ne le placez jamais dans le code de votre site.' },
    ],
    related: [
      { href: '/integrations/discord/', label: 'Intégration Discord' },
      { href: '/integrations/slack/', label: 'Intégration Slack' },
      { href: '/blog/webhook-formulaire-html/', label: 'Webhook pour formulaire HTML' },
    ],
  },
  {
    slug: 'http',
    integrationId: 'http_webhook',
    kind: 'destination',
    name: 'HTTP / API',
    title: 'Relayer un webhook vers une API HTTP (POST, en-têtes) | Webhooky',
    description:
      'Transférez vos webhooks vers n’importe quelle API HTTPS : CRM, ERP, back-office ou script maison. URL, méthode et en-têtes d’authentification configurables.',
    h1: 'Action HTTP : relayez vos webhooks vers n’importe quelle API',
    intro: [
      'L’action HTTP permet d’envoyer l’événement reçu vers une URL HTTPS de votre choix : CRM, outil interne, autre service de webhooks… C’est le connecteur universel quand un prestataire n’a pas d’intégration dédiée.',
      'Combinée à d’autres actions, elle permet le « fan-out » : un seul webhook entrant, plusieurs destinations.',
    ],
    steps: [
      { title: 'Préparer l’URL de destination', body: ['Identifiez l’URL HTTPS qui doit recevoir les données et le mode d’authentification attendu (jeton Bearer, clé API en en-tête…).'] },
      { title: 'Ajouter la connexion HTTP', body: ['Dans Webhooky, ajoutez une connexion HTTP personnalisé : url, method (POST, PUT ou PATCH) et headers éventuels.'] },
      { title: 'Ajouter l’action', body: ['Ajoutez l’action HTTP sur votre webhook. Vous pouvez définir un corps personnalisé (JSON ou texte) avec des variables ; sinon Webhooky envoie {"source": "webhooky", "data": {…}} avec les champs reçus.'] },
      { title: 'Tester et lire la réponse', body: ['Envoyez un test : le code HTTP et le début de la réponse de l’API cible sont enregistrés dans le journal d’exécution.'] },
    ],
    fields: [
      { name: 'url', help: 'URL HTTPS de destination (obligatoire).' },
      { name: 'method', help: 'POST (par défaut), PUT ou PATCH.' },
      { name: 'headers', help: 'En-têtes optionnels, par exemple Authorization: Bearer …' },
    ],
    example: {
      label: 'Exemple de configuration (valeurs fictives)',
      language: 'json',
      code: `{
  "url": "https://api.example.com/v1/inbound",
  "method": "POST",
  "headers": { "Authorization": "Bearer VOTRE_JETON" }
}`,
    },
    useCases: ['Créer un lead dans un CRM à partir d’un formulaire', 'Alimenter un back-office ou un ERP', 'Dupliquer un événement vers plusieurs systèmes'],
    faq: [
      { id: 'http-https', question: 'Puis-je appeler une URL en HTTP simple ?', answer: 'Non : l’application exige une URL HTTPS et refuse les adresses de réseaux privés, pour protéger les données et l’infrastructure.' },
      { id: 'http-secrets', question: 'Où sont stockés les en-têtes d’authentification ?', answer: 'Dans la connexion, côté serveur, au niveau de votre organisation. Ils ne transitent pas par votre site.' },
      { id: 'http-retry', question: 'Que se passe-t-il si l’API cible est indisponible ?', answer: 'Webhooky fait automatiquement jusqu’à 3 tentatives au total avec un délai croissant (de 2 secondes à 2 minutes). Chaque tentative est visible dans le journal d’exécution.' },
    ],
    related: [
      { href: '/documentation/', label: 'Documentation développeur' },
      { href: '/blog/webhook-symfony/', label: 'Envoyer un webhook depuis Symfony' },
      { href: '/documentation/', label: 'Documentation' },
    ],
  },
  {
    slug: 'wordpress',
    kind: 'source',
    name: 'WordPress',
    title: 'Webhook WordPress : envoyer un formulaire vers e-mail, Slack, SMS | Webhooky',
    description:
      'Connectez un formulaire WordPress à Webhooky par webhook (POST) et déclenchez e-mail Mailjet, Slack, Teams ou SMS. Fonctionne avec les extensions de formulaires qui gèrent les webhooks.',
    h1: 'WordPress + Webhooky : automatisez vos formulaires par webhook',
    intro: [
      'Webhooky ne fournit pas d’extension WordPress dédiée : la connexion se fait par webhook, c’est-à-dire une requête HTTP POST envoyée par votre formulaire vers l’URL Webhooky.',
      'De nombreuses extensions de formulaires proposent une option ou un module « webhook ». Vous pouvez aussi utiliser un petit extrait de code PHP.',
    ],
    steps: [
      { title: 'Créer le webhook dans Webhooky', body: ['Créez un webhook formulaire et copiez son URL (https://webhooky.builders/webhook/form/VOTRE_JETON).'] },
      { title: 'Configurer le formulaire WordPress', body: ['Dans votre extension de formulaires, activez l’envoi par webhook vers cette URL en POST, de préférence au format JSON. Si votre extension ne le propose pas, utilisez l’exemple PHP ci-dessous.'] },
      { title: 'Ajouter les actions', body: ['Dans Webhooky, ajoutez un e-mail Mailjet, une notification Slack ou un SMS sur ce webhook.'] },
      { title: 'Tester', body: ['Soumettez le formulaire et vérifiez le journal d’exécution.'] },
    ],
    example: {
      label: 'PHP (functions.php ou extension maison) — wp_remote_post',
      language: 'php',
      code: `$response = wp_remote_post('https://webhooky.builders/webhook/form/VOTRE_JETON', [
    'headers' => ['Content-Type' => 'application/json', 'Accept' => 'application/json'],
    'body'    => wp_json_encode([
        'name'    => sanitize_text_field($data['name'] ?? ''),
        'email'   => sanitize_email($data['email'] ?? ''),
        'message' => sanitize_textarea_field($data['message'] ?? ''),
    ]),
    'timeout' => 10,
]);`,
    },
    useCases: ['Formulaire de contact → e-mail + Slack', 'Demande de devis → SMS au commercial', 'Agence : mêmes automatisations pour tous les sites clients'],
    faq: [
      { id: 'wp-plugin', question: 'Existe-t-il une extension Webhooky ?', answer: 'Pas à ce jour. Toute solution capable d’envoyer un POST HTTP vers l’URL Webhooky fonctionne.' },
      { id: 'wp-smtp', question: 'Dois-je encore configurer un SMTP sur WordPress ?', answer: 'Pas pour les e-mails envoyés par Webhooky : l’envoi passe par votre connexion Mailjet. Votre site WordPress peut garder sa configuration actuelle pour ses autres e-mails.' },
    ],
    related: [
      { href: '/blog/webhook-wordpress/', label: 'Guide complet : webhook WordPress' },
      { href: '/integrations/mailjet/', label: 'Intégration Mailjet' },
      { href: '/cas-usage/', label: 'Cas d’usage : agences et multi-sites' },
    ],
  },
  {
    slug: 'symfony',
    kind: 'source',
    name: 'Symfony',
    title: 'Webhook Symfony : envoyer des événements avec HttpClient | Webhooky',
    description:
      'Envoyez vos événements Symfony vers Webhooky avec HttpClient (ou Messenger) et déléguez e-mails Mailjet, SMS, Slack et appels HTTP sans multiplier les SDK.',
    h1: 'Symfony + Webhooky : sortez vos intégrations de votre code',
    intro: [
      'Plutôt que d’installer et maintenir un SDK par fournisseur (e-mail, SMS, messagerie), votre application Symfony envoie un événement JSON à Webhooky, qui exécute les actions configurées.',
      'Changer de prestataire devient une modification de configuration, pas un déploiement.',
    ],
    steps: [
      { title: 'Stocker l’URL en variable d’environnement', body: ['Ajoutez WEBHOOKY_URL dans .env.local (jamais dans le dépôt).'] },
      { title: 'Envoyer l’événement', body: ['Utilisez Symfony HttpClient (exemple ci-dessous). Pour ne pas ralentir la requête utilisateur, faites l’appel dans un handler Messenger asynchrone.'] },
      { title: 'Configurer les actions', body: ['Dans Webhooky : Mailjet, SMS, Slack, HTTP… selon vos besoins.'] },
      { title: 'Superviser', body: ['Les journaux d’exécution centralisent les succès et échecs de chaque action.'] },
    ],
    example: {
      label: 'PHP — Symfony HttpClient',
      language: 'php',
      code: `use Symfony\\Contracts\\HttpClient\\HttpClientInterface;

final class WebhookyNotifier
{
    public function __construct(
        private HttpClientInterface $client,
        private string $webhookyUrl, // %env(WEBHOOKY_URL)%
    ) {}

    public function notify(array $payload): void
    {
        $this->client->request('POST', $this->webhookyUrl, [
            'headers' => ['Accept' => 'application/json'],
            'json' => $payload,
            'timeout' => 10,
        ])->getStatusCode(); // déclenche l’envoi et lève une exception en cas d’erreur réseau
    }
}`,
    },
    useCases: ['E-mails transactionnels sans SDK Mailjet', 'Alertes Slack/Teams sur événements métier', 'Fan-out d’un événement vers plusieurs API'],
    faq: [
      { id: 'sf-messenger', question: 'Dois-je utiliser Messenger ?', answer: 'Ce n’est pas obligatoire, mais recommandé en production : l’appel HTTP se fait en arrière-plan et peut être retenté par Messenger en cas d’erreur réseau.' },
      { id: 'sf-402', question: 'Comment gérer un quota atteint ?', answer: 'Webhooky répond HTTP 402 quand le quota d’événements est atteint. Journalisez ce cas côté application pour être alerté.' },
    ],
    related: [
      { href: '/blog/webhook-symfony/', label: 'Guide complet : webhook Symfony' },
      { href: '/integrations/http/', label: 'Action HTTP' },
      { href: '/documentation/', label: 'Documentation développeur' },
    ],
  },
];


function simpleGuide(g: {
  slug: string; integrationId: string; name: string; title: string; description: string; h1: string; intro: string;
  setup: string; fields: { name: string; help: string }[]; useCases: string[]; extraFaq?: FaqItem[]; related: { href: string; label: string }[];
  /** Requête réellement envoyée (builder/src/FormWebhook/IntegrationActionExecutor.php). */
  request: { language: string; code: string }; sending: string[];
}): IntegrationGuide {
  return {
    slug: g.slug,
    integrationId: g.integrationId,
    kind: 'destination',
    name: g.name,
    title: g.title,
    description: g.description,
    h1: g.h1,
    intro: [g.intro, 'Les identifiants restent chiffrés côté serveur dans votre organisation. En cas d’échec, Webhooky fait jusqu’à 3 tentatives au total (nouvelles tentatives après environ 5 puis 10 secondes) et journalise chacune, avec le code HTTP et la réponse du fournisseur.'],
    steps: [
      { title: `Préparer ${g.name}`, body: [g.setup] },
      { title: 'Ajouter la connexion', body: [`Dans votre organisation Webhooky, ajoutez une connexion ${g.name} et renseignez les champs ci-dessous.`] },
      { title: 'Ajouter l’action', body: ['Sur votre webhook, ajoutez l’action et composez le message avec les variables du payload reçu.'] },
      { title: `Ce que Webhooky envoie à ${g.name}`, body: g.sending },
      { title: 'Tester', body: ['Envoyez un test (ou utilisez le mode brouillon) et consultez le journal d’exécution : il affiche les variables envoyées, le destinataire, le code HTTP et la réponse du fournisseur.'] },
    ],
    fields: g.fields,
    example: { label: `Requête envoyée par Webhooky à ${g.name}`, language: g.request.language, code: g.request.code },
    useCases: g.useCases,
    faq: [
      { id: `${g.slug}-cost`, question: `L’intégration ${g.name} est-elle incluse dans le forfait Free ?`, answer: 'Oui, tous les connecteurs sont disponibles dès le forfait Free (100 événements par mois, sans carte bancaire). Chaque action exécutée compte pour un événement.' },
      ...(g.extraFaq ?? []),
    ],
    related: g.related,
  };
}

export const extraGuides: IntegrationGuide[] = [
  simpleGuide({
    slug: 'google-chat', integrationId: 'google_chat', name: 'Google Chat',
    title: 'Webhook Google Chat : notifier un espace automatiquement | Webhooky',
    description: 'Postez automatiquement un message dans un espace Google Chat à chaque formulaire ou événement, via un webhook entrant Google Chat et Webhooky.',
    h1: 'Intégration Google Chat : vos événements dans un espace',
    intro: 'Pour les équipes Google Workspace : chaque webhook reçu par Webhooky peut publier un message dans un espace Google Chat.',
    setup: 'Dans l’espace Google Chat, ouvrez Applications et intégrations → Webhooks, créez un webhook et copiez son URL HTTPS.',
    fields: [{ name: 'webhookUrl', help: 'URL HTTPS du webhook Google Chat.' }],
    useCases: ['Alerte commerciale pour une équipe Google Workspace', 'Suivi des demandes de support', 'Notification d’événements applicatifs'],
    related: [{ href: '/integrations/slack/', label: 'Intégration Slack' }, { href: '/integrations/microsoft-teams/', label: 'Intégration Teams' }],
    request: { language: 'http', code: 'POST <URL du webhook Google Chat>\nContent-Type: application/json\n\n{ "text": "Nouveau contact : Jean Dupont (jean.dupont@example.com)" }' },
    sending: ['Webhooky envoie un POST JSON avec un seul champ text. Le texte est votre modèle de message, rempli avec les variables du payload. Sans modèle, Webhooky envoie « Webhooky — » suivi des champs reçus en JSON.', 'Le message est tronqué à 28 000 caractères. Une réponse autre que 2xx est considérée comme un échec et déclenche une nouvelle tentative.'],
  }),
  simpleGuide({
    slug: 'mattermost', integrationId: 'mattermost', name: 'Mattermost',
    title: 'Webhook Mattermost : notifications d’équipe auto-hébergées | Webhooky',
    description: 'Envoyez vos formulaires et alertes vers un canal Mattermost via un webhook entrant, sans exposer l’URL dans vos sites.',
    h1: 'Intégration Mattermost : alertes dans vos canaux',
    intro: 'Vous utilisez Mattermost, souvent auto-hébergé ? Webhooky publie un message dans le canal de votre choix à chaque événement.',
    setup: 'Dans Mattermost, créez un webhook entrant (Intégrations → Webhooks entrants) pour le canal cible et copiez l’URL HTTPS.',
    fields: [{ name: 'webhookUrl', help: 'URL HTTPS du webhook entrant Mattermost (doit être joignable depuis Internet).' }],
    useCases: ['Notifications internes pour équipes techniques', 'Alertes de formulaires', 'Suivi d’événements produit'],
    extraFaq: [{ id: 'mm-private', question: 'Mon Mattermost est sur un réseau privé, ça marche ?', answer: 'Non : par sécurité (protection SSRF), Webhooky n’appelle pas d’adresses de réseaux privés. L’URL doit être publique et en HTTPS.' }],
    related: [{ href: '/integrations/slack/', label: 'Intégration Slack' }, { href: '/integrations/discord/', label: 'Intégration Discord' }],
    request: { language: 'http', code: 'POST <URL du webhook entrant Mattermost>\nContent-Type: application/json\n\n{ "text": "Nouveau contact : Jean Dupont (jean.dupont@example.com)" }' },
    sending: ['Webhooky envoie un POST JSON avec un champ text, le format standard des webhooks entrants Mattermost. Le texte est votre modèle de message, rempli avec les variables du payload. Sans modèle, Webhooky envoie « Webhooky — » suivi des champs reçus en JSON.', 'Le message est tronqué à 16 000 caractères. L’URL doit être publique et en HTTPS.'],
  }),
  simpleGuide({
    slug: 'vonage-sms', integrationId: 'vonage_sms', name: 'Vonage SMS',
    title: 'Webhook vers SMS Vonage : envoi automatique de SMS | Webhooky',
    description: 'Déclenchez un SMS via l’API Vonage (ex-Nexmo) à chaque formulaire ou événement webhook : clé API, secret et expéditeur, sans code.',
    h1: 'Intégration Vonage : envoyez un SMS à chaque webhook',
    intro: 'Utilisez votre compte Vonage (ex-Nexmo) pour envoyer des SMS de confirmation ou d’alerte depuis Webhooky.',
    setup: 'Dans le tableau de bord Vonage, récupérez votre clé API et votre secret API, et choisissez un expéditeur autorisé.',
    fields: [{ name: 'apiKey', help: 'Clé API Vonage.' }, { name: 'apiSecret', help: 'Secret API Vonage.' }, { name: 'from', help: 'Expéditeur (nom alphanumérique ou numéro).' }],
    useCases: ['Confirmation de rendez-vous', 'Alerte lead urgent', 'Notification d’astreinte'],
    related: [{ href: '/integrations/twilio-sms/', label: 'Intégration Twilio' }, { href: '/integrations/smsfactor/', label: 'Intégration SMSFactor' }],
    request: { language: 'http', code: 'POST https://rest.nexmo.com/sms/json\nContent-Type: application/json\n\n{\n  "api_key": "<apiKey>",\n  "api_secret": "<apiSecret>",\n  "to": "33612345678",\n  "from": "MonSite",\n  "text": "Merci Jean, votre demande est bien reçue."\n}' },
    sending: ['Webhooky appelle l’API SMS de Vonage (rest.nexmo.com/sms/json). Le numéro du destinataire vient d’un champ du formulaire ou d’un numéro par défaut défini dans l’action ; s’il manque, l’action échoue avec un message clair dans le journal.', 'Le texte est tronqué à 1 007 caractères. Le coût de chaque SMS est facturé par Vonage sur votre compte, en plus de l’événement Webhooky.'],
  }),
  simpleGuide({
    slug: 'messagebird-sms', integrationId: 'messagebird_sms', name: 'MessageBird SMS',
    title: 'Webhook vers SMS MessageBird (Bird) : envoi automatique | Webhooky',
    description: 'Envoyez un SMS via MessageBird à chaque formulaire ou événement webhook : clé d’accès et expéditeur, configuration sans code.',
    h1: 'Intégration MessageBird : SMS automatiques depuis vos webhooks',
    intro: 'Connectez votre compte MessageBird (Bird) pour envoyer des SMS déclenchés par vos webhooks.',
    setup: 'Dans votre compte MessageBird, récupérez une clé d’accès (access key) et définissez l’expéditeur (originator).',
    fields: [{ name: 'accessKey', help: 'Clé d’accès MessageBird.' }, { name: 'originator', help: 'Expéditeur (nom ou numéro).' }],
    useCases: ['SMS de confirmation', 'Alerte équipe', 'Relance automatique'],
    related: [{ href: '/integrations/twilio-sms/', label: 'Intégration Twilio' }, { href: '/integrations/vonage-sms/', label: 'Intégration Vonage' }],
    request: { language: 'http', code: 'POST https://rest.messagebird.com/messages\nAuthorization: AccessKey <accessKey>\nContent-Type: application/json\n\n{\n  "recipients": ["+33612345678"],\n  "originator": "MonSite",\n  "body": "Merci Jean, votre demande est bien reçue."\n}' },
    sending: ['Webhooky appelle l’API Messages de MessageBird avec votre clé d’accès dans l’en-tête Authorization. Le numéro du destinataire vient d’un champ du formulaire ou d’un numéro par défaut défini dans l’action ; s’il manque, l’action échoue avec un message clair dans le journal. Les caractères autres que les chiffres et le + sont retirés du numéro.', 'Le texte est tronqué à 1 530 caractères. Le coût des SMS est facturé par MessageBird (Bird) sur votre compte.'],
  }),
  simpleGuide({
    slug: 'smsfactor', integrationId: 'smsfactor_sms', name: 'SMSFactor',
    title: 'Webhook vers SMS SMSFactor : SMS pro français automatiques | Webhooky',
    description: 'Envoyez des SMS professionnels via SMSFactor (opérateur français) à chaque formulaire ou événement webhook, avec Webhooky.',
    h1: 'Intégration SMSFactor : SMS professionnels made in France',
    intro: 'SMSFactor est un fournisseur SMS français. Webhooky l’utilise pour envoyer vos SMS de confirmation, de rappel ou d’alerte.',
    setup: 'Dans votre espace SMSFactor (rubrique Développeurs), générez un jeton API et vérifiez vos crédits SMS.',
    fields: [{ name: 'apiToken', help: 'Jeton API SMSFactor.' }, { name: 'sender', help: 'Expéditeur (11 caractères alphanumériques max ou numéro).' }],
    useCases: ['Rappel de rendez-vous', 'Confirmation de commande', 'Alerte interne'],
    related: [{ href: '/integrations/twilio-sms/', label: 'Intégration Twilio' }, { href: '/integrations/vonage-sms/', label: 'Intégration Vonage' }],
    request: { language: 'http', code: 'POST https://api.smsfactor.com/send\nAuthorization: Bearer <apiToken>\nContent-Type: application/json\n\n{\n  "sms": {\n    "message": { "text": "Merci Jean, votre demande est bien reçue.", "sender": "MonSite" },\n    "recipients": { "gsm": [{ "value": "33612345678" }] }\n  }\n}' },
    sending: ['Webhooky appelle l’API d’envoi de SMSFactor (api.smsfactor.com/send) avec votre jeton en Bearer. Le numéro du destinataire vient d’un champ du formulaire ou d’un numéro par défaut défini dans l’action ; s’il manque, l’action échoue avec un message clair dans le journal. Seuls les chiffres du numéro sont conservés.', 'Le texte est tronqué à 1 530 caractères. Les crédits SMS sont décomptés de votre compte SMSFactor.'],
  }),
  simpleGuide({
    slug: 'pushover', integrationId: 'pushover', name: 'Pushover',
    title: 'Webhook Pushover : notifications push sur mobile | Webhooky',
    description: 'Recevez une notification push sur votre téléphone (Pushover) à chaque formulaire, commande ou alerte reçue par webhook.',
    h1: 'Intégration Pushover : notifications push instantanées',
    intro: 'Pushover envoie des notifications push sur iOS, Android et ordinateur. Idéal pour un freelance qui veut être alerté immédiatement.',
    setup: 'Sur pushover.net, notez votre clé utilisateur et créez une application pour obtenir son jeton.',
    fields: [{ name: 'appToken', help: 'Jeton de l’application Pushover.' }, { name: 'userKey', help: 'Clé utilisateur (ou de groupe) Pushover.' }],
    useCases: ['Alerte mobile pour chaque demande de contact', 'Surveillance d’un service', 'Notification de paiement'],
    related: [{ href: '/integrations/telegram/', label: 'Intégration Telegram' }, { href: '/integrations/slack/', label: 'Intégration Slack' }],
    request: { language: 'http', code: 'POST https://api.pushover.net/1/messages.json\nContent-Type: application/x-www-form-urlencoded\n\ntoken=<appToken>&user=<userKey>&message=Nouveau+contact+%3A+Jean+Dupont' },
    sending: ['Webhooky appelle l’API Messages de Pushover avec le jeton de l’application, la clé utilisateur (ou de groupe) et le message. Le texte est votre modèle de message, rempli avec les variables du payload. Sans modèle, Webhooky envoie « Webhooky — » suivi des champs reçus en JSON.', 'Le message est tronqué à 1 024 caractères, la limite de Pushover.'],
  }),
  simpleGuide({
    slug: 'pacflow', integrationId: 'pacflow', name: 'Pacflow',
    title: 'Intégration Pacflow : relayer vos événements par webhook | Webhooky',
    description: 'Relayez les données reçues par vos webhooks Webhooky vers un endpoint Pacflow pour alimenter vos flux métier.',
    h1: 'Intégration Pacflow : alimentez vos flux métier',
    intro: 'L’action Pacflow transmet les variables (ou les champs reçus) vers votre endpoint webhook Pacflow, en JSON.',
    setup: 'Dans Pacflow, récupérez l’URL HTTPS du webhook qui doit recevoir les données.',
    fields: [{ name: 'webhookUrl', help: 'URL HTTPS du webhook Pacflow.' }],
    useCases: ['Transmettre un formulaire à un flux Pacflow', 'Combiner Pacflow et e-mail sur le même webhook'],
    related: [{ href: '/integrations/http/', label: 'Action HTTP' }],
    request: { language: 'http', code: 'POST <URL du webhook Pacflow>\nContent-Type: application/json\n\n{\n  "name": "Jean Dupont",\n  "email": "jean.dupont@example.com",\n  "message": "Bonjour, je souhaite un devis."\n}' },
    sending: ['Contrairement aux messageries, l’action Pacflow n’envoie pas un texte : elle transmet un objet JSON. Si vous avez défini un mappage de variables, seules ces variables sont envoyées ; sinon, tous les champs reçus sont transmis tels quels.', 'Une réponse autre que 2xx est considérée comme un échec et déclenche une nouvelle tentative.'],
  }),
];

export const SAMPLE_INTEGRATION_PAYLOAD = SAMPLE_PAYLOAD;

export const integrationGuides: IntegrationGuide[] = [...baseGuides, ...extraGuides];

/** Réponse directe affichée en tête de chaque page intégration (factuelle, sans chiffre inventé). */
export const INTEGRATION_FREE_PLAN_ANSWER =
  'Le forfait Free est à 0 €, sans carte bancaire (100 événements par mois, toutes les intégrations incluses) ; chaque exécution est journalisée, avec jusqu’à 3 tentatives automatiques au total en cas d’échec.';

export const integrationDirectAnswers: Record<string, string> = {
  'slack': 'Oui, Webhooky publie vos formulaires et événements dans un canal Slack via un webhook entrant Slack, sans code.',
  'discord': 'Oui, Webhooky poste vos formulaires et événements dans un salon Discord via l’URL de webhook du salon, sans code.',
  'microsoft-teams': 'Oui, Webhooky envoie un message dans un canal Microsoft Teams via une URL de webhook entrant, sans code (vérifiez que cette URL accepte un message JSON simple dans votre locataire).',
  'twilio-sms': 'Oui, Webhooky envoie un SMS via votre compte Twilio à chaque formulaire ou événement reçu, sans code : il suffit de l’Account SID, de l’Auth Token et d’un numéro expéditeur.',
  'telegram': 'Oui, Webhooky vous envoie un message Telegram via votre bot (jeton @BotFather et chat ID) à chaque formulaire ou événement reçu, sans code.',
  'http': 'Oui, l’action HTTP de Webhooky relaie chaque webhook reçu vers n’importe quelle API HTTPS (POST, PUT ou PATCH, en-têtes configurables), sans code.',
  'wordpress': 'Oui, un formulaire WordPress peut déclencher Webhooky : votre extension de formulaires (ou un court extrait PHP) envoie un POST vers l’URL de votre webhook, sans extension Webhooky à installer. Webhooky exécute ensuite les actions choisies (e-mail Mailjet, Slack, Teams, SMS…).',
  'symfony': 'Oui, votre application Symfony envoie un événement JSON à Webhooky avec HttpClient (ou Messenger), et Webhooky exécute les e-mails Mailjet, SMS, messages Slack ou appels HTTP configurés, sans un SDK par fournisseur.',
  'google-chat': 'Oui, Webhooky publie vos formulaires et événements dans un espace Google Chat via un webhook Google Chat, sans code.',
  'mattermost': 'Oui, Webhooky publie vos formulaires et événements dans un canal Mattermost via un webhook entrant, sans code, à condition que l’URL soit publique et en HTTPS.',
  'vonage-sms': 'Oui, Webhooky envoie un SMS via votre compte Vonage (ex-Nexmo) à chaque formulaire ou événement reçu, avec votre clé API, votre secret et un expéditeur, sans code.',
  'messagebird-sms': 'Oui, Webhooky envoie un SMS via MessageBird (Bird) à chaque formulaire ou événement reçu, avec votre clé d’accès et un expéditeur, sans code.',
  'smsfactor': 'Oui, Webhooky envoie des SMS via SMSFactor, fournisseur français, à chaque formulaire ou événement reçu, avec votre jeton API, sans code.',
  'pushover': 'Oui, Webhooky vous envoie une notification push Pushover (iOS, Android, ordinateur) à chaque formulaire ou événement reçu, sans code.',
  'pacflow': 'Oui, Webhooky transmet en JSON les données reçues par vos webhooks vers votre endpoint webhook Pacflow, sans code.',
};

/** Date de mise à jour affichée sur les pages intégrations et comparatifs. */
export const CONTENT_UPDATED_AT = { iso: '2026-10-21', label: '21 octobre 2026' };
