export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

export type PasswordStrengthResult = {
  level: PasswordStrengthLevel;
  score: number;
  segments: 0 | 1 | 2 | 3 | 4;
  label: string;
  hints: string[];
};

const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty",
  "qwerty123",
  "abc123",
  "letmein",
  "welcome",
  "monkey",
  "dragon",
  "master",
  "login",
  "admin",
  "iloveyou",
  "sunshine",
  "princess",
  "football",
  "baseball",
  "trustno1",
  "superman",
  "batman",
  "shadow",
  "ashley",
  "bailey",
  "passw0rd",
  "hello123",
  "charlie",
  "donald",
  "qazwsx",
  "starwars",
  "freedom",
]);

export function calculatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      level: "empty",
      score: 0,
      segments: 0,
      label: "",
      hints: [],
    };
  }

  let score = 0;
  const len = password.length;

  if (len < 8) {
    score += len * 2.5;
  } else if (len < 12) {
    score += 20 + (len - 8) * 3;
  } else if (len < 16) {
    score += 32 + (len - 12) * 2;
  } else {
    score += 40 + Math.min(len - 16, 8);
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const charTypes = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

  score += charTypes * 8;

  const uniqueRatio = new Set(password).size / len;
  score += uniqueRatio * 12;

  if (/(.)\1{2,}/.test(password)) {
    score -= 12;
  }

  if (charTypes <= 1) {
    score -= 18;
  }

  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    score -= 45;
  }

  if (/^[A-Za-z]+\d{1,2}$/.test(password)) {
    score -= 10;
  }

  if (/01234|12345|23456|34567|45678|56789|abcdef|qwerty|asdfgh|zxcvbn/i.test(password)) {
    score -= 15;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let level: PasswordStrengthLevel;
  let segments: 0 | 1 | 2 | 3 | 4;
  let label: string;

  if (score < 30) {
    level = "weak";
    segments = 1;
    label = "Weak";
  } else if (score < 55) {
    level = "fair";
    segments = 2;
    label = "Fair";
  } else if (score < 80) {
    level = "good";
    segments = 3;
    label = "Good";
  } else {
    level = "strong";
    segments = 4;
    label = "Strong";
  }

  const hints: string[] = [];

  if (len < 8) {
    hints.push("Use at least 8 characters");
  } else if (len < 12 && score < 80) {
    hints.push("12+ characters is stronger");
  }

  if (!hasLower) hints.push("Add lowercase letters");
  if (!hasUpper) hints.push("Add uppercase letters");
  if (!hasNumber) hints.push("Add numbers");
  if (!hasSpecial && score < 80) hints.push("Add symbols");

  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    hints.unshift("Avoid common passwords");
  }

  if (/(.)\1{2,}/.test(password)) {
    hints.push("Avoid repeated characters");
  }

  return {
    level,
    score,
    segments,
    label,
    hints: [...new Set(hints)].slice(0, 2),
  };
}
