<?php

declare(strict_types=1);

namespace App\FormWebhook;

interface FormWebhookSpamIpRateGateInterface
{
    public function isAllowed(?string $clientIp, int $webhookId): bool;
}