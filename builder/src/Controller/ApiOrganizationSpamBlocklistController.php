<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Organization;
use App\Entity\OrganizationSpamBlocklist;
use App\Entity\User;
use App\Repository\OrganizationRepository;
use App\Repository\OrganizationSpamBlocklistRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/organizations')]
final class ApiOrganizationSpamBlocklistController extends AbstractController
{
    public function __construct(
        private readonly OrganizationRepository $organizationRepository,
        private readonly OrganizationSpamBlocklistRepository $blocklistRepository,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[Route('/{orgId}/spam-blocklist', name: 'api_org_spam_blocklist_list', methods: ['GET'], requirements: ['orgId' => '\d+'])]
    #[IsGranted('ROLE_USER')]
    public function list(int $orgId, Request $request): JsonResponse
    {
        $org = $this->organizationRepository->find($orgId);
        if (!$org instanceof Organization) {
            return new JsonResponse(['error' => 'Organisation introuvable'], Response::HTTP_NOT_FOUND);
        }
        if (!$this->canAccessOrganization($this->currentUser(), $org)) {
            return new JsonResponse(['error' => 'Accès refusé'], Response::HTTP_FORBIDDEN);
        }

        $page = max(1, (int) $request->query->get('page', 1));
        $limit = min(100, max(1, (int) $request->query->get('limit', 50)));
        $items = $this->blocklistRepository->findByOrganizationPaginated($org, $page, $limit);
        $total = $this->blocklistRepository->countByOrganization($org);

        return new JsonResponse([
            'items' => array_map(fn (OrganizationSpamBlocklist $b) => $this->serialize($b), $items),
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'totalPages' => $limit > 0 ? (int) max(1, (int) ceil($total / $limit)) : 1,
        ]);
    }

    #[Route('/{orgId}/spam-blocklist/{entryId}', name: 'api_org_spam_blocklist_delete', methods: ['DELETE'], requirements: ['orgId' => '\d+', 'entryId' => '\d+'])]
    #[IsGranted('ROLE_USER')]
    public function delete(int $orgId, int $entryId): JsonResponse
    {
        $org = $this->organizationRepository->find($orgId);
        if (!$org instanceof Organization) {
            return new JsonResponse(['error' => 'Organisation introuvable'], Response::HTTP_NOT_FOUND);
        }
        if (!$this->canAccessOrganization($this->currentUser(), $org)) {
            return new JsonResponse(['error' => 'Accès refusé'], Response::HTTP_FORBIDDEN);
        }

        $entry = $this->blocklistRepository->find($entryId);
        if (!$entry instanceof OrganizationSpamBlocklist || $entry->getOrganization()?->getId() !== $org->getId()) {
            return new JsonResponse(['error' => 'Entrée introuvable'], Response::HTTP_NOT_FOUND);
        }

        $this->entityManager->remove($entry);
        $this->entityManager->flush();

        return new JsonResponse(['ok' => true]);
    }

    private function currentUser(): User
    {
        $u = $this->getUser();
        if (!$u instanceof User) {
            throw new \LogicException();
        }

        return $u;
    }

    private function isAdmin(User $user): bool
    {
        return \in_array('ROLE_ADMIN', $user->getRoles(), true);
    }

    private function canAccessOrganization(User $user, Organization $org): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        if ($user->getOrganization()?->getId() === $org->getId()) {
            return true;
        }

        foreach ($user->getMemberOrganizations() as $memberOrg) {
            if ($memberOrg->getId() === $org->getId()) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array<string, mixed>
     */
    private function serialize(OrganizationSpamBlocklist $b): array
    {
        return [
            'id' => $b->getId(),
            'type' => $b->getType(),
            'value' => $b->getValue(),
            'sourceLogId' => $b->getSourceLog()?->getId(),
            'createdAt' => $b->getCreatedAt()?->format(\DateTimeInterface::ATOM),
        ];
    }
}