import type { DocSet } from './types';

const UPDATED = '2026-12-02';

export const en: DocSet = {
  voorwaarden: {
    slug: 'voorwaarden', group: 'legal', title: 'Terms and conditions', updated: UPDATED,
    lead: 'The terms that apply when you order from {company}.',
    blocks: [
      { h: '1. Who we are', p: ['{company}, located at {address}, registered with the Dutch Chamber of Commerce under number {kvk}, VAT number {btw}. You can reach us at {email}.'] },
      { h: '2. Scope', p: ['These terms apply to every offer by {company} and to every distance contract between {company} and the consumer. We make this text available before the contract is concluded, and send it free of charge on request.'] },
      { h: '3. The offer', p: ['Every product is described as completely and accurately as possible, and images represent the product truthfully. Each product shows the total price including VAT, the shipping cost for your country and the expected delivery time. Obvious mistakes or errors in the offer do not bind {company}.'] },
      { h: '4. The contract', p: ['The contract is concluded when you complete payment on the secure payment page of our payment provider. We confirm your order by e-mail straight away. We may refuse an order or fulfil it under conditions, for example if we suspect misuse or a product is no longer available; in that case you get your payment back.'] },
      { h: '5. Prices and payment', ul: [
        'All prices are in euro and include VAT of the EU country of destination (OSS scheme).',
        'For deliveries outside the EU, import duties and local taxes may apply. We state this before you complete your order.',
        'You pay with the methods shown at checkout, via a certified payment provider. We do not see or store your card or bank details.'] },
      { h: '6. Delivery', p: ['We deliver to the address you give when ordering. The expected delivery time is shown on the product and on our Shipping page. Unless agreed otherwise, we deliver within 30 days of your order at the latest. If that period is exceeded, you may cancel the contract free of charge.', 'The risk of damage or loss stays with {company} until the moment of delivery. Products may be shipped directly by our logistics partners, including from warehouses outside the EU.'] },
      { h: '7. Right of withdrawal and returns', p: ['You may withdraw from an order within 14 days of receipt without giving a reason. {company} voluntarily extends this period to 30 days. The full procedure is on the Withdrawal and Returns pages.'] },
      { h: '8. Conformity and legal guarantee', p: ['{company} guarantees that products conform to the contract, to the specifications in the offer and to the standards of quality and usability you can reasonably expect. The statutory guarantee (at least two years) continues to apply. Report a defect within a reasonable time after discovering it at {email}.'] },
      { h: '9. Product safety', p: ['Where applicable, we state the manufacturer or importer and safety information for each product. Questions or reports about product safety can be sent to {email}.'] },
      { h: '10. Intellectual property', p: ['All texts, images, logos and software on this website belong to {company} or its licensors. You may not copy or reuse them without prior written permission.'] },
      { h: '11. Force majeure', p: ['If force majeure temporarily prevents us from delivering, we inform you and suspend delivery. If it lasts longer than 30 days, either party may cancel the contract; amounts already paid are refunded.'] },
      { h: '12. Complaints', p: ['You can submit complaints about an order or our service to {email}. We acknowledge your complaint and respond in substance within 14 days. If we cannot resolve it together, you can turn to a recognised dispute committee, or to ConsuWijzer (consuwijzer.nl) for information and advice.'] },
      { h: '13. Governing law', p: ['These contracts are governed by Dutch law, without prejudice to the mandatory consumer protection of the country where you live.'] }
    ]
  },

  privacy: {
    slug: 'privacy', group: 'legal', title: 'Privacy statement', updated: UPDATED,
    lead: 'How {company} handles your personal data, and the rights you have.',
    blocks: [
      { h: 'Who is responsible?', p: ['{company}, {address} (Chamber of Commerce {kvk}), is responsible for processing your personal data as described in this statement, in line with the General Data Protection Regulation (GDPR). For questions, write to {email}.'] },
      { h: 'What data do we process, and why?', ul: [
        'Name, address, e-mail address and optionally phone number: to fulfil and deliver your order (legal basis: performance of the contract).',
        'Order and payment data: for financial handling, invoicing and our statutory 7-year record-keeping duty (legal basis: legal obligation).',
        'Contact with customer service, returns and withdrawals: to handle your question or request (legal basis: contract and legitimate interest).',
        'Newsletter subscription: your e-mail address and language, after you confirm via a confirmation e-mail (double opt-in; legal basis: consent). Every e-mail contains an unsubscribe link.',
        'Abandoned-cart reminder: only if you give consent at checkout.',
        'Visitor statistics: only with your consent to analytics, without third parties and without IP address (legal basis: consent).',
        'Security and fraud prevention: technical logs and risk checks on orders (legal basis: legitimate interest).'] },
      { h: 'Who do we share data with?', p: ['Only with parties needed to fulfil your order or run our website:'], ul: [
        'payment providers (Stripe) to process payments;',
        'suppliers and carriers to ship your order and track the shipment;',
        'our hosting and e-mail providers to run the website and send messages;',
        'advisers such as our accountant, and authorities where the law requires it.'] },
      { p: ['Where needed we conclude processing agreements with these parties. If data is processed outside the European Economic Area (for example by a supplier or carrier in the destination country), we ensure appropriate safeguards such as the European Commission\'s standard contractual clauses. We do not sell your data.'] },
      { h: 'How long do we keep data?', ul: [
        'Order and invoice data: 7 years (tax retention duty).',
        'Account data: as long as your account exists; afterwards we delete it, except what we must keep by law.',
        'Newsletter: until you unsubscribe.',
        'Customer-service contact and technical logs: no longer than needed for handling and security.'] },
      { h: 'Your rights', p: ['You have the right to access, rectify, erase, restrict and port your data, and the right to object. If you gave consent, you may withdraw it at any time. You can submit a request on the My data page; we respond within one month. If we cannot resolve it, you can lodge a complaint with the Dutch Data Protection Authority (autoriteitpersoonsgegevens.nl) or with the authority in your own country.'] },
      { h: 'Security', p: ['We protect our website with encrypted connections (HTTPS), limit access to personal data to those who need it and keep a daily backup. Payment details do not reach our servers.'] },
      { h: 'Children', p: ['Our website and newsletter are not intended for children under 16 and we do not knowingly collect their personal data. We only ask people aged 16 and over to place orders or give consent (for example for the newsletter); younger children need the consent of a parent or guardian. If you think we hold a child\'s data, email {email} and we will delete it as soon as possible.'] },
      { h: 'Cookies and local storage', p: ['Which cookies and data we place on your device is explained in our cookie statement.'] },
      { h: 'Changes', p: ['We may update this statement. The date of the latest change is shown at the top of this page.'] }
    ]
  },

  cookies: {
    slug: 'cookies', group: 'legal', title: 'Cookie statement', updated: UPDATED,
    lead: 'What we store on your device, why, and how to change your choice.',
    blocks: [
      { h: 'In short', p: ['Without your consent we only use the functional storage the shop needs to work. Analytics and marketing storage are off by default and only become active if you choose so. We measure nothing if your browser has Do Not Track or Global Privacy Control switched on.'] },
      { h: 'What do we store?', special: 'storage' },
      { h: 'Analytics', p: ['With your consent we measure how the shop is used (pages, products and checkout steps) with our own system. We use no third-party services, no cookies, no IP address and no fingerprinting; only a random visitor number in your browser. If you withdraw consent, we delete that number and the related data.'] },
      { h: 'Marketing', p: ['Only if you consent to marketing and {company} has enabled ad measurement do we load advertising pixels from platforms such as Meta, TikTok or Google. Those parties may then set their own cookies; see their privacy statements. Without your consent nothing from these parties is loaded.'] },
      { h: 'Change or withdraw your choice', p: ['You can change your consent at any time; withdrawing is as easy as giving.'], special: 'cookie-settings' },
      { h: 'Delete via your browser', p: ['You can also delete stored data in your browser settings. Note that this also removes your cart and preferences.'] }
    ]
  },

  verzending: {
    slug: 'verzending', group: 'service', title: 'Shipping and delivery times', updated: UPDATED,
    lead: 'Where we deliver, what it costs and how long it takes.',
    blocks: [
      { h: 'Shipping cost and delivery time per region', p: ['We ship to more than 30 countries. Delivery time depends on your country and the warehouse the product ships from. Each product shows an expected delivery date for your country.'], special: 'zones' },
      { h: 'Track and trace', p: ['Once your order has shipped you receive a tracking code by e-mail. Use Track my order on the website to see the status of your shipment. If your order contains several products, you may receive them in several parcels.'] },
      { h: 'Orders outside the EU', p: ['For deliveries outside the European Union, import duties, VAT and other local charges may apply. They are not always included in the price; we state this before you complete your order. Shipping and customs rules of the destination country apply.'] },
      { h: 'Delay or loss', p: ['Is your delivery taking longer than expected? Contact {email} with your order number. If your parcel is lost or arrives damaged, we arrange a solution: a new delivery or a refund. If a delivery takes longer than 30 days, you can cancel the contract free of charge.'] }
    ]
  },

  retourneren: {
    slug: 'retourneren', group: 'service', title: 'Returns and refunds', updated: UPDATED,
    lead: 'You have 30 days to change your mind. Here is how to return an order.',
    blocks: [
      { h: 'How it works', ul: [
        'Register your return within 30 days of receipt at {email}, with your order number and the reason (the reason is optional).',
        'Within 24 hours on working days you receive the return address and, where possible, a return label.',
        'Pack the product carefully, preferably in the original packaging, and send it back within 14 days of notifying us.',
        'After we receive and check the product, we refund the purchase amount within 14 days to the original payment method.'] },
      { h: 'Return address', p: ['{returnAddress}'] },
      { h: 'Costs', p: ['Where possible we send you a return label. If we do not, the cost of returning is yours, unless the product was defective or not as described. We refund the standard shipping cost of your order.'] },
      { h: 'Damaged or defective product', p: ['Send a photo to {email}. In most cases you receive a replacement or a full refund free of charge, without having to send the product back.'] },
      { h: 'Exceptions', p: ['The statutory right of withdrawal does not apply, or only in part, to products made to your specification, sealed products that cannot be returned for hygiene or health reasons once unsealed, and products that spoil quickly. This is stated on the product beforehand.'] }
    ]
  },

  herroeping: {
    slug: 'herroeping', group: 'service', title: 'Withdraw from an order', updated: UPDATED,
    lead: 'You can cancel your order for 30 days, without giving a reason.',
    blocks: [
      { h: 'Your right of withdrawal', p: ['You have the right to withdraw from your order within 14 days of receipt without giving a reason. {company} voluntarily extends this period to 30 days. You can withdraw with the form below, by e-mail to {email}, or with the model form.', 'We refund all payments received, including standard shipping, within 14 days after receiving your withdrawal. We may wait with the refund until we have received the product back or you have shown that you sent it back.'] },
      { h: 'Withdraw online', special: 'withdrawal-form' },
      { h: 'Model withdrawal form', p: ['To: {company}, {address}, {email}', 'I hereby give notice that I withdraw from my contract of sale of the following products: ………', 'Ordered on / received on: ………  Order number: ………', 'Name and address of consumer: ………', 'Date and signature (only for a paper form): ………'] }
    ]
  },

  'over-ons': {
    slug: 'over-ons', group: 'company', title: 'About {company}',
    lead: 'A Dutch online shop with carefully selected products and a clear promise to the customer.',
    blocks: [
      { h: 'What we do', p: ['{company} is a Dutch online shop. We select products for quality, delivery time and customer satisfaction, and deliver to customers in more than 30 countries. Where possible we ship from warehouses in Europe, so your order reaches you faster.'] },
      { h: 'What we stand for', ul: [
        'Clear prices: you see the price including VAT and shipping before you pay.',
        '30 days to change your mind: return your order within 30 days of receipt without giving a reason.',
        'Safe payment: through a certified payment provider; your payment details never reach our servers.',
        'Easy to reach: we reply to your message within 24 hours on working days.'] },
      { h: 'Licences', p: ['We use the Inter and Fraunces typefaces under the SIL Open Font License 1.1. The shop is built with Laravel and React (MIT licence). We only use product photos and texts with the permission of the rights holder.'] },
      { h: 'Contact', p: ['A question or comment? See our contact page or write to {email}.'] }
    ]
  },

  contact: {
    slug: 'contact', group: 'company', title: 'Contact and company details',
    lead: 'How to reach us, and who is behind the shop.',
    blocks: [
      { special: 'contact-cards' },
      { h: 'Opening hours', p: ['Monday to Friday, 09:00 to 17:00 (CET). We reply within 24 hours on working days.'] },
      { h: 'Useful links', ul: ['Track your order: use Track my order at the top of the website.', 'Return or withdrawal: see Returns and Withdraw from an order.', 'See or delete your data: see My data.'] }
    ]
  },

  faq: {
    slug: 'faq', group: 'company', title: 'Frequently asked questions',
    lead: 'Answers to the most common questions about ordering, shipping and returns.',
    blocks: [{ special: 'faq' }]
  }
};
