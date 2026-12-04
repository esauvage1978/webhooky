<?php

declare(strict_types=1);

namespace App\Controller;

use App\FormWebhook\FormWebhookReportSpamTokenService;
use App\FormWebhook\FormWebhookSpamEnforcementService;
use App\Repository\FormWebhookLogRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Signalement spam depuis un lien Mailjet (GET = confirmation, POST = action).
 */
final class FormWebhookReportSpamController extends AbstractController
{
    public function __construct(
        private readonly FormWebhookReportSpamTokenService $tokenService,
        private readonly FormWebhookLogRepository $logRepository,
        private readonly FormWebhookSpamEnforcementService $spamEnforcement,
    ) {
    }

    #[Route('/webhook/report-spam/{token}', name: 'form_webhook_report_spam', methods: ['GET', 'POST'])]
    public function __invoke(Request $request, string $token): Response
    {
        $claims = $this->tokenService->verify($token);
        if ($claims === null) {
            return $this->renderPage(
                'Lien invalide ou expiré',
                'Ce lien de signalement n’est plus valide. Ouvrez un message récent ou utilisez l’interface Webhooky.',
                false,
                null,
            );
        }

        $log = $this->logRepository->find($claims['logId']);
        $webhook = $log?->getFormWebhook();
        $orgId = $webhook?->getOrganization()?->getId();
        if ($log === null || $orgId === null || $orgId !== $claims['organizationId']) {
            return $this->renderPage(
                'Message introuvable',
                'Nous n’avons pas trouvé l’exécution associée à ce lien.',
                false,
                null,
            );
        }

        if ($request->isMethod('POST')) {
            $this->spamEnforcement->markLogAsSpam($log, ['signalement_email']);

            return $this->renderPage(
                'Merci — spam signalé',
                'Ce message est marqué comme spam. Les prochains envois similaires (même e-mail, IP ou domaine) seront bloqués automatiquement pour votre organisation.',
                true,
                null,
            );
        }

        return $this->renderPage(
            'Signaler comme spam',
            'Confirmez-vous que ce message est indésirable ? Aucune action n’est effectuée tant que vous n’envoyez pas le formulaire ci-dessous.',
            true,
            $token,
        );
    }

    private function renderPage(string $title, string $message, bool $ok, ?string $postToken): Response
    {
        return $this->render('report_spam/confirm.html.twig', [
            'title' => $title,
            'message' => $message,
            'ok' => $ok,
            'postToken' => $postToken,
        ]);
    }
}