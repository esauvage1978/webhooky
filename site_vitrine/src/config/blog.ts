/** Articles publiés du blog (métadonnées utilisées par l’index, le schéma Article et le maillage). */
export interface BlogPost {
  slug: string;
  title: string;
  /** Titre SEO (<title>). */
  seoTitle: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  pillar: 'Comprendre les webhooks' | 'Brancher des formulaires' | 'Comparer et décider';
}

export const BLOG_AUTHOR = 'Emmanuel Sauvage';

export const blogPosts: BlogPost[] = [
  {
    slug: 'qu-est-ce-qu-un-webhook',
    title: 'Qu’est-ce qu’un webhook ? Définition, fonctionnement et exemples',
    seoTitle: 'Qu’est-ce qu’un webhook ? Définition simple et exemples | Webhooky',
    description:
      'Définition d’un webhook, différence avec une API, fonctionnement pas à pas, exemples concrets (formulaire, paiement, notification) et bonnes pratiques de sécurité.',
    datePublished: '2026-10-12',
    pillar: 'Comprendre les webhooks',
  },
  {
    slug: 'webhook-vs-zapier',
    title: 'Webhook ou Zapier : que choisir pour automatiser vos formulaires ?',
    seoTitle: 'Webhook vs Zapier : différences et quand choisir l’un ou l’autre | Webhooky',
    description:
      'Webhook natif, Zapier ou service de webhooks dédié : comparaison honnête des approches pour automatiser formulaires et événements, avec critères de choix.',
    datePublished: '2026-10-12',
    pillar: 'Comparer et décider',
  },
  {
    slug: 'webhook-formulaire-html',
    title: 'Envoyer un formulaire HTML vers un webhook (sans backend)',
    seoTitle: 'Webhook formulaire HTML : envoyer un formulaire sans backend | Webhooky',
    description:
      'Tutoriel : brancher un formulaire HTML sur un webhook en POST classique ou en JSON avec fetch, gérer la réponse, éviter le spam et recevoir un e-mail.',
    datePublished: '2026-10-12',
    pillar: 'Brancher des formulaires',
  },
  {
    slug: 'webhook-wordpress',
    title: 'Webhook WordPress : envoyer vos formulaires vers e-mail, Slack ou SMS',
    seoTitle: 'Webhook WordPress : formulaires vers e-mail, Slack ou SMS | Webhooky',
    description:
      'Comment envoyer les soumissions d’un formulaire WordPress vers un webhook : extension de formulaires, hook PHP avec wp_remote_post, sécurité et tests.',
    datePublished: '2026-10-12',
    pillar: 'Brancher des formulaires',
  },
  {
    slug: 'webhook-symfony',
    title: 'Webhook Symfony : envoyer et recevoir des webhooks proprement',
    seoTitle: 'Webhook Symfony : envoyer avec HttpClient, recevoir avec un contrôleur | Webhooky',
    description:
      'Guide Symfony : envoyer un webhook avec HttpClient et Messenger, recevoir et vérifier un webhook entrant, composant Webhook/RemoteEvent, et bonnes pratiques.',
    datePublished: '2026-10-12',
    pillar: 'Brancher des formulaires',
  },
];
