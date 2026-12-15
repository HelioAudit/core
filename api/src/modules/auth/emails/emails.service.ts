import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { nowMs } from "../common/utils/date.util";
import { EmailLogEntity } from "../entities/email-log.entity";

export type EmailLogStatus = "SENT" | "FAILED" | "SKIPPED" | "QUEUED";

@Injectable()
export class EmailsService {
    private readonly logger = new Logger(EmailsService.name);

    constructor(
        @InjectRepository(EmailLogEntity)
        private readonly emailLogsRepository: Repository<EmailLogEntity>
    ) { }

    /**
     * Log an email.
     * @param params - The email log parameters.
     * @returns The email log.
     * @throws InternalServerErrorException if the email logging fails.
     */
    async logEmail(params: {
        userId?: string | null;
        organizationId?: string | null;
        email: string;
        subject: string;
        status: EmailLogStatus;
        providerMessageId?: string | null;
        sentAt?: number | null;
    }): Promise<EmailLogEntity> {
        const now = nowMs();
        const log = this.emailLogsRepository.create({
            userId: params.userId ?? null,
            organizationId: params.organizationId ?? null,
            email: params.email,
            subject: params.subject,
            status: params.status,
            providerMessageId: params.providerMessageId ?? null,
            sentAt: params.sentAt ?? null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: {},
        });
        return this.emailLogsRepository.save(log);
    }

    /**
     * Send a transactional email.
     * @param params - The email parameters.
     * @returns The email log.
     * @throws InternalServerErrorException if the email sending fails.
     */
    async sendTransactional(params: {
        to: string;
        subject: string;
        htmlContent: string;
        textContent?: string;
        userId?: string | null;
        organizationId?: string | null;
    }): Promise<EmailLogEntity> {
        const apiKey = process.env.BREVO_API_KEY?.trim();
        if (!apiKey) {
            this.logger.warn(
                `BREVO_API_KEY not set — skipping send to ${params.to}: ${params.subject}`
            );
            return this.logEmail({
                ...params,
                email: params.to,
                status: "SKIPPED",
            });
        }

        try {
            const response = await fetch("https://api.brevo.com/v3/smtp/email", {
                method: "POST",
                headers: {
                    accept: "application/json",
                    "api-key": apiKey,
                    "content-type": "application/json",
                },
                body: JSON.stringify({
                    sender: {
                        email: process.env.EMAIL_FROM,
                        name: process.env.EMAIL_FROM_NAME ?? "HelioAudit",
                    },
                    to: [{ email: params.to }],
                    subject: params.subject,
                    htmlContent: params.htmlContent,
                    ...(params.textContent
                        ? { textContent: params.textContent }
                        : {}),
                }),
            });

            if (!response.ok) {
                const body = await response.text();
                this.logger.error(`Brevo error ${response.status}: ${body}`);
                return this.logEmail({
                    ...params,
                    email: params.to,
                    status: "FAILED",
                });
            }

            const json = (await response.json()) as { messageId?: string };
            return this.logEmail({
                ...params,
                email: params.to,
                status: "SENT",
                providerMessageId: json.messageId ?? null,
                sentAt: nowMs(),
            });
        } catch (err) {
            this.logger.error("Brevo request failed", err);
            return this.logEmail({
                ...params,
                email: params.to,
                status: "FAILED",
            });
        }
    }
}