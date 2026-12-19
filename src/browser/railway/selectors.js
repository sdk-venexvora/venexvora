/* Selector untuk UI Railway.
   Update di sini kalau otomatisasi gagal "selector not found". */

module.exports.RAILWAY = {
  signupPage: 'https://railway.app/login',
  emailInput: 'input[type="email"], input[name="email"]',
  continueButton: 'button[type="submit"], button:has-text("Continue"), button:has-text("Authorize")',
  otpInput: 'input[autocomplete="one-time-code"], input[name="otp"], input[type="text"][maxlength="6"], input[inputmode="numeric"]',
  newProjectButton: 'a:has-text("New Project"), button:has-text("New Project")',
  projectNameInput: 'input[name="name"], input[placeholder*="Project"]',
  deployButton: 'button:has-text("Deploy"), button:has-text("Create Service")',
  sshPasswordInput: 'input[name="password"], input[type="password"]',
  sshRootToggle: 'input[type="checkbox"], label:has-text("Root")',
};
