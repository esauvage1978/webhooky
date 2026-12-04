<?php

declare(strict_types=1);

namespace App\Tests\FormWebhook;

use App\Entity\FormWebhook;
use App\Entity\Organization;
use App\FormWebhook\FormWebhookSpamDetector;
use App\FormWebhook\FormWebhookSpamIpRateGateInterface;
use App\FormWebhook\SpamPayloadInspector;
use App\FormWebhook\OrganizationSpamBlocklistCheckerInterface;
use PHPUnit\Framework\TestCase;
final class FormWebhookSpamDetectorTest extends TestCase
{
    private function detector(bool $blocklistHit = false, bool $rateAccepted = true): FormWebhookSpamDetector
    {
        $repo = $this->createMock(OrganizationSpamBlocklistCheckerInterface::class);
        $repo->method('isBlocked')->willReturn($blocklistHit);

        $gate = $this->createMock(FormWebhookSpamIpRateGateInterface::class);
        $gate->method('isAllowed')->willReturn($rateAccepted);

        return new FormWebhookSpamDetector($repo, new SpamPayloadInspector(), $gate);
    }

    private function org(): Organization
    {
        $o = new Organization();
        $ref = new \ReflectionProperty(Organization::class, 'id');
        $ref->setAccessible(true);
        $ref->setValue($o, 42);

        return $o;
    }

    private function webhook(): FormWebhook
    {
        $w = new FormWebhook();
        $ref = new \ReflectionProperty(FormWebhook::class, 'id');
        $ref->setAccessible(true);
        $ref->setValue($w, 9);

        return $w;
    }

    public function testExampleSpamPayloadIsBlocked(): void
    {
        $parsed = [
            'name' => 'Olivia Johnson',
            'email' => 'mikesmunchies8@gmail.com',
            'company' => 'https://vicecitybet.net',
            'objet' => 'general',
            'message' => "You've won >> claim your prize now at vicecitybet.net",
        ];

        $result = $this->detector()->analyze($this->org(), $this->webhook(), $parsed, '203.0.113.7', 9);

        self::assertTrue($result->isSpam());
        self::assertNotSame([], $result->getReasons());
    }

    public function testLegitMessageWithUrlInBodyIsNotSpam(): void
    {
        $parsed = [
            'name' => 'Marie Dupont',
            'email' => 'marie.dupont@example.com',
            'company' => 'Acme SARL',
            'message' => 'Bonjour, voici notre site : https://example.com/contact — merci.',
        ];

        $result = $this->detector()->analyze($this->org(), $this->webhook(), $parsed, '198.51.100.2', 9);

        self::assertFalse($result->isSpam());
    }

    public function testHoneypotBlocks(): void
    {
        $parsed = ['email' => 'a@b.com', 'website' => 'http://spam.test'];

        $result = $this->detector()->analyze($this->org(), $this->webhook(), $parsed, '1.2.3.4', 9);

        self::assertTrue($result->isSpam());
        self::assertContains('honeypot_rempli', $result->getReasons());
    }

    public function testCompanyFieldIsNotHoneypot(): void
    {
        $parsed = ['email' => 'a@b.com', 'company' => 'Webhooky SAS'];

        $result = $this->detector()->analyze($this->org(), $this->webhook(), $parsed, '1.2.3.4', 9);

        self::assertFalse($result->isSpam());
    }

    public function testBlocklistAlwaysBlocks(): void
    {
        $parsed = ['email' => 'nice@example.com', 'message' => 'Hello'];

        $result = $this->detector(blocklistHit: true)->analyze($this->org(), $this->webhook(), $parsed, '9.9.9.9', 9);

        self::assertTrue($result->isSpam());
        self::assertContains('liste_noire_organisation', $result->getReasons());
    }

    public function testRateLimitMarksSpamWithoutSeparateHttpCode(): void
    {
        $parsed = ['email' => 'nice@example.com', 'message' => 'Hello'];

        $result = $this->detector(rateAccepted: false)->analyze($this->org(), $this->webhook(), $parsed, '9.9.9.9', 9);

        self::assertTrue($result->isSpam());
        self::assertContains('limite_ip_webhook', $result->getReasons());
    }

    public function testFastSubmitWithFormReadyAt(): void
    {
        $nowMs = (int) round(microtime(true) * 1000);
        $parsed = [
            'email' => 'a@b.com',
            'message' => 'Coucou',
            'form_ready_at' => (string) ($nowMs - 500),
        ];

        $result = $this->detector()->analyze($this->org(), $this->webhook(), $parsed, '1.2.3.4', 9);

        self::assertTrue($result->isSpam());
        self::assertContains('soumission_trop_rapide', $result->getReasons());
    }
}