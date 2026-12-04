<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Organization;
use App\Entity\OrganizationSpamBlocklist;
use App\FormWebhook\OrganizationSpamBlocklistCheckerInterface;
use App\FormWebhook\OrganizationSpamBlocklistType;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<OrganizationSpamBlocklist>
 */
final class OrganizationSpamBlocklistRepository extends ServiceEntityRepository implements OrganizationSpamBlocklistCheckerInterface
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, OrganizationSpamBlocklist::class);
    }

    public function isBlocked(Organization $organization, ?string $email, ?string $ip, array $domains): bool
    {
        $orgId = $organization->getId();
        if ($orgId === null) {
            return false;
        }

        $checks = [];
        if ($email !== null && $email !== '') {
            $checks[] = ['type' => OrganizationSpamBlocklistType::EMAIL, 'value' => mb_strtolower(trim($email))];
        }
        if ($ip !== null && $ip !== '') {
            $checks[] = ['type' => OrganizationSpamBlocklistType::IP, 'value' => mb_strtolower(trim($ip))];
        }
        foreach ($domains as $domain) {
            $d = mb_strtolower(trim((string) $domain));
            if ($d !== '') {
                $checks[] = ['type' => OrganizationSpamBlocklistType::DOMAIN, 'value' => $d];
            }
        }
        if ($checks === []) {
            return false;
        }

        $qb = $this->createQueryBuilder('b')
            ->select('COUNT(b.id)')
            ->andWhere('b.organization = :org')
            ->setParameter('org', $organization);

        $orX = $qb->expr()->orX();
        $i = 0;
        foreach ($checks as $c) {
            $orX->add($qb->expr()->andX(
                'b.type = :t'.$i,
                'b.value = :v'.$i,
            ));
            $qb->setParameter('t'.$i, $c['type']);
            $qb->setParameter('v'.$i, $c['value']);
            ++$i;
        }
        $qb->andWhere($orX);

        return (int) $qb->getQuery()->getSingleScalarResult() > 0;
    }

    /**
     * @return list<OrganizationSpamBlocklist>
     */
    public function findByOrganizationPaginated(Organization $organization, int $page, int $limit): array
    {
        return $this->createQueryBuilder('b')
            ->andWhere('b.organization = :org')
            ->setParameter('org', $organization)
            ->orderBy('b.createdAt', 'DESC')
            ->setFirstResult(max(0, ($page - 1) * $limit))
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    public function countByOrganization(Organization $organization): int
    {
        return (int) $this->createQueryBuilder('b')
            ->select('COUNT(b.id)')
            ->andWhere('b.organization = :org')
            ->setParameter('org', $organization)
            ->getQuery()
            ->getSingleScalarResult();
    }

    public function findOneByOrgTypeValue(Organization $organization, string $type, string $value): ?OrganizationSpamBlocklist
    {
        return $this->findOneBy([
            'organization' => $organization,
            'type' => $type,
            'value' => mb_strtolower(trim($value)),
        ]);
    }
}