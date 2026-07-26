export type UsernameType = 'email' | 'phone' | 'unknown';

export function identifyUsername(username: string): UsernameType {
  if (!username) return 'unknown';

  // Regex check email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(username)) {
    return 'email';
  }

  // Regex check phone (VD: +84xxxxxxxxx hoặc 0xxxxxxxxx với 9-10 số)
  const phoneRegex = /^(?:\+84|0)\d{9}$/;
  if (phoneRegex.test(username)) {
    return 'phone';
  }

  return 'unknown';
}
