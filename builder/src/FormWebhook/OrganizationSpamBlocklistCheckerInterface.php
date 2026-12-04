<?php

declare(strict_types=1);

namespace App\FormWebhook;

use App\Entity\Organization;

interface OrganizationSpamBlocklistCheckerInterface
{
    /**
     * @param list<string> $domains
     */
    public function isBlocked(Organization $organization, ?string $email, ?string $ip, array $domains): bool;
}