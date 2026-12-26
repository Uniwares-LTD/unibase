import assert from "node:assert/strict";
import { test } from "node:test";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ar from "../messages/ar.json";
import en from "../messages/en.json";
import { BytesLabel } from "../src/components/localized-value";
import { PricingDescription } from "../src/components/pricing-description";

const text = (locale: "en" | "ar", node: React.ReactElement) =>
  renderToStaticMarkup(
    React.createElement(
      NextIntlClientProvider,
      {
        locale,
        timeZone: "UTC",
        messages: locale === "en" ? en : ar,
      } as React.ComponentProps<typeof NextIntlClientProvider>,
      node,
    ),
  ).replace(/<[^>]+>/g, "");

const bytes = (locale: "en" | "ar", value: number) =>
  text(locale, React.createElement(BytesLabel, { value }));
const price = (locale: "en" | "ar", credits: number) =>
  text(
    locale,
    React.createElement(PricingDescription, {
      pricing: { mode: "fixed", credits },
    }),
  );

test("byte counts read as whole words in the right number", () => {
  assert.equal(bytes("en", 1), "1 byte");
  assert.equal(bytes("en", 5), "5 bytes");
  assert.equal(bytes("en", 1500), "1.5 kB");
  assert.match(bytes("ar", 5), /بايت/);
});

test("a fixed price says credit for one and credits otherwise", () => {
  assert.equal(price("en", 1), "1 credit per successful attempt");
  assert.equal(price("en", 1200), "1,200 credits per successful attempt");
  assert.match(price("ar", 1), /رصيد لكل محاولة ناجحة$/);
});

test("a usage price says credit for one, in the rate and the maximum", () => {
  // Rates are exact decimal text, so they are shown as written, never rounded.
  const hybrid = (value: number, rate: string) =>
    text(
      "en",
      React.createElement(PricingDescription, {
        pricing: {
          mode: "hybrid",
          baseCredits: value,
          maxCredits: value,
          usage: {
            mode: "tokens",
            rate: { basis: "total", creditsPerMillion: rate },
          },
        },
      }),
    );
  assert.equal(
    hybrid(1, "1"),
    "1 base credit + 1 credit per million total tokens. Rounded up once; maximum 1 credit.",
  );
  assert.equal(
    hybrid(1200, "0.000000005"),
    "1,200 base credits + 0.000000005 credits per million total tokens. Rounded up once; maximum 1,200 credits.",
  );
});
