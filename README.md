# Orbita Pay Docs: an AI docs assistant on your own AI account

A small static docs site for **Orbita Pay**, a made-up payments API, with an AI search bar and an AI chat panel that answer from the docs. The answers run on the visitor's own ChatGPT, Claude, Gemini or OpenRouter account through AI Wallet, so the site holds no AI key, has no backend and pays nothing per answer.

**Live demo:** https://phferrarini.github.io/payments-docs-ai/

Built on [AI Connect](https://github.com/tensorpass/aiconnect), the open source SDK by TensorPass.

## Why this use case

Payments docs get the same questions every day: why was this card declined, should I retry, how much will I keep after fees, how do I trust a webhook. The answers sit in the docs but are spread across sections. An assistant that reads the docs, explains a decline code and works out a fee with the real rules can cut those support tickets. With AI Connect, the docs team ships that without an AI bill.

## How it works

- `docs.js` holds the docs content once. The page draws it, and the AI reads the same text, so the answers match what the visitor can read.
- `tools.js` gives the visitor's AI four read only tools, written as an AI Connect `ToolSource` (an object with `listTools` and `callTool`) that runs in the browser:
  - `search_docs`: finds the sections that match some keywords
  - `read_section`: reads one section in full
  - `explain_decline_code`: what a decline code means, whether to retry, and what to tell the customer
  - `estimate_fee`: the fee and net amount of a payment in Brazil, from the fee rules, so the model never does the arithmetic itself
- Every tool is marked `readOnlyHint`, so it runs without an approval card.
- `app.js` passes the tools, the instructions and the suggested questions to the `<aiconnect-search>` and `<aiconnect-chat>` Web Components, loaded from jsDelivr with one script tag. No build step.

The model answers in the visitor's language, so a question in Portuguese gets an answer in Portuguese, while the docs stay in English.

## Run it locally

Any static server works, for example:

```
npx serve .
```

Then open the printed address in a browser with the AI Wallet extension installed and an AI account connected.

## Notes from building it

Product notes on the SDK, written while building this demo, are in the issues I opened on [tensorpass/aiconnect](https://github.com/tensorpass/aiconnect/issues).

## License

MIT for the code of this demo. AI Connect is licensed under Apache 2.0. Orbita Pay, its fees, decline codes and endpoints are fictional. This project is not affiliated with or endorsed by TensorPass.
