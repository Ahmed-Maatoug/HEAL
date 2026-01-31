/**
 * OAuth utility functions for Google and Facebook authentication
 * These functions load the OAuth SDKs and handle token retrieval
 */

// Type declarations for OAuth SDKs
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GoogleInitConfig) => void;
          prompt: (callback?: (notification: GooglePromptNotification) => void) => void;
          renderButton: (element: HTMLElement, config: GoogleButtonConfig) => void;
          cancel: () => void;
        };
      };
    };
    FB?: {
      init: (config: FacebookInitConfig) => void;
      login: (callback: (response: FacebookLoginResponse) => void, options: { scope: string }) => void;
      getLoginStatus: (callback: (response: FacebookLoginResponse) => void) => void;
    };
    fbAsyncInit?: () => void;
  }
}

interface GoogleInitConfig {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
}

interface GoogleButtonConfig {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  width?: number;
}

interface GoogleCredentialResponse {
  credential: string; // JWT ID token
  select_by: string;
  clientId?: string;
}

interface GooglePromptNotification {
  isDisplayed: () => boolean;
  isNotDisplayed: () => boolean;
  getNotDisplayedReason: () => string;
  isSkippedMoment: () => boolean;
  getSkippedReason: () => string;
  isDismissedMoment: () => boolean;
  getDismissedReason: () => string;
  getMomentType: () => string;
}

interface FacebookInitConfig {
  appId: string;
  cookie?: boolean;
  xfbml?: boolean;
  version: string;
}

interface FacebookLoginResponse {
  status: "connected" | "not_authorized" | "unknown";
  authResponse?: {
    accessToken: string;
    expiresIn: number;
    signedRequest: string;
    userID: string;
  };
}

// Script loading utilities
let googleScriptLoaded = false;
let facebookScriptLoaded = false;

export function loadGoogleScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (googleScriptLoaded && window.google?.accounts) {
      resolve();
      return;
    }

    // Check if script already exists
    if (document.querySelector('script[src*="accounts.google.com/gsi/client"]')) {
      // Script exists, wait for it to load
      const checkLoaded = setInterval(() => {
        if (window.google?.accounts) {
          clearInterval(checkLoaded);
          googleScriptLoaded = true;
          resolve();
        }
      }, 100);
      setTimeout(() => {
        clearInterval(checkLoaded);
        reject(new Error("Google script load timeout"));
      }, 10000);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      googleScriptLoaded = true;
      resolve();
    };
    script.onerror = () => reject(new Error("Failed to load Google script"));
    document.head.appendChild(script);
  });
}

export function loadFacebookScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (facebookScriptLoaded && window.FB) {
      resolve();
      return;
    }

    // Check if script already exists
    if (document.getElementById("facebook-jssdk")) {
      const checkLoaded = setInterval(() => {
        if (window.FB) {
          clearInterval(checkLoaded);
          facebookScriptLoaded = true;
          resolve();
        }
      }, 100);
      setTimeout(() => {
        clearInterval(checkLoaded);
        reject(new Error("Facebook script load timeout"));
      }, 10000);
      return;
    }

    window.fbAsyncInit = function () {
      window.FB?.init({
        appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "",
        cookie: true,
        xfbml: true,
        version: "v18.0",
      });
      facebookScriptLoaded = true;
      resolve();
    };

    const script = document.createElement("script");
    script.id = "facebook-jssdk";
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error("Failed to load Facebook script"));
    document.head.appendChild(script);
  });
}

// Google OAuth - Using popup flow for reliability
export async function signInWithGoogle(): Promise<string> {
  await loadGoogleScript();

  return new Promise((resolve, reject) => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      reject(new Error("Google Client ID not configured"));
      return;
    }

    if (!window.google?.accounts) {
      reject(new Error("Google SDK not loaded"));
      return;
    }

    // Create a modal overlay with Google Sign-In button
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
    `;

    const modal = document.createElement("div");
    modal.style.cssText = `
      background: white;
      padding: 32px;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      text-align: center;
      max-width: 400px;
    `;

    const title = document.createElement("h3");
    title.textContent = "Sign in with Google";
    title.style.cssText = `
      margin: 0 0 8px 0;
      color: #1a1a1a;
      font-size: 18px;
      font-weight: 600;
    `;

    const subtitle = document.createElement("p");
    subtitle.textContent = "Click the button below to continue";
    subtitle.style.cssText = `
      margin: 0 0 24px 0;
      color: #666;
      font-size: 14px;
    `;

    const buttonContainer = document.createElement("div");
    buttonContainer.style.cssText = `
      display: flex;
      justify-content: center;
      margin-bottom: 16px;
    `;

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.style.cssText = `
      background: none;
      border: 1px solid #ddd;
      padding: 8px 24px;
      border-radius: 8px;
      cursor: pointer;
      color: #666;
      font-size: 14px;
    `;

    modal.appendChild(title);
    modal.appendChild(subtitle);
    modal.appendChild(buttonContainer);
    modal.appendChild(cancelBtn);
    overlay.appendChild(modal);

    const cleanup = () => {
      if (overlay.parentNode) {
        document.body.removeChild(overlay);
      }
    };

    cancelBtn.onclick = () => {
      cleanup();
      reject(new Error("Google sign-in was cancelled"));
    };

    overlay.onclick = (e) => {
      if (e.target === overlay) {
        cleanup();
        reject(new Error("Google sign-in was cancelled"));
      }
    };

    // Initialize Google Identity Services
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        cleanup();
        if (response.credential) {
          resolve(response.credential);
        } else {
          reject(new Error("No credential received from Google"));
        }
      },
      auto_select: false,
      cancel_on_tap_outside: false,
    });

    // Append overlay to body first
    document.body.appendChild(overlay);

    // Render the Google Sign-In button
    window.google.accounts.id.renderButton(buttonContainer, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "signin_with",
      shape: "rectangular",
      width: 280,
    });
  });
}

// Facebook OAuth
export async function signInWithFacebook(): Promise<string> {
  await loadFacebookScript();

  return new Promise((resolve, reject) => {
    if (!window.FB) {
      reject(new Error("Facebook SDK not loaded"));
      return;
    }

    window.FB.login(
      (response) => {
        if (response.status === "connected" && response.authResponse) {
          resolve(response.authResponse.accessToken);
        } else {
          reject(new Error("Facebook login failed or was cancelled"));
        }
      },
      { scope: "email,public_profile" }
    );
  });
}

// GraphQL mutations for OAuth
export async function googleLoginMutation(idToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
    role: string;
    status: string;
  };
}> {
  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `
          mutation GoogleLogin($idToken: String!) {
            googleLogin(idToken: $idToken) {
              accessToken
              refreshToken
              expiresAt
              user {
                id
                email
                firstName
                lastName
                profilePictureUrl
                role
                status
              }
            }
          }
        `,
        variables: { idToken },
      }),
    }
  );

  const result = await response.json();

  if (result.errors) {
    throw new Error(result.errors[0]?.message || "Google login failed");
  }

  return result.data.googleLogin;
}

export async function facebookLoginMutation(accessToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
    role: string;
    status: string;
  };
}> {
  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `
          mutation FacebookLogin($accessToken: String!) {
            facebookLogin(accessToken: $accessToken) {
              accessToken
              refreshToken
              expiresAt
              user {
                id
                email
                firstName
                lastName
                profilePictureUrl
                role
                status
              }
            }
          }
        `,
        variables: { accessToken },
      }),
    }
  );

  const result = await response.json();

  if (result.errors) {
    throw new Error(result.errors[0]?.message || "Facebook login failed");
  }

  return result.data.facebookLogin;
}
