<?php

declare(strict_types=1);

namespace App\Tests\FormWebhook;

use App\FormWebhook\FormWebhookLogStatus;
use PHPUnit\Framework\TestCase;

final class FormWebhookLogStatusTest extends TestCase
{
    public function testSpamIsNotFailure(): void
    {
        self::assertFalse(FormWebhookLogStatus::isFailure(FormWebhookLogStatus::SPAM));
        self::assertContains(FormWebhookLogStatus::SPAM, FormWebhookLogStatus::all());
    }
}