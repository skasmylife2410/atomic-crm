import {
  listLang,
  messageSubject,
  messageSubjectEs,
  planSummary,
  planSummaryEs,
  priceListOf,
  type PriceListId,
} from "./billingUtils";
import type { BillingPlan } from "./types";

export type OfferEmail = { subject: string; body: string };

const SIGN_OFF = "Killer Design";

const letter = (lang: "en" | "es", lead: string, link: string) =>
  lang === "es"
    ? `Hola:\n\n${lead}\n\n${link}\n\n¿Preguntas? Responda a este correo.\n\n${SIGN_OFF}`
    : `Hello,\n\n${lead}\n\n${link}\n\nQuestions? Just reply to this email.\n\n${SIGN_OFF}`;

/** The email that carries the offer page, in Spanish for Colombia. */
export const offerEmail = (
  link: string,
  dealName?: string | null,
  list: PriceListId = "main",
): OfferEmail =>
  listLang(list) === "es"
    ? {
        subject: `${messageSubjectEs(dealName)}: sus planes`,
        body: letter(
          "es",
          "Sus planes de página web están listos. Escoja el que quiera en esta página; al pagar, firma el contrato:",
          link,
        ),
      }
    : {
        subject: `${messageSubject(dealName)}: your plans`,
        body: letter(
          "en",
          "Your website plans are ready. Pick the one you want on this page; paying signs the agreement:",
          link,
        ),
      };

/** The email that carries one plan's payment link, in Spanish for Colombia. */
export const paymentEmail = (
  plan: BillingPlan,
  link: string,
  dealName?: string | null,
): OfferEmail => {
  if (listLang(priceListOf(plan)) === "es") {
    const name = plan.label.split(" · ")[0];
    return {
      subject: `${messageSubjectEs(dealName)}: plan ${name}`,
      body: letter(
        "es",
        `Este es el enlace de pago seguro del plan ${name} (${planSummaryEs(plan)}). Al pagar, firma el contrato:`,
        link,
      ),
    };
  }
  return {
    subject: `${messageSubject(dealName)}: ${plan.label}`,
    body: letter(
      "en",
      `Here is the secure payment link for the ${plan.label} plan (${planSummary(plan)}). Paying signs the agreement:`,
      link,
    ),
  };
};

/** The email that carries a website preview with its plans button, in Spanish for Colombia. */
export const previewEmail = (
  link: string,
  dealName?: string | null,
  list: PriceListId = "main",
): OfferEmail =>
  listLang(list) === "es"
    ? {
        subject: `${messageSubjectEs(dealName)}: vista previa`,
        body: letter(
          "es",
          "Aquí está la vista previa de su nueva página web. Cuando le guste, toque «Ver planes» abajo para escoger un plan:",
          link,
        ),
      }
    : {
        subject: `${messageSubject(dealName)}: your preview`,
        body: letter(
          "en",
          "Here is a preview of your new website. When you like it, tap “See plans” at the bottom to pick a plan:",
          link,
        ),
      };
