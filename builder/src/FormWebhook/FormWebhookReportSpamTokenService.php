<?php

declare(strict_types=1);

namespace App\FormWebhook;

use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class FormWebhookReportSpamTokenService
{
    private const TTL_SECONDS = 90 * 24 * 3600;

    public function __construct(
        private readonly string $appSecret,
        private readonly UrlGeneratorInterface $urlGenerator,
    ) {
    }

    public function mint(int $logId, int $organizationId): string
    {
        $exp = time() + self::TTL_SECONDS;
        $payload = $logId.'|'.$organizationId.'|'.$exp;
        $sig = hash_hmac('sha256', $payload, $this->appSecret, true);

        return $this->base64UrlEncode($payload).'.'.$this->base64UrlEncode($sig);
    }

    public function buildReportUrl(int $logId, int $organizationId): string
    {
        $token = $this->mint($logId, $organizationId);

        return $this->urlGenerator->generate(
            'form_webhook_report_spam',
            ['token' => $token],
            UrlGeneratorInterface::ABSOLUTE_URL,
        );
    }

    /**
     * @return array{logId: int, organizationId: int, exp: int}|null
     */
    public function verify(string $token): ?array
    {
        $parts = explode('.', $token, 2);
        if (\count($parts) !== 2) {
            return null;
        }
        $payload = $this->base64UrlDecode($parts[0]);
        $sig = $this->base64UrlDecode($parts[1]);
        if ($payload === null || $sig === null) {
            return null;
        }
        $expected = hash_hmac('sha256', $payload, $this->appSecret, true);
        if (!hash_equals($expected, $sig)) {
            return null;
        }
        $chunks = explode('|', $payload, 3);
        if (\count($chunks) !== 3) {
            return null;
        }
        $exp = (int) $chunks[2];
        if ($exp < time()) {
            return null;
        }

        return [
            'logId' => (int) $chunks[0],
            'organizationId' => (int) $chunks[1],
            'exp' => $exp,
        ];
    }

    private function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $data): ?string
    {
        $pad = 4 - (\strlen($data) % 4);
        if ($pad < 4) {
            $data .= str_repeat('=', $pad);
        }
        $raw = base64_decode(strtr($data, '-_', '+/'), true);

        return $raw === false ? null : $raw;
    }
}