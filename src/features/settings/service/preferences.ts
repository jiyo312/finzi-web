// The user's settings, kept in this browser's localStorage. There are no user accounts
// yet, so nothing is saved on the server.

const DEFAULT_CURRENCY_KEY = "finzi:default-currency"

// The code of the user's default currency, such as "PHP", or null if none was chosen.
// The API then uses the DEFAULT_CURRENCY setting of the server.
export function getDefaultCurrencyCode(): string | null {
  try {
    return window.localStorage.getItem(DEFAULT_CURRENCY_KEY)
  } catch {
    // localStorage can be blocked, for example in private mode
    return null
  }
}

export function setDefaultCurrencyCode(code: string | null) {
  try {
    if (code === null) window.localStorage.removeItem(DEFAULT_CURRENCY_KEY)
    else window.localStorage.setItem(DEFAULT_CURRENCY_KEY, code)
  } catch {
    // The choice is lost on reload, but the page still works
  }
}
