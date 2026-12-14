// Content of the docs for Orbita Pay, a fictional payments API made up for this demo.
// One source feeds both the page and the AI tools, so the AI answers from what the visitor can read.

export const SECTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    body: `Orbita Pay is a fictional payments API used to show how a docs site can answer questions with the visitor's own AI account.
It accepts cards, Pix and boleto in Brazil, and cards in Mexico, Argentina and Chile.
Every request goes to https://api.orbitapay.example/v1 and returns JSON.
Amounts are always integers in the smallest unit of the currency: R$ 10,00 is sent as 1000.`,
  },
  {
    id: 'authentication',
    title: 'Authentication',
    body: `Send your secret key in the header Authorization: Bearer sk_live_... on every request.
Test keys start with sk_test_ and never move real money.
Never put a secret key in a browser, a mobile app or a public repository. Use the publishable key (pk_) on the client side, only to create card tokens.
A request with a missing or revoked key returns HTTP 401 with the error code authentication_failed.`,
  },
  {
    id: 'create-payment',
    title: 'Create a payment',
    body: `POST /v1/payments creates a payment.
Required fields: amount, currency (BRL, MXN, ARS or CLP), method (card, pix or boleto) and customer.email.
For card, send card_token from the client-side tokenization. For pix, the response holds pix.qr_code and pix.expires_at (30 minutes by default). For boleto, the response holds boleto.url and boleto.due_date (3 days by default).
Optional fields: installments (card only, 1 to 12 in Brazil), capture (default true; false only authorizes), metadata (up to 20 keys) and description.
Send an Idempotency-Key header on every POST. Repeating a request with the same key within 24 hours returns the first result instead of charging twice.`,
  },
  {
    id: 'statuses',
    title: 'Payment statuses',
    body: `A payment moves through these statuses:
pending: created, waiting for the customer (Pix or boleto not paid yet) or for the card network.
authorized: the card issuer approved and reserved the amount, but it was not captured. Authorizations expire after 7 days.
paid: the money was captured. This is the only status that means the sale is done.
declined: the issuer or the risk engine refused it. See the decline code.
expired: a Pix or boleto was not paid in time, or an authorization was not captured in 7 days.
refunded and partially_refunded: money went back to the customer.
chargeback: the customer disputed the payment with their bank.
Only paid can become refunded, partially_refunded or chargeback.`,
  },
  {
    id: 'decline-codes',
    title: 'Decline codes',
    body: `A declined payment has a decline_code. Retry only where the table says so: retrying hard declines can get the merchant flagged by the card networks.
insufficient_funds, do_not_honor, card_expired, incorrect_cvc, suspected_fraud, processing_error, issuer_unavailable, limit_exceeded, invalid_installments and risk_blocked are the codes in use. The explain_decline_code tool gives the meaning and the next step for each.`,
  },
  {
    id: 'fees',
    title: 'Fees',
    body: `Fees are charged per paid payment, in the currency of the payment. Declined and expired payments are free.
Brazil: card 3.49% + R$ 0,39; card in installments adds 1.5% per installment after the first; Pix 0.99%; boleto R$ 2,99 flat.
Mexico, Argentina and Chile: card 3.99% + the equivalent of US$ 0,30.
Refunds keep the original fee. A chargeback costs R$ 15,00 (or US$ 15,00 outside Brazil) on top of the disputed amount.
Payouts reach the merchant's bank account in 2 business days for Pix and boleto, and 30 days for cards, or in 2 days with anticipation at 1.99% per month.`,
  },
  {
    id: 'refunds',
    title: 'Refunds',
    body: `POST /v1/payments/{id}/refunds refunds a paid payment, fully or in part. Send amount for a partial refund; leave it out to refund what is left.
Card refunds reach the customer's statement in 5 to 10 business days. Pix refunds arrive in seconds. Boleto refunds go to the bank account the customer gives in the refund link sent by email.
A payment can be refunded up to 180 days after it was paid.`,
  },
  {
    id: 'webhooks',
    title: 'Webhooks',
    body: `Orbita Pay sends an HTTP POST to your webhook URL each time a payment changes status, with the event types payment.paid, payment.declined, payment.expired, payment.refunded and payment.chargeback.
Each request carries the header Orbita-Signature, an HMAC-SHA256 of the raw body with your webhook secret. Reject any request whose signature does not match.
Answer with HTTP 2xx within 10 seconds. Without it, Orbita Pay retries 8 times over 24 hours, with a growing interval.
Events may arrive more than once and out of order: use the event id to skip duplicates, and read the payment with GET /v1/payments/{id} before acting on it.`,
  },
  {
    id: 'errors',
    title: 'API errors',
    body: `Errors return a JSON body with error.code and error.message.
400 invalid_request: a field is missing or has the wrong format. error.param names the field.
401 authentication_failed: see Authentication.
409 idempotency_conflict: the same Idempotency-Key was sent with a different body.
429 rate_limited: more than 100 requests per second. Wait for the time in the Retry-After header.
500 and 503: a problem on Orbita Pay's side. Retry with the same Idempotency-Key.`,
  },
];

