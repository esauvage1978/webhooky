<?php

declare(strict_types=1);

namespace App\FormWebhook;

final class SpamDetectionResult
{
    /**
     * @param list<string> $reasons
     */
    public function __construct(
        private readonly bool $spam,
        private readonly array $reasons = [],
        private readonly int $score = 0,
    ) {
    }

    public function isSpam(): bool
    {
        return $this->spam;
    }

    /**
     * @return list<string>
     */
    public function getReasons(): array
    {
        return $this->reasons;
    }

    public function getScore(): int
    {
        return $this->score;
    }

    public static function clean(): self
    {
        return new self(false, [], 0);
    }

    /**
     * @param list<string> $reasons
     */
    public static function blocked(array $reasons): self
    {
        return new self(true, $reasons, 0);
    }
}