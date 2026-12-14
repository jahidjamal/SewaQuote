export type Errors = Record<string, string>

export function validateLogin(data: { email: string; password: string }): Errors {
  const errors: Errors = {}
  if (!data.email) errors.email = 'Email is required.'
  if (!data.password) errors.password = 'Password is required.'
  return errors
}

export function validateRegister(data: {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
}): Errors {
  const errors: Errors = {}
  if (!data.name) errors.name = 'Name is required.'
  if (!data.email) errors.email = 'Email is required.'
  if (data.phone && !/^(\+977)?9[78]\d{8}$/.test(data.phone)) errors.phone = 'Enter a valid Nepali mobile number.'
  if (!/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/.test(data.password)) errors.password = 'At least 8 characters with letters and numbers.'
  if (data.password !== data.password_confirmation) errors.password_confirmation = 'Passwords do not match.'
  return errors
}
