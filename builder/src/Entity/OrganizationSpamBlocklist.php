<?php

declare(strict_types=1);

namespace App\Entity;

use App\FormWebhook\OrganizationSpamBlocklistType;
use App\Repository\OrganizationSpamBlocklistRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: OrganizationSpamBlocklistRepository::class)]
#[ORM\Table(name: 'organization_spam_blocklist')]
#[ORM\UniqueConstraint(name: 'UNIQ_org_spam_blocklist', columns: ['organization_id', 'type', 'value'])]
#[ORM\Index(name: 'IDX_org_spam_blocklist_lookup', columns: ['organization_id', 'type', 'value'])]
class OrganizationSpamBlocklist
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Organization::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Organization $organization = null;

    #[ORM\Column(length: 16)]
    private string $type = OrganizationSpamBlocklistType::EMAIL;

    #[ORM\Column(length: 255)]
    private string $value = '';

    #[ORM\ManyToOne(targetEntity: FormWebhookLog::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?FormWebhookLog $sourceLog = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $createdAt = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getOrganization(): ?Organization
    {
        return $this->organization;
    }

    public function setOrganization(?Organization $organization): static
    {
        $this->organization = $organization;

        return $this;
    }

    public function getType(): string
    {
        return $this->type;
    }

    public function setType(string $type): static
    {
        $this->type = $type;

        return $this;
    }

    public function getValue(): string
    {
        return $this->value;
    }

    public function setValue(string $value): static
    {
        $this->value = $value;

        return $this;
    }

    public function getSourceLog(): ?FormWebhookLog
    {
        return $this->sourceLog;
    }

    public function setSourceLog(?FormWebhookLog $sourceLog): static
    {
        $this->sourceLog = $sourceLog;

        return $this;
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeImmutable $createdAt): static
    {
        $this->createdAt = $createdAt;

        return $this;
    }
}