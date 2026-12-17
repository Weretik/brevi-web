/** Matches the server rule of CLI-001: a name of 1 to 60 characters. */
export const accessTokenNameMaxLength = 60;

export const validateAccessTokenName = (value: string): string | undefined => {
  const name = value.trim();
  if (!name) return 'Вкажіть назву токена, наприклад «Ноутбук».';
  return name.length > accessTokenNameMaxLength
    ? `Назва токена може мати до ${accessTokenNameMaxLength} символів.`
    : undefined;
};
