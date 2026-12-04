<?php

declare(strict_types=1);

namespace App\FormWebhook;

use Symfony\Component\RateLimiter\RateLimiterFactory;

/**
 * Limite stricte : 5 soumissions / 10 min / couple IP + webhook.
 */
final class FormWebhookSpamIpRateGate implements FormWebhookSpamIpRateGateInterface
{
    public function __construct(
        private readonly RateLimiterFactory $webhookSpamPerIpLimiter,
    ) {
    }

    public function isAllowed(?string $clientIp, int $webhookId): bool
    {
        $key = ($clientIp ?: 'unknown').':'.$webhookId;
        $limiter = $this->webhookSpamPerIpLimiter->create($key);

        return $limiter->consume(1)->isAccepted();
    }
}