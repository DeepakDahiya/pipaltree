const sgMail = require("@sendgrid/mail");

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;

interface ISendGridAttachment {
    attachmentBuffer: any;
    attachmentName: string;
    attachmentType: string;
}

export async function sendEmail(
    to,
    subject,
    emailHtml,
    attachment: ISendGridAttachment | null = null,
    cc = null,
) {
    sgMail.setApiKey(SENDGRID_API_KEY);

    const msg = {
        to: to,
        from: { email: "" },
        subject: subject,
        html: emailHtml,
        ...(attachment && {
            attachments: [
                {
                    content: attachment.attachmentBuffer.toString("base64"),
                    filename: attachment.attachmentName,
                    type: attachment.attachmentType,
                    disposition: "attachment",
                },
            ],
        }),
        ...(cc && { cc: cc }),
    };

    await sgMail.send(msg);
    return true;
}
