<?php

declare(strict_types=1);

namespace App\Tests\FormWebhook;

use App\FormWebhook\SpamPayloadInspector;
use PHPUnit\Framework\TestCase;

final class SpamPayloadInspectorTest extends TestCase
{
    private SpamPayloadInspector $inspector;

    protected function setUp(): void
    {
        $this->inspector = new SpamPayloadInspector();
    }

    public function testExtractEmailAndNonFreeDomains(): void
    {
        $email = $this->inspector->extractEmail(['mail' => 'User@Brand.Co']);
        self::assertSame('user@brand.co', $email);
        $domains = $this->inspector->extractTrackableDomains(
            ['message' => 'See https://vicecitybet.net/promo'],
            $email,
        );
        self::assertContains('vicecitybet.net', $domains);
        self::assertNotContains('gmail.com', $this->inspector->extractTrackableDomains([], 'x@gmail.com'));
    }
}