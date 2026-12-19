/* Selector untuk UI Railway (diverifikasi dari bundle railway.app/login).
   Update di sini kalau otomatisasi gagal "selector not found". */

module.exports.RAILWAY = {
  // hash #login-email membuka tab email (default-nya tab GitHub!)
  loginUrl: 'https://railway.app/login#login-email',

  // Form email login: <input type="email" placeholder="hello@email.com">
  emailInput: 'input[type="email"]',

  // Tombol submit: <button type="submit">Continue</button>
  continueButton: 'button[type="submit"]',

  // OTP input: <input inputmode="numeric" autocomplete="one-time-code">
  otpInput: 'input[autocomplete="one-time-code"], input[inputmode="numeric"]',
};
