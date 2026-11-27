/** First letter of the nickname, uppercased (Croatian letters included); "?" when empty. */
export const avatarLetter = (nickname: string | null | undefined) =>
  nickname?.trim().charAt(0).toLocaleUpperCase('hr') || '?';
