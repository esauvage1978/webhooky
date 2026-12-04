<?php

declare(strict_types=1);

namespace App\FormWebhook;

use App\Entity\FormWebhookLog;
use App\Entity\Organization;
use App\Entity\OrganizationSpamBlocklist;
use App\Repository\OrganizationSpamBlocklistRepository;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Marque un journal comme spam et alimente la liste noire organisation.
 */
final class FormWebhookSpamEnforcementService
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly OrganizationSpamBlocklistRepository $blocklistRepository,
        private readonly SpamPayloadInspector $payloadInspector,
    ) {
    }

    /**
     * @param list<string> $reasons
     */
    public function markLogAsSpam(FormWebhookLog $log, array $reasons = []): void
    {
        if ($log->getStatus() !== FormWebhookLogStatus::SPAM) {
            $log->setStatus(FormWebhookLogStatus::SPAM);
        }
        if ($reasons !== []) {
            $log->setErrorDetail($this->encodeReasons($reasons));
        } elseif ($log->getErrorDetail() === null || $log->getErrorDetail() === '') {
            $log->setErrorDetail('spam:signalement');
        }
        $log->setQuotaUnitsConsumed(0);
        $this->entityManager->flush();

        $org = $log->getFormWebhook()?->getOrganization();
        if ($org instanceof Organization) {
            $this->addBlocklistEntriesFromLog($org, $log);
        }
    }

    public function addBlocklistEntriesFromLog(Organization $organization, FormWebhookLog $log): void
    {
        $parsed = $log->getParsedInput() ?? [];
        $email = $this->payloadInspector->extractEmail($parsed);
        $ip = $log->getClientIp();
        $domains = $this->payloadInspector->extractTrackableDomains($parsed, $email);

        if ($email !== null && $email !== '') {
            $this->ensureBlocklistEntry($organization, OrganizationSpamBlocklistType::EMAIL, $email, $log);
        }
        if ($ip !== null && trim($ip) !== '') {
            $this->ensureBlocklistEntry($organization, OrganizationSpamBlocklistType::IP, mb_strtolower(trim($ip)), $log);
        }
        foreach ($domains as $domain) {
            $this->ensureBlocklistEntry($organization, OrganizationSpamBlocklistType::DOMAIN, $domain, $log);
        }
    }

    private function ensureBlocklistEntry(
        Organization $organization,
        string $type,
        string $value,
        FormWebhookLog $sourceLog,
    ): void {
        $value = mb_strtolower(trim($value));
        if ($value === '') {
            return;
        }
        if ($this->blocklistRepository->findOneByOrgTypeValue($organization, $type, $value) instanceof OrganizationSpamBlocklist) {
            return;
        }
        $entry = new OrganizationSpamBlocklist();
        $entry->setOrganization($organization);
        $entry->setType($type);
        $entry->setValue($value);
        $entry->setSourceLog($sourceLog);
        $this->entityManager->persist($entry);
        $this->entityManager->flush();
    }

    /**
     * @param list<string> $reasons
     */
    public function encodeReasons(array $reasons): string
    {
        return 'spam:'.implode(',', $reasons);
    }
}