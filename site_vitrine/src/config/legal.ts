/**
 * Identité légale de l’éditeur SAUVTEK EURL.
 * (override possible via PUBLIC_LEGAL_*).
 *
 * Validation juridique externe recommandée avant commercialisation.
 */
export interface LegalConfig {
  publisherName: string;
  legalForm: string;
  capital: string;
  address: string;
  siren: string;
  siret: string;
  rcs: string;
  ape: string;
  vatNumber: string;
  phone: string;
  publicationDirector: string;
  hostName: string;
  hostAddress: string;
  hostPhone: string;
  hostWebsite: string;
  contactEmail: string;
  securityEmail: string;
  lastUpdated: string;
  governingLaw: string;
  jurisdiction: string;
}

function env(key: string): string {
  const v = import.meta.env[key];
  return typeof v === 'string' ? v.trim() : '';
}

function envOr(key: string, fallback: string): string {
  return env(key) || fallback;
}

/** Site de l’éditeur, utilisé dans le pied de page et le JSON-LD. */
export const SAUVTEK_URL = 'https://sauvtek.com';

export const legalConfig: LegalConfig = {
  publisherName: envOr('PUBLIC_LEGAL_PUBLISHER_NAME', 'SAUVTEK EURL'),
  legalForm: envOr('PUBLIC_LEGAL_FORM', 'EURL'),
  capital: env('PUBLIC_LEGAL_CAPITAL'),
  address: envOr('PUBLIC_LEGAL_ADDRESS', '10 rue des acacias, 59193 Erquinghem-Lys'),
  siren: envOr('PUBLIC_LEGAL_SIREN', '133 473 710'),
  siret: envOr('PUBLIC_LEGAL_SIRET', '133 473 710 00019'),
  rcs: envOr('PUBLIC_LEGAL_RCS', 'Lille Métropole'),
  ape: envOr('PUBLIC_LEGAL_APE', '6201Z'),
  vatNumber: envOr('PUBLIC_LEGAL_VAT', 'FR01133473710'),
  phone: envOr('PUBLIC_LEGAL_PHONE', '06 09 92 49 45'),
  publicationDirector: envOr('PUBLIC_LEGAL_PUBLICATION_DIRECTOR', 'Emmanuel Sauvage'),
  hostName: envOr('PUBLIC_LEGAL_HOST_NAME', 'o2switch'),
  hostAddress: envOr(
    'PUBLIC_LEGAL_HOST_ADDRESS',
    '222-224 Boulevard Gustave Flaubert, 63000 Clermont-Ferrand, France',
  ),
  hostPhone: envOr('PUBLIC_LEGAL_HOST_PHONE', '04 44 44 60 40'),
  hostWebsite: envOr('PUBLIC_LEGAL_HOST_WEBSITE', 'https://www.o2switch.fr'),
  contactEmail: envOr('PUBLIC_LEGAL_CONTACT_EMAIL', 'contact@sauvtek.com'),
  securityEmail: envOr('PUBLIC_LEGAL_SECURITY_EMAIL', 'contact@sauvtek.com'),
  lastUpdated: envOr('PUBLIC_LEGAL_LAST_UPDATED', '06/12/2026'),
  governingLaw: envOr('PUBLIC_LEGAL_GOVERNING_LAW', 'Droit français'),
  jurisdiction: env('PUBLIC_LEGAL_JURISDICTION'),
};

/** Champs obligatoires pour une publication « mentions légales » complète (France). */
export const REQUIRED_LEGAL_FIELDS: (keyof LegalConfig)[] = [
  'publisherName',
  'legalForm',
  'address',
  'publicationDirector',
  'hostName',
  'hostAddress',
];

export function missingLegalFields(config: LegalConfig = legalConfig): (keyof LegalConfig)[] {
  return REQUIRED_LEGAL_FIELDS.filter((key) => !config[key]);
}

export function isLegalIdentityComplete(config: LegalConfig = legalConfig): boolean {
  return missingLegalFields(config).length === 0;
}

export function legalPhoneHref(phone: string = legalConfig.phone): string {
  return `+33${phone.replace(/\s/g, '').replace(/^0/, '')}`;
}

/**
 * Organisation schema.org de l’éditeur, à fusionner dans les blocs WebSite / Article / ContactPage.
 */
export function legalOrganizationJsonLd(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    legalName: legalConfig.publisherName,
    address: legalConfig.address,
    vatID: legalConfig.vatNumber,
    taxID: legalConfig.siret.replace(/\s/g, ''),
    email: legalConfig.contactEmail,
    telephone: legalPhoneHref(),
    sameAs: [SAUVTEK_URL],
  };
  return { ...org, ...overrides };
}

export const LEGAL_DISCLAIMER =
  'Les textes juridiques de ce site sont fournis à titre informatif et technique. Une validation par un professionnel du droit reste nécessaire avant toute utilisation commerciale définitive.';

export const subprocessors = [
  {
    name: 'Stripe',
    purpose: 'Paiement des abonnements (lorsque activé)',
    region: 'UE / selon configuration Stripe',
  },
  {
    name: 'Mailjet',
    purpose: 'Envoi d’e-mails transactionnels de la plateforme et connecteur client',
    region: 'Selon contrat Mailjet',
  },
  {
    name: 'Google Analytics',
    purpose: 'Mesure d’audience du site vitrine (uniquement après consentement)',
    region: 'Selon configuration Google',
  },
  {
    name: 'o2switch',
    purpose: 'Hébergement du site vitrine et de l’infrastructure associée',
    region: 'France (UE)',
  },
] as const;
