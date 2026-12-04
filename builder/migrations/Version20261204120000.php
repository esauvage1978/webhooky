<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Liste noire anti-spam par organisation + lien « Signaler comme spam ».
 */
final class Version20261204120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Table organization_spam_blocklist (e-mail, IP, domaine par org)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE organization_spam_blocklist (
            id INT AUTO_INCREMENT NOT NULL,
            organization_id INT NOT NULL,
            type VARCHAR(16) NOT NULL,
            value VARCHAR(255) NOT NULL,
            source_log_id INT DEFAULT NULL,
            created_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\',
            INDEX IDX_org_spam_blocklist_lookup (organization_id, type, value),
            UNIQUE INDEX UNIQ_org_spam_blocklist (organization_id, type, value),
            PRIMARY KEY(id)
        ) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE organization_spam_blocklist ADD CONSTRAINT FK_org_spam_blocklist_org FOREIGN KEY (organization_id) REFERENCES organization (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE organization_spam_blocklist ADD CONSTRAINT FK_org_spam_blocklist_log FOREIGN KEY (source_log_id) REFERENCES form_webhook_log (id) ON DELETE SET NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE organization_spam_blocklist');
    }
}