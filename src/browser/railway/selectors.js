/* Selector fallback untuk UI Railway.
   Karena Railway sering mengubah class name, daftar ini perlu diperbarui
   setiap kali otomatisasi gagal dengan "selector not found". */

module.exports.RAILWAY = {
  signupPage: 'https://railway.app/new',
  emailInput: 'input[type="email"], input[name="email"]',
  continueButton: 'button[type="submit"], button:has-text("Continue"), button:has-text("Lanjutkan")',
  otpInput: 'input[autocomplete="one-time-code"], input[name="otp"], input[type="text"][maxlength="6"]',
  newProjectButton: 'a:has-text("New Project"), button:has-text("New Project")',
  projectNameInput: 'input[name="name"], input[placeholder*="Project"]',
  deployButton: 'button:has-text("Deploy"), button:has-text("Create Service")',
  sshPasswordInput: 'input[name="password"], input[type="password"]',
  sshRootToggle: 'input[type="checkbox"], label:has-text("Root")',
};
