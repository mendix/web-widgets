#!/usr/bin/env node

import nodefetch from "node-fetch";

/**
 * Posts a message to the Slack incoming webhook in SLACK_WEBHOOK_URL. A missing
 * webhook or a failed post is reported as `skipped` with exit code 0, so a
 * notification never fails a release.
 */
async function main(): Promise<void> {
    const text = process.argv[2];

    if (!text) {
        throw new Error(
            'Usage: rui-notify-slack "<message>"\nPut links as plain URLs: Workflow Builder webhooks show <url|text> markup as-is.'
        );
    }

    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (!webhookUrl) {
        console.log(JSON.stringify({ status: "skipped", reason: "SLACK_WEBHOOK_URL not set" }));
        return;
    }

    try {
        const response = await nodefetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        });
        if (!response.ok) {
            throw new Error(`Slack responded ${response.status}: ${await response.text()}`);
        }
        console.log(JSON.stringify({ status: "sent" }));
    } catch (error) {
        console.log(
            JSON.stringify({ status: "skipped", reason: error instanceof Error ? error.message : String(error) })
        );
    }
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
});
