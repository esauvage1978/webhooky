<?php

declare(strict_types=1);

namespace App\FormWebhook;

/**
 * Extraction e-mail / domaines utiles pour le filtrage et la liste noire.
 */
final class SpamPayloadInspector
{
    /** @var list<string> */
    private const EMAIL_KEYS = ['email', 'mail', 'e-mail', 'courriel', 'email_address'];

    /** @var list<string> */
    private const NAME_LIKE_KEYS = [
        'name', 'nom', 'company', 'societe', 'société', 'firstname', 'lastname', 'prenom', 'prénom',
    ];

    /** @var list<string> */
    private const HONEYPOT_KEYS = ['website', '_hp', 'hp_field'];

    private const MESSAGE_KEYS = ['message', 'msg', 'body', 'comment', 'commentaire', 'content'];

    /**
     * @param array<string, string> $flat
     */
    public function extractEmail(array $flat): ?string
    {
        foreach ($flat as $key => $value) {
            $k = $this->normalizeKey((string) $key);
            if (\in_array($k, self::EMAIL_KEYS, true) && trim($value) !== '') {
                $email = mb_strtolower(trim($value));
                if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    return $email;
                }
            }
        }

        foreach ($flat as $value) {
            if (preg_match('/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/i', $value, $m)) {
                return mb_strtolower($m[0]);
            }
        }

        return null;
    }

    /**
     * Domaines « métiers » (hors webmails) + domaines trouvés dans les URLs du payload.
     *
     * @param array<string, string> $flat
     *
     * @return list<string>
     */
    public function extractTrackableDomains(array $flat, ?string $email): array
    {
        $domains = [];
        if ($email !== null) {
            $parts = explode('@', $email, 2);
            if (isset($parts[1]) && !$this->isFreeEmailDomain($parts[1])) {
                $domains[] = mb_strtolower($parts[1]);
            }
        }

        foreach ($flat as $value) {
            foreach ($this->extractDomainsFromText($value) as $d) {
                if (!$this->isFreeEmailDomain($d)) {
                    $domains[] = $d;
                }
            }
        }

        return array_values(array_unique($domains));
    }

    /**
     * @param array<string, string> $flat
     */
    public function isHoneypotTripped(array $flat): bool
    {
        foreach ($flat as $key => $value) {
            $k = $this->normalizeKey((string) $key);
            if (!\in_array($k, self::HONEYPOT_KEYS, true)) {
                continue;
            }
            if (trim($value) !== '') {
                return true;
            }
        }

        return false;
    }

    /**
     * @param array<string, string> $flat
     */
    public function isTooFastSubmit(array $flat, int $nowMs): bool
    {
        if (!isset($flat['form_ready_at'])) {
            return false;
        }
        $raw = trim((string) $flat['form_ready_at']);
        if ($raw === '' || !is_numeric($raw)) {
            return false;
        }
        $ready = (float) $raw;
        if ($ready > 1_000_000_000_000) {
            $readyMs = (int) $ready;
        } elseif ($ready > 1_000_000_000) {
            $readyMs = (int) round($ready * 1000);
        } else {
            return false;
        }

        return ($nowMs - $readyMs) < 3000;
    }

    /**
     * @param array<string, string> $flat
     */
    public function hasUrlInIdentityField(array $flat): bool
    {
        foreach ($flat as $key => $value) {
            if (!$this->isNameLikeKey((string) $key)) {
                continue;
            }
            if ($this->containsUrlOrBareDomain($value)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param array<string, string> $flat
     */
    public function countSpamKeywordHits(array $flat): int
    {
        $hits = 0;
        foreach ($flat as $key => $value) {
            if ($this->isMessageKey((string) $key) || $this->isNameLikeKey((string) $key) || $this->normalizeKey((string) $key) === 'objet') {
                $hits += $this->countKeywordsInText($value);
            }
        }

        return $hits;
    }

    /**
     * @param array<string, string> $flat
     */
    public function countLinksInMessage(array $flat): int
    {
        $count = 0;
        foreach ($flat as $key => $value) {
            if (!$this->isMessageKey((string) $key)) {
                continue;
            }
            $count += preg_match_all('#https?://[^\s<>"\']+#i', $value);
        }

        return $count;
    }

    public function containsUrlOrBareDomain(string $text): bool
    {
        if (preg_match('#https?://#i', $text)) {
            return true;
        }
        if (preg_match('#\b[a-z0-9][a-z0-9\-]*\.(com|net|org|io|fr|info|bet|casino|vip|co|uk)\b#i', $text)) {
            return true;
        }

        return false;
    }

    public function isFreeEmailDomain(string $domain): bool
    {
        $d = mb_strtolower(trim($domain));
        if ($d === '') {
            return true;
        }
        $free = [
            'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'hotmail.fr', 'live.com', 'msn.com',
            'icloud.com', 'me.com', 'free.fr', 'orange.fr', 'laposte.net', 'sfr.fr', 'yahoo.com', 'yahoo.fr',
            'ymail.com', 'protonmail.com', 'proton.me', 'gmx.fr', 'gmx.com', 'wanadoo.fr',
        ];
        if (\in_array($d, $free, true)) {
            return true;
        }
        if (str_starts_with($d, 'yahoo.')) {
            return true;
        }

        return false;
    }

  /**
     * @return list<string>
     */
    private function extractDomainsFromText(string $text): array
    {
        $out = [];
        if (preg_match_all('~https?://([^/\s#?]+)~i', $text, $m)) {
            foreach ($m[1] as $host) {
                $host = mb_strtolower(preg_replace('/^www\./', '', $host) ?? $host);
                if ($host !== '') {
                    $out[] = $host;
                }
            }
        }

        return $out;
    }

    private function countKeywordsInText(string $text): int
    {
        $pattern = '/\b(?:won|winner|winners|prize|casino|bet|betting|jackpot|bitcoin|crypto|lottery|gambling|viagra|'
            .'gagné|gagne|gagnant|pari|loterie|casino|bitcoins)\b/iu';
        if (!preg_match_all($pattern, $text, $m)) {
            return 0;
        }

        return \count($m[0]);
    }

    private function isNameLikeKey(string $key): bool
    {
        $k = $this->normalizeKey($key);

        return \in_array($k, self::NAME_LIKE_KEYS, true);
    }

    private function isMessageKey(string $key): bool
    {
        $k = $this->normalizeKey($key);

        return \in_array($k, self::MESSAGE_KEYS, true);
    }

    private function normalizeKey(string $key): string
    {
        $k = mb_strtolower(trim($key));
        $k = str_replace(['é', 'è', 'ê', 'ë'], 'e', $k);

        return $k;
    }
}