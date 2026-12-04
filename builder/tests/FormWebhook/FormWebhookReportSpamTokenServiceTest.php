<?php

declare(strict_types=1);

namespace App\Tests\FormWebhook;

use App\FormWebhook\FormWebhookReportSpamTokenService;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class FormWebhookReportSpamTokenServiceTest extends TestCase
{
    private FormWebhookReportSpamTokenService $service;

    protected function setUp(): void
    {
        $router = $this->createMock(UrlGeneratorInterface::class);
        $router->method('generate')->willReturnCallback(
            static fn (string $name, array $params, int $ref) => 'https://app.test/webhook/report-spam/'.$params['token'],
        );
        $this->service = new FormWebhookReportSpamTokenService('test-secret-for-hmac', $router);
    }

    public function testMintAndVerifyRoundTrip(): void
    {
        $token = $this->service->mint(100, 7);
        $claims = $this->service->verify($token);

        self::assertNotNull($claims);
        self::assertSame(100, $claims['logId']);
        self::assertSame(7, $claims['organizationId']);
        self::assertGreaterThan(time(), $claims['exp']);
    }

    public function testTamperedTokenRejected(): void
    {
        $token = $this->service->mint(1, 2);
        $claims = $this->service->verify($token.'x');
        self::assertNull($claims);
    }

    public function testBuildReportUrlUsesRouter(): void
    {
        $url = $this->service->buildReportUrl(55, 3);
        self::assertStringContainsString('https://app.test/webhook/report-spam/', $url);
    }
}