export const DECLINE_CODES = {
  insufficient_funds: {
    meaning: 'The card does not have enough balance or credit for this amount.',
    retry: 'Soft decline. Do not retry right away; ask the customer for another card or method, such as Pix.',
    customer_message: 'Your card was declined for insufficient funds. Try another card or pay with Pix.',
  },
  do_not_honor: {
    meaning: 'The issuer refused without giving a reason. It often hides a fraud or limit rule at the bank.',
    retry: 'Retry at most once, a few hours later. If it fails again, ask for another method.',
    customer_message: 'Your bank declined this payment. Contact your bank or try another card.',
  },
  card_expired: {
    meaning: 'The card is past its expiry date.',
    retry: 'Hard decline. Never retry with the same card; ask for updated card details.',
    customer_message: 'Your card has expired. Please use another card.',
  },
  incorrect_cvc: {
    meaning: 'The security code does not match.',
    retry: 'Let the customer type the card again. Block after 3 failed tries to stop card testing.',
    customer_message: 'The security code is incorrect. Please check it and try again.',
  },
  suspected_fraud: {
    meaning: 'The issuer suspects fraud on this card.',
    retry: 'Hard decline. Never retry, and do not tell the customer the reason.',
    customer_message: 'This payment could not be completed. Please use another payment method.',
  },
  processing_error: {
    meaning: 'A technical error happened between Orbita Pay and the card network.',
    retry: 'Safe to retry automatically with the same Idempotency-Key, up to 3 times.',
    customer_message: 'Something went wrong. Please try again.',
  },
  issuer_unavailable: {
    meaning: 'The card issuer did not answer in time.',
    retry: 'Safe to retry after a few seconds, up to 3 times.',
    customer_message: 'Your bank is not responding. Please try again in a moment.',
  },
  limit_exceeded: {
    meaning: 'The amount is above a limit of the card, such as a daily or per-purchase limit.',
    retry: 'Do not retry the same amount. Offer fewer installments, a smaller amount or another method.',
    customer_message: 'This amount is above your card limit. Try another card or pay with Pix.',
  },
  invalid_installments: {
    meaning: 'The number of installments is not allowed for this card or amount.',
    retry: 'Retry with 1 installment, or with a number the card accepts.',
    customer_message: 'This number of installments is not available for your card.',
  },
  risk_blocked: {
    meaning: "Orbita Pay's own risk engine blocked the payment before it reached the issuer.",
    retry: 'Do not retry. Review the order; contact Orbita Pay support if it is a legitimate customer.',
    customer_message: 'This payment could not be completed. Please use another payment method.',
  },
};

// Fee rules of the Fees section, as numbers the fee tool can apply.
export const FEES = {
  BR: {
    currency: 'BRL',
    card: { percent: 3.49, fixed: 0.39, installmentPercent: 1.5 },
    pix: { percent: 0.99, fixed: 0 },
    boleto: { percent: 0, fixed: 2.99 },
  },
  LATAM: {
    card: { percent: 3.99, fixedUsd: 0.3 },
  },
};
