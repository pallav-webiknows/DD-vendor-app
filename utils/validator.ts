/* ===========================
   Common Regex
=========================== */
const REGEX = {
  mobile: /^[0-9]{10}$/,
  name: /^[a-zA-Z ]+$/,
  email:
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/,
  password:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  passwordStrong:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+{};:,<.>]).{8,}$/,
  countryCode: /^\d{1,3}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  dateISO: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
};

/* ===========================
   Validators
=========================== */
export const Validators = {
  required(value: string, label = 'Field') {
    if (!value?.trim()) return `${label} is required`;
    return null;
  },

  mobile(value: string) {
    if (!value) return 'Mobile number is required';
    if (!REGEX.mobile.test(value))
      return 'Enter a valid 10-digit mobile number';
    return null;
  },

  name(value: string, label = 'Name') {
    if (!value) return `${label} is required`;
    if (!REGEX.name.test(value))
      return `${label} must contain only alphabets`;
    return null;
  },

  email(value: string) {
    if (!value) return 'Email is required';
    if (!REGEX.email.test(value)) return 'Invalid email address';
    return null;
  },

  dob(date?: Date) {
    if (!date) return 'Date of birth is required';

    const today = new Date();
    const age =
      today.getFullYear() -
      date.getFullYear() -
      (today <
      new Date(today.getFullYear(), date.getMonth(), date.getDate())
        ? 1
        : 0);

    if (age < 18) return 'Age must be at least 18 years';
    return null;
  },

  password(value: string) {
    if (!value) return 'Password is required';
    if (!REGEX.password.test(value))
      return 'Minimum 8 characters with uppercase, lowercase and number';
    return null;
  },

  strongPassword(value: string) {
    if (!value) return 'Password is required';
    if (!REGEX.passwordStrong.test(value))
      return 'Password must include uppercase, lowercase, number & symbol';
    return null;
  },

  confirmPassword(password: string, confirm: string) {
    if (!confirm) return 'Confirm password is required';
    if (password !== confirm) return 'Passwords do not match';
    return null;
  },

  countryCode(value: string) {
    if (!value) return 'Country code is required';
    if (!REGEX.countryCode.test(value))
      return 'Invalid country code';
    return null;
  },

  date(value: string) {
    if (!value) return 'Date is required';
    if (!REGEX.dateISO.test(value)) return 'Invalid date format (YYYY-MM-DD)';
    return null;
  },

  accountNumber(value: string) {
    if (!value) return 'Account number is required';
    if (value.length < 9) return 'Invalid account number';
    return null;
  },

  confirmAccountNumber(acc: string, confirm: string) {
    if (!confirm) return 'Confirm account number is required';
    if (acc !== confirm) return 'Account numbers do not match';
    return null;
  },

  passengers(value: string, label = 'Passengers') {
    if (!value) return `${label} is required`;
    const num = Number(value);
    if (Number.isNaN(num)) return 'Invalid number';
    if (num > 10) return `Max ${label} limit is 10`;
    return null;
  },

  ifsc(value: string) {
    if (!value) return 'IFSC code is required';
    if (!REGEX.ifsc.test(value))
      return 'Invalid IFSC code';
    return null;
  },
};

/* ===========================
   Helpers (Extras)
=========================== */

// Mask digits (****1234)
export const maskDigits = (value: string, visible = 4) => {
  if (value.length <= visible) return value;
  return '•'.repeat(value.length - visible) + value.slice(-visible);
};

// Capitalize first letter of every word
export const capitalizeWords = (text: string) =>
  text.replace(/\b\w/g, char => char.toUpperCase());

// File type detector
export const getDocumentType = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();

  if (!ext) return '';
  if (['pdf'].includes(ext)) return 'pdf';
  if (['doc', 'docx'].includes(ext)) return 'doc';
  if (['jpg', 'jpeg', 'png'].includes(ext)) return 'image';

  return '';
};



// useasge example

// const error = Validators.email(email);
// if (error) {
//   setError(error);
// }