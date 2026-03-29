export function validateAmount(input: string): boolean | string {
  const num = parseFloat(input);
  if (isNaN(num) || num <= 0) return "Enter a valid positive number";
  return true;
}

export function validateDescription(input: string): boolean | string {
  if (!input || input.trim().length < 2) return "Description must be at least 2 characters";
  return true;
}