import { describe, expect, it } from "vitest";
import { EmailTemplateRepository } from "../src/email-template/repositories/email-template.repository";
import { UpdateEmailTemplateCommandSchema } from "../src/email-template/validations/email-template.validations";
import { getFactories, getPrisma } from "./setup";

describe("email template subject updates", () => {
  it("preserves the stored subject when the update omits it", async () => {
    const db = getPrisma();
    const factories = getFactories();
    const organization = await factories.organization.createOne();
    const user = await factories.user.createOne();
    const template = await db.emailTemplate.create({
      data: {
        name: "Original template",
        subject: "Original subject",
        html: "<p>Original content</p>",
        design: {},
        organizationId: organization.id,
        createdById: user.id,
      },
    });

    const { id, ...data } = UpdateEmailTemplateCommandSchema.parse({
      id: template.id,
      name: "Updated template",
      html: "<p>Updated content</p>",
    });
    const updated = await new EmailTemplateRepository(db).update(
      id,
      organization.id,
      data,
    );

    expect(updated).toMatchObject({
      name: data.name,
      html: data.html,
      subject: "Original subject",
    });
  });
});
