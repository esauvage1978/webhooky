<?php

declare(strict_types=1);

namespace App\FormWebhook;

final class OrganizationSpamBlocklistType
{
    public const EMAIL = 'email';

    public const IP = 'ip';

    public const DOMAIN = 'domain';

    /**
     * @return list<string>
     */
    public static function all(): array
    {
        return [self::EMAIL, self::IP, self::DOMAIN];
    }
}