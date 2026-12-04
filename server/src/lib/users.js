export function publicUser(user) {
  return {
    id: String(user.id ?? user._id),
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    joinedAt: user.joinedAt,
    themePreference: user.themePreference,
  };
}

export function validateEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim()) ? null : 'Enter a valid email address, like ada@example.com.';
}

export function validateUsername(username = '') {
  return /^[a-z0-9_]{3,20}$/.test(String(username).trim().toLowerCase()) ? null : 'Use 3–20 lowercase letters, numbers or underscores.';
}
