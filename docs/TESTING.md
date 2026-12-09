# Testing plan
Run `npm run typecheck && npm run lint && npm run build` before every push.

Manual acceptance checklist (against a running backend):
1. Search a route; filters and sorting change results without a reload.
2. Open a trip; seat map matches the vehicle config; occupied/held seats cannot be selected.
3. Open the same trip in two browsers; selecting in one shows the seat as held in the other.
4. Continue to checkout; countdown runs; expiry blocks payment.
5. Pay via M-Pesa sandbox: pending screen, then ticket on success; test failure and timeout.
6. Ticket page: QR renders, Print works, PDF downloads.
7. Log in as each role; confirm redirects and that other areas bounce to /login.
8. SACCO admin sees only their own data (verify on the backend too).
9. Test at 360 px, 768 px and 1280 px, keyboard-only, and with "reduce motion" on.

Recommended next: Vitest + Testing Library for SeatMap and forms, Playwright for the booking flow.
