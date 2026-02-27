import { useEffect, useState } from "react";

export default function GoogleSignInButton({ onSuccess, onError }) {
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);

  useEffect(() => {
    // Wait for Google API to be available
    const checkGoogleAPI = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        setIsGoogleLoaded(true);
        initializeGoogleSignIn();
      } else {
        // Retry after a short delay
        setTimeout(checkGoogleAPI, 100);
      }
    };

    const initializeGoogleSignIn = () => {
      try {
        window.google.accounts.id.initialize({
          client_id:
            "617265112177-2f6l38vl5c7t8cmeief28p1ik6ecboj9.apps.googleusercontent.com",
          callback: handleCredentialResponse,
        });

        const buttonElement = document.getElementById("gsi-button");
        if (buttonElement) {
          window.google.accounts.id.renderButton(buttonElement, {
            theme: "outline",
            size: "large",
          });
        } else {
          console.error("Google Sign-In button element not found");
          if (onError) {
            onError("Failed to initialize Google Sign-In button");
          }
        }
      } catch (error) {
        console.error("Google Sign-In initialization error:", error);
        // If origin is not allowed, show a helpful message
        if (error.message && error.message.includes("origin")) {
          const currentOrigin = window.location.origin;
          console.warn(
            `⚠️ Google Sign-In: ${currentOrigin} is not authorized. ` +
            `Please add ${currentOrigin} to Authorized JavaScript origins in Google Cloud Console.`
          );
          // Optionally call onError to show user-friendly message
          if (onError) {
            onError(
              `Google Sign-In is not configured for ${currentOrigin}. Please use email/password login or contact support.`
            );
          }
        } else {
          if (onError) {
            onError("Failed to initialize Google Sign-In. Please try again.");
          }
        }
      }
    };

    // Start checking for Google API
    checkGoogleAPI();

    // Timeout after 5 seconds if Google API doesn't load
    const timeout = setTimeout(() => {
      if (!isGoogleLoaded && !window.google) {
        console.error("Google API failed to load after 5 seconds");
        if (onError) {
          onError("Google Sign-In service is unavailable. Please try again later or use email/password.");
        }
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, [isGoogleLoaded, onError]);

  const handleCredentialResponse = async (response) => {
  try {
    const token = response.credential;

    // ✅ Send the token to your backend
    const res = await fetch(`${import.meta.env.VITE_BASE_URL}/api/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id_token: token }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || "Google login failed");
    }

    // ✅ Store token in localStorage (since we're not using cookies)
    if (data.token) {
      localStorage.setItem('token', data.token);
      console.log('✅ Token stored in localStorage');
    }

    onSuccess?.(data.user); // User info from backend
  } catch (err) {
    console.error(err);
    onError?.(err.message);
  }
};

  // Helper to decode the JWT (optional)
  // const parseJwt = (token) => {
  //   try {
  //     const base64Url = token.split(".")[1];
  //     const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  //     const jsonPayload = decodeURIComponent(
  //       atob(base64)
  //         .split("")
  //         .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
  //         .join("")
  //     );
  //     return JSON.parse(jsonPayload);
  //   } catch (e) {
  //     return null;
  //   }
  // };

  return <div id="gsi-button" className="flex justify-center mt-2" />;
}
