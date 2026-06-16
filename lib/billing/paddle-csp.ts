/** CSP allowlist entries for Paddle.js checkout (sandbox + live). */
export const PADDLE_CSP = {
  scriptSrc: ["https://cdn.paddle.com"],
  styleSrc: ["https://cdn.paddle.com", "https://sandbox-cdn.paddle.com"],
  connectSrc: [
    "https://cdn.paddle.com",
    "https://sandbox-cdn.paddle.com",
    "https://sandbox-api.paddle.com",
    "https://api.paddle.com",
    "https://checkout-service.paddle.com",
    "https://sandbox-checkout-service.paddle.com",
  ],
  frameSrc: [
    "https://sandbox-buy.paddle.com",
    "https://buy.paddle.com",
    "https://sandbox-checkout.paddle.com",
    "https://checkout.paddle.com",
  ],
} as const;
