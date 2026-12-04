<?php

declare(strict_types=1);

namespace App\FormWebhook;

use App\Entity\FormWebhook;
use App\Entity\Organization;
/**
 * Détection heuristique anti-spam (score + règles bloquantes).
 */
final class FormWebhookSpamDetector
{
    private const SCORE_THRESHOLD = 50;

    private const SCORE_IDENTITY_URL = 55;

    private const SCORE_KEYWORD_HIT = 30;

    private const SCORE_LINK_IN_MESSAGE = 12;

    public function __construct(
        private readonly OrganizationSpamBlocklistCheckerInterface $blocklistChecker,
        private readonly SpamPayloadInspector $payloadInspector,
        private readonly FormWebhookSpamIpRateGateInterface $spamIpRateGate,
    ) {
    }

    /**
     * @param array<string, string> $parsed
     */
    public function analyze(
        ?Organization $organization,
        FormWebhook $webhook,
        array $parsed,
        ?string $clientIp,
        int $webhookId,
    ): SpamDetectionResult {
        $reasons = [];
        $score = 0;

        if ($this->payloadInspector->isHoneypotTripped($parsed)) {
            $reasons[] = 'honeypot_rempli';
        }

        $nowMs = (int) round(microtime(true) * 1000);
        if ($this->payloadInspector->isTooFastSubmit($parsed, $nowMs)) {
            $reasons[] = 'soumission_trop_rapide';
        }

        if ($reasons !== []) {
            return SpamDetectionResult::blocked($reasons);
        }

        $email = $this->payloadInspector->extractEmail($parsed);
        $domains = $organization instanceof Organization
            ? $this->payloadInspector->extractTrackableDomains($parsed, $email)
            : [];

        if ($organization instanceof Organization
            && $this->blocklistChecker->isBlocked($organization, $email, $clientIp, $domains)) {
            return SpamDetectionResult::blocked(['liste_noire_organisation']);
        }

        if (!$this->spamIpRateGate->isAllowed($clientIp, $webhookId)) {
            return SpamDetectionResult::blocked(['limite_ip_webhook']);
        }

        if ($this->payloadInspector->hasUrlInIdentityField($parsed)) {
            $score += self::SCORE_IDENTITY_URL;
            $reasons[] = 'url_champ_identite';
        }

        $keywordHits = $this->payloadInspector->countSpamKeywordHits($parsed);
        if ($keywordHits > 0) {
            $score += self::SCORE_KEYWORD_HIT * $keywordHits;
            $reasons[] = 'mots_cles_spam:'.$keywordHits;
        }

        $linkHits = $this->payloadInspector->countLinksInMessage($parsed);
        if ($linkHits > 0) {
            $score += self::SCORE_LINK_IN_MESSAGE * $linkHits;
            $reasons[] = 'liens_message:'.$linkHits;
        }

        if ($score >= self::SCORE_THRESHOLD) {
            return new SpamDetectionResult(true, $reasons, $score);
        }

        return new SpamDetectionResult(false, [], $score);
    }
}