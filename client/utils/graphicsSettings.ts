export type GraphicsBrowser =
  | "chrome"
  | "edge"
  | "firefox"
  | "safari"
  | "other";

export interface IGraphicsSettingsTarget {
  browser: GraphicsBrowser;
  settingsUrl: string | null;
}

/**
 * Browsers block pages from opening chrome:// and edge:// addresses.
 * The notice copies this URL so the person can paste it in the address bar.
 */
export function getGraphicsSettingsTarget(
  userAgent: string,
): IGraphicsSettingsTarget {
  if (/Edg\//.test(userAgent)) {
    return { browser: "edge", settingsUrl: "edge://settings/system" };
  }
  if (/Firefox\//.test(userAgent)) {
    return { browser: "firefox", settingsUrl: "about:preferences" };
  }
  if (/Chrome\//.test(userAgent) || /Chromium\//.test(userAgent)) {
    return { browser: "chrome", settingsUrl: "chrome://settings/system" };
  }
  if (/Safari\//.test(userAgent) && !/Chrome\//.test(userAgent)) {
    return { browser: "safari", settingsUrl: null };
  }
  return { browser: "other", settingsUrl: null };
}